import { useEffect } from 'react';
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
  BackgroundShader,
  ThemeToggle
} from './components';

import {
  HeroSection,
  AboutSection,
  SkillsSection,
  ExperienceSection,
  ProjectsSection,
  ContactSection
} from './sections';

function App() {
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
        <BackgroundShader />
        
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
          </main>
          
          <ContactSection />
          
          <ScrollToTop />
        </div>
      </div>
    </SmoothScroll>
  );
}

export default App;
