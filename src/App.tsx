import { lazy, Suspense, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { useKeyboardNav } from './hooks/useKeyboardNav';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger, SplitText, ScrollToPlugin);

// Components
import { 
  Navbar, 
  ScrollToTop, 
  SmoothScroll, 
  ThemeToggle
} from './components';

import {
  HeroSection,
  AboutSection,
  SkillsSection,
  ExperienceSection,
  ProjectsSection,
  ContactZoom,
  ContactSection
} from './sections';

// three.js is heavy and purely decorative: load it after the page is interactive.
const BackgroundShader = lazy(() =>
  import('./components/BackgroundShader').then(m => ({ default: m.BackgroundShader })),
);

function useIdleMount() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => setReady(true), { timeout: 2500 });
    return () => cancel(id);
  }, []);
  return ready;
}

function App() {
  const shaderReady = useIdleMount();
  useKeyboardNav();

  useEffect(() => {
    let cancelled = false;
    // Font metrics, not an artificial counter, determine when scroll geometry is ready.
    document.fonts.ready.then(() => {
      if (cancelled) return;
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event('portfolio:ready'));
    });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    const handleResize = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <SmoothScroll>
      <div className="relative text-[var(--text)] min-h-screen selection:bg-[var(--text)] selection:text-[var(--bg)]">
        {shaderReady && <Suspense fallback={null}><BackgroundShader /></Suspense>}
        
        <div className="portfolio-content w-full">
          {/* Skip to main content */}
          <a
            href="#main-content"
            className="fixed -top-20 left-4 z-[10000] bg-white text-black px-6 py-3 rounded-b-lg font-bold focus:top-4 transition-all duration-300 shadow-lg font-mono text-sm"
          >
            Saltar al contenido principal
          </a>

          <Navbar />
          <ThemeToggle />
          
          {/* The last viewport overlaps the sticky contact stage for the curtain reveal. */}
          <main id="main-content" className="portfolio-main relative z-10 bg-[var(--bg)]">
            <HeroSection />
            <AboutSection />
            <SkillsSection />
            <ExperienceSection />
            <ProjectsSection />
            <ContactZoom />
          </main>
          
          <ContactSection />
          
          <ScrollToTop />
        </div>
      </div>
    </SmoothScroll>
  );
}

export default App;
