import { useEffect, useState } from 'react';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Evidence from './components/Evidence.jsx';
import Workflow from './components/Workflow.jsx';
import LiveAnalysis from './components/LiveAnalysis.jsx';
import EvidenceWall from './components/EvidenceWall.jsx';
import Capabilities from './components/Capabilities.jsx';
import LegalAnchor from './components/LegalAnchor.jsx';
import CaseStory from './components/CaseStory.jsx';
import Stats from './components/Stats.jsx';
import CTA from './components/CTA.jsx';
import Footer from './components/Footer.jsx';
import AppShell from './app/AppShell.jsx';

export default function App() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const onNav = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onNav);
    window.addEventListener('app:nav', onNav);
    return () => {
      window.removeEventListener('popstate', onNav);
      window.removeEventListener('app:nav', onNav);
    };
  }, []);

  if (path.startsWith('/app')) {
    return <AppShell />;
  }

  return (
    <div className="relative min-h-screen bg-ink-900 text-ink-100 font-sans">
      <Nav />
      <main>
        <Hero />
        <Evidence />
        <Workflow />
        <LiveAnalysis />
        <EvidenceWall />
        <Capabilities />
        <LegalAnchor />
        <CaseStory />
        <Stats />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
