import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from 'react';
import { useAppConfig } from './AppConfigContext';
import { initializeMsalInstance, clearStaleInteraction, clearPendingAuth, clearGazaalSelection, saveGazaalSelection } from '../lib/msalFactory';
import { getEnvConfig } from '../config/b2cApps';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AuthUser {
  email: string;
  name?: string;
}

interface AuthContextType {
  user:            AuthUser | null;
  accessToken:     string | null;
  idToken:         string | null;
  isAuthenticated: boolean;
  isLoading:       boolean;
  error:           string | null;
  /** Called by AuthCallback after a successful redirect result. */
  setSession:      (user: AuthUser, accessToken: string, idToken: string) => void;
  login:           () => Promise<void>;
  logout:          () => Promise<void>;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { app, env, msal } = useAppConfig();

  const [user,        setUser]        = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [idToken,     setIdToken]     = useState<string | null>(null);
  const [isLoading,   setIsLoading]   = useState(() => window.location.pathname === '/gazaal');
  const [error,       setError]       = useState<string | null>(null);

  // Reset auth state when the selected app/env changes
  useEffect(() => {
    if (!app || !env) {
      setUser(null);
      setAccessToken(null);
      setIdToken(null);
    }
  }, [app, env]);

  const setSession = useCallback(
    (u: AuthUser, access: string, id: string) => {
      setUser(u);
      setAccessToken(access);
      setIdToken(id);
      setError(null);
    },
    [],
  );

  // A saved selection identifies the client, not the user. MSAL must silently
  // acquire a current token before a refreshed Gazaal page is unlocked.
  useEffect(() => {
    if (window.location.pathname !== '/gazaal') return;
    let cancelled = false;
    async function restore() {
      if (!app || app.id !== 'app4' || !env) {
        setError('Your session is unavailable. Please sign in again from the launcher.');
        setIsLoading(false);
        return;
      }
      const cfg = getEnvConfig(app.id, env);
      if (!cfg) {
        setError('Gazaal is not configured for this environment.');
        setIsLoading(false);
        return;
      }
      try {
        const instance = await initializeMsalInstance(app.id, env, cfg);
        const accounts = instance.getAllAccounts().filter(account => {
          const policy = account.idTokenClaims?.tfp ?? account.idTokenClaims?.acr;
          const host = `${cfg.tenantDomain.replace(/\.onmicrosoft\.com$/i, '')}.b2clogin.com`;
          return account.environment.toLowerCase() === host.toLowerCase()
            && (typeof policy !== 'string' || policy.toLowerCase() === cfg.policy.toLowerCase());
        });
        if (accounts.length !== 1) throw new Error('A unique Gazaal account could not be restored.');
        const result = await instance.acquireTokenSilent({ account: accounts[0], scopes: cfg.scopes });
        if (!result.account || !result.idToken) throw new Error('Your session could not be restored.');
        const expiry = decodeJwtClaims(result.idToken).exp;
        if (typeof expiry !== 'number' || expiry * 1000 <= Date.now()) throw new Error('Expired session');
        instance.setActiveAccount(result.account);
        if (!cancelled) {
          setSession({ email: result.account.username || '', name: result.account.name }, result.accessToken, result.idToken);
          setIsLoading(false);
        }
      } catch {
        if (!cancelled) {
          clearGazaalSelection();
          setError('Your session has expired or could not be restored. Please sign in again.');
          setIsLoading(false);
        }
      }
    }
    void restore();
    return () => { cancelled = true; };
  }, [app, env, setSession]);

  useEffect(() => {
    if (app?.id !== 'app4' || !env || !idToken) return;
    const exp = decodeJwtClaims(idToken).exp;
    if (typeof exp !== 'number') return;
    let cancelled = false;
    const delay = Math.min(Math.max(exp * 1000 - Date.now(), 0), 2147483647);
    const timer = window.setTimeout(async () => {
      const cfg = getEnvConfig(app.id, env);
      try {
        if (!cfg) throw new Error('Missing configuration');
        const instance = await initializeMsalInstance(app.id, env, cfg);
        const account = instance.getActiveAccount();
        if (!account) throw new Error('Missing account');
        const result = await instance.acquireTokenSilent({ account, scopes: cfg.scopes });
        if (!result.account || !result.idToken) throw new Error('Missing session');
        const renewedExpiry = decodeJwtClaims(result.idToken).exp;
        if (typeof renewedExpiry !== 'number' || renewedExpiry * 1000 <= Date.now()) throw new Error('Expired session');
        if (!cancelled) setSession({ email: result.account.username || '', name: result.account.name }, result.accessToken, result.idToken);
      } catch {
        if (!cancelled) {
          clearGazaalSelection();
          setUser(null);
          setAccessToken(null);
          setIdToken(null);
          setError('Your session has expired. Please sign in again.');
        }
      }
    }, delay);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [app, env, idToken, setSession]);

  /**
   * Trigger the B2C redirect login for the currently selected app + env.
   * Called from AppCard — selectApp() must have been called first so that
   * app/env/msal are populated in context.
   */
  const login = useCallback(async () => {
    if (!app || !env) return;
    const cfg = getEnvConfig(app.id, env);
    if (!cfg) return;

    try {
      setIsLoading(true);
      setError(null);
      const instance = await initializeMsalInstance(app.id, env, cfg);
      clearStaleInteraction();
      await instance.loginRedirect({ scopes: cfg.scopes });
      // Browser navigates away — code below never runs during redirect flow
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setIsLoading(false);
    }
  }, [app, env]);

  const logout = useCallback(async () => {
    clearPendingAuth();
    clearGazaalSelection();
    try {
      if (msal) {
        await msal.logoutRedirect({ account: msal.getActiveAccount() ?? undefined });
      }
      setUser(null);
      setAccessToken(null);
      setIdToken(null);
    } catch {
      if (app?.id === 'app4' && env) saveGazaalSelection(env);
      setError('Sign-out could not be completed. Please try again.');
    }
  }, [app, env, msal]);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        idToken,
        isAuthenticated: !!user,
        isLoading,
        error,
        setSession,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// ---------------------------------------------------------------------------
// JWT helpers
// ---------------------------------------------------------------------------

/**
 * Decode the payload section of a JWT without verifying its signature.
 * MSAL has already validated the token — we only need the claims for display.
 */
export function decodeJwtClaims(token: string): Record<string, unknown> {
  try {
    const payload = token.split('.')[1];
    if (!payload) return {};
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return {};
  }
}
