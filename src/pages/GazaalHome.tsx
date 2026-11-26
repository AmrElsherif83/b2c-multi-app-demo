import { useState } from 'react';
import { useAuth, decodeJwtClaims } from '../contexts/AuthContext';
import { useAppConfig } from '../contexts/AppConfigContext';
import './GazaalHome.css';

const stages = [
  { label: 'Prenatal', description: 'A little room to prepare, connect and imagine what comes next.' },
  { label: '0–12 months', description: 'Gentle moments of connection and discovery for the earliest days.' },
  { label: '1–2 years', description: 'Curious little explorers finding new ways to play and communicate.' },
  { label: '2–3 years', description: 'Growing independence, imagination and confidence, together.' },
  { label: '3–4 years', description: 'More ways to create, connect and make discoveries with others.' },
];

const experiences = [
  { title: 'Little moments, big discoveries', image: '/gazaal/baby.png', alt: 'A sleeping baby held by a parent', tag: 'Connection' },
  { title: 'Making room for imagination', image: '/gazaal/experience-family.jpg', alt: 'The shadows of a family playing together', tag: 'Play & discovery' },
  { title: 'Together is a lovely place to be', image: '/gazaal/experience-together.jpg', alt: 'A parent and child playing together', tag: 'Family & community' },
];

