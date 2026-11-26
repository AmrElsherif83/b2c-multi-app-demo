import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useAppConfig } from '../contexts/AppConfigContext';

interface ProtectedRouteProps {
  children: JSX.Element;
  appId?: string;
}

export default function ProtectedRoute({ children, appId }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, error } = useAuth();
  const { app } = useAppConfig();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (appId && (!isAuthenticated || app?.id !== appId)) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
        <div className="max-w-md rounded-xl bg-white p-8 shadow">
          <h1 className="text-xl font-bold">Sign-in required</h1>
          <p className="mt-3 text-gray-700">{error || 'Please sign in to Gazaal from the launcher.'}</p>
          <a className="mt-5 inline-block text-blue-700 underline" href="/">Return to launcher</a>
        </div>
      </main>
    );
  }
  return isAuthenticated ? children : <Navigate to="/" replace />;
}