export default function GazaalHome() {
  const { user, idToken, logout, error } = useAuth();
  const { env } = useAppConfig();
  const [stage, setStage] = useState(3);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const greeting = user?.name || user?.email || 'friend';

  return (
    <div className="gazaal">
      <a className="gazaal-skip" href="#main">Skip to content</a>
      <header className="gazaal-header">
        <div className="gazaal-header-top gazaal-wrap">
          <a href="#top" aria-label="Gazaal home"><img className="gazaal-logo" src="/gazaal/wordmark.png" alt="Gazaal" /></a>
          <div className="gazaal-header-actions">
            <span className="gazaal-location">● Khalifa City <span>Illustrative demo</span></span>
            <a className="gazaal-pill" href="#demo" aria-label="Explore the demo">✳ <span>Explore the demo</span></a>
            <button className="gazaal-signout" onClick={() => void logout()}>Sign out</button>
          </div>
        </div>
        <nav className="gazaal-nav" aria-label="Main navigation">
          <div className="gazaal-wrap gazaal-nav-inner">
            <a href="#stages">Ages and stages</a>
            <a href="#experiences">Workshops</a>
            <a href="#programme">Early Enrichment Programme</a>
            <a href="#about">About</a>
            <span className="gazaal-hello">Hello, {greeting}</span>
          </div>
        </nav>
      </header>
      {error && <div className="gazaal-error" role="alert">{error}</div>}

      <main id="main" className="gazaal-wrap" tabIndex={-1}>
        <div id="top" className="gazaal-hero">
          <div className="gazaal-hero-art"><img src="/gazaal/family.svg" alt="Illustration of a family together under a yellow sun" /></div>
          <div className="gazaal-hero-copy">
            <p className="gazaal-eyebrow">A little space for big beginnings</p>
            <h1>Early years,<br /><span>together</span></h1>
            <p>Play, gentle guidance and shared moments for families discovering the early years together.</p>
            <a className="gazaal-pill" href="#about">Discover more <span aria-hidden="true">→</span></a>
          </div>
        </div>
        <div className="gazaal-shortcuts">
          <a href="#programme"><strong>Early Enrichment Programme</strong><span>Growing and discovering, side by side.</span><b aria-hidden="true">↗</b></a>
          <a href="#experiences"><strong>Explore workshops</strong><span>Ideas for curious little minds.</span><b aria-hidden="true">↗</b></a>
          <a href="#stages"><strong>Ages &amp; stages</strong><span>Every stage has its own wonders.</span><b aria-hidden="true">↗</b></a>
        </div>

        <section id="experiences" className="gazaal-section">
          <div className="gazaal-section-heading"><div><p className="gazaal-eyebrow">A world of possibilities</p><h2>Upcoming experiences</h2><p>Illustrative ideas only — these are not real workshops or dates.</p></div><a className="gazaal-pill" href="#demo">About this demo <span aria-hidden="true">→</span></a></div>
          <div className="gazaal-experiences">
            {experiences.map(item => <article key={item.title}>
              <div className="gazaal-card-image"><img src={item.image} alt={item.alt} /><span>{item.tag}</span></div>
              <p className="gazaal-eyebrow">Illustrative experience</p><h3>{item.title}</h3>
              <a href="#demo">See demo details <span aria-hidden="true">→</span></a>
            </article>)}
          </div>
        </section>

        <section id="programme" className="gazaal-programme">
          <img src="/gazaal/programme.jpg" alt="A parent and child sharing a quiet moment" />
          <div className="gazaal-programme-copy">
            <p className="gazaal-label">Illustrative programme</p>
            <h2>Early Enrichment<br />Programme</h2>
            <p>A little inspiration for the many ways families can learn, play and grow together.</p>
            <a href="#demo">Explore the programme <span aria-hidden="true">→</span></a>
          </div>
        </section>

        <section id="stages" className="gazaal-stages">
          <div className="gazaal-stages-intro"><p className="gazaal-eyebrow">Growing together</p><h2>Find your<br />child’s stage</h2><p>Every age has its own wonders. Explore an illustrative stage to see what it might hold.</p></div>
          <div className="gazaal-stages-content">
            <div className="gazaal-stage-tabs" role="group" aria-label="Choose an age and stage">
              {stages.map((item, index) => <button key={item.label} aria-pressed={stage === index} onClick={() => setStage(index)}>{item.label}</button>)}
            </div>
            <div className="gazaal-stage-image">
              <img src="/gazaal/stage.jpg" alt="An adult and child exploring together" />
              <div><p className="gazaal-eyebrow">Illustrative stage</p><h3>{stages[stage].label}</h3><p>{stages[stage].description}</p></div>
            </div>
          </div>
        </section>

        <section id="about" className="gazaal-section gazaal-about">
          <div className="gazaal-section-heading"><div><p className="gazaal-eyebrow">A place to belong</p><h2>What makes<br />Gazaal different</h2><p>Thoughtful spaces for families to discover, play and grow together.</p></div><a className="gazaal-pill" href="#demo">About this demo <span aria-hidden="true">→</span></a></div>
          <div className="gazaal-values">
            <div className="gazaal-value-art"><img src="/gazaal/plant.svg" alt="" /></div>
            <div><span>01</span><h3>A space to grow together</h3><p>Little moments of wonder, shared with the people who matter most.</p></div>
            <div><span>02</span><h3>Inspired by community</h3><p>Celebrating the many stories and rhythms of family life.</p></div>
            <div className="gazaal-value-art"><img src="/gazaal/parents.svg" alt="" /></div>
          </div>
        </section>
        <section className="gazaal-partners">
          <div><p className="gazaal-eyebrow">Better together</p><h2>Our partners</h2></div>
          <p>Partner names and relationships are not represented in this local demo.</p>
        </section>
        <section id="demo" className="gazaal-demo">
          <div><p className="gazaal-eyebrow">A note about this experience</p><h2>Made for exploring</h2></div>
          <div><p>This is a local simulation. Experiences, programme details and stages are illustrative; no bookings, waitlist, contact requests or subscriptions are created. No personal data is collected by this page.</p>
            <button className="gazaal-pill" onClick={() => setShowDiagnostics(!showDiagnostics)} aria-expanded={showDiagnostics}>{showDiagnostics ? 'Hide' : 'Show'} demo diagnostics <span aria-hidden="true">→</span></button>
            {showDiagnostics && <div className="gazaal-diagnostics"><h3>Authentication diagnostics</h3><p>Environment: {env?.toUpperCase()}. Claims below are for demonstration; raw tokens are not displayed.</p><pre>{JSON.stringify(idToken ? decodeJwtClaims(idToken) : {}, null, 2)}</pre></div>}
          </div>
        </section>
      </main>
      <footer className="gazaal-footer">
        <div className="gazaal-wrap gazaal-footer-inner">
          <div><h2>Let’s grow together.</h2><p>A local Gazaal DEV demonstration.</p></div>
          <div><h3>Explore</h3><a href="#stages">Ages &amp; stages</a><a href="#experiences">Workshops</a><a href="#programme">Programme</a><a href="#about">About Gazaal</a></div>
          <div><h3>Stay connected</h3><p>Newsletter and contact are not available in this simulation.</p><a href="#demo">Learn about the demo →</a></div>
        </div>
        <div className="gazaal-wrap gazaal-footer-bottom">Gazaal · Illustrative local demo</div>
      </footer>
    </div>
  );
}
