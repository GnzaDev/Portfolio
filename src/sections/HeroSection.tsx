import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { personalInfo, stats } from '../data/portfolio';
import { ScrambleText } from '../components';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { scrollToSection } from '../lib/navigation';

export const HeroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const nameStageRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const splitRef = useRef<SplitText | null>(null);
  const hoveringRef = useRef(false);

  // Size the name so it spans the full content width (edge to edge), capped by viewport height.
  useEffect(() => {
    const section = sectionRef.current;
    const name = nameRef.current;
    if (!section || !name) return;
    const fit = () => {
      name.style.fontSize = '100px';
      const styles = getComputedStyle(section);
      const available = section.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
      const size = Math.min((100 * available) / name.scrollWidth, window.innerHeight * 0.42);
      name.style.fontSize = `${Math.floor(size)}px`;
    };
    fit();
    document.fonts.ready.then(() => { fit(); ScrollTrigger.refresh(); });
    const observer = new ResizeObserver(() => fit());
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!sectionRef.current || !nameRef.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // Create SplitText
      splitRef.current = new SplitText(nameRef.current!, { type: 'chars' });
      const chars = splitRef.current.chars;
      
      // Load animation
      tl.from(chars, {
        y: 48,
        rotateX: -18,
        opacity: 0,
        filter: 'blur(4px)',
        stagger: 0.035,
        duration: 0.75,
        ease: 'power4.out',
      });

      if (subtitleRef.current) {
        tl.from(subtitleRef.current, { y: 12, opacity: 0, duration: 0.45 }, 0.25);
      }

      if (statsRef.current) {
        tl.from(statsRef.current.children, { y: 12, opacity: 0, stagger: 0.04, duration: 0.4 }, 0.35);
      }

      tl.from('.hero-actions', { opacity: 0, duration: 0.35 }, 0.45);
      if (scrollIndicatorRef.current) {
        tl.from(scrollIndicatorRef.current, { opacity: 0, duration: 0.35 }, 0.45);
        gsap.to(scrollIndicatorRef.current, { y: 8, duration: 1.5, repeat: -1, yoyo: true, ease: 'power1.inOut' });
      }

      // The name travels towards the persistent signature; hover owns only its letters.
      const stage = nameStageRef.current!;
      const distance = () => sectionRef.current!.offsetHeight * 0.8;
      const brand = () => document.querySelector<HTMLElement>('.site-brand-name');
      const handoff = gsap.timeline({
        scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: () => `+=${distance()}`, scrub: 0.6, invalidateOnRefresh: true },
      });
      handoff.to(stage, {
        x: () => innerWidth < 768 ? 0 : (brand()?.getBoundingClientRect().left ?? 32) - stage.offsetLeft,
        y: () => innerWidth < 768 ? -40 : 38 - stage.offsetTop + distance(),
        scale: () => innerWidth < 768 ? 0.85 : (brand()?.offsetWidth ?? 60) / stage.offsetWidth,
        transformOrigin: 'left top', duration: 1, ease: 'power2.inOut',
      }, 0)
        .to(stage, { opacity: 0, duration: 0.15 }, 0.85)
        .to([subtitleRef.current, statsRef.current, '.hero-actions'], { y: -36, opacity: 0, stagger: 0.04, duration: 0.5 }, 0)
        .fromTo('.hero-handoff-line', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 0.75 }, 0.1);

      // Idle wave: a stretch travels across the letters every few seconds to hint they are interactive.
      const wave = () => {
        if (!splitRef.current) return; // unmounted: stop rescheduling
        const inView = (sectionRef.current?.getBoundingClientRect().bottom ?? 0) > innerHeight * 0.5;
        if (!hoveringRef.current && inView && document.visibilityState === 'visible') {
          gsap.timeline()
            .to(chars, { scaleY: 1.35, y: -10, duration: 0.35, ease: 'power2.out', stagger: 0.06, transformOrigin: '50% 100%' })
            .to(chars, { scaleY: 1, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.45)', stagger: 0.06 }, 0.3);
        }
        gsap.delayedCall(4.5, wave);
      };
      gsap.delayedCall(2.2, wave);

    });

    return () => {
      ctx.revert();
      splitRef.current?.revert();
      splitRef.current = null;
    };
  }, []);

  // Proximity Hover Effect (Stretch & Blur)
  const handleMouseMove = (e: React.MouseEvent) => {
    // Disable on touch devices to avoid stuck hover states and scroll interference
    if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) return;
    
    if (!splitRef.current) return;
    hoveringRef.current = true;
    const chars = splitRef.current.chars;
    
    chars.forEach((char) => {
      const rect = char.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      
      // Calculate horizontal distance from mouse to the center of the character
      const dist = Math.abs(e.clientX - centerX);
      const maxDist = 250; // Influence radius

      if (dist < maxDist) {
        // Character is near the mouse
        // Map distance so that dist=0 means max stretch (1.5), dist=maxDist means no stretch (1)
        const scaleY = gsap.utils.mapRange(0, maxDist, 1.6, 1, dist);
        const scaleX = gsap.utils.mapRange(0, maxDist, 1.15, 1, dist);
        const yOffset = gsap.utils.mapRange(0, maxDist, -20, 0, dist);
        // The closer to the mouse, the sharper it is (blur 0). The further, the blurrier (blur 4px)
        const blurAmount = gsap.utils.mapRange(0, maxDist, 0, 8, dist);
        const opacity = gsap.utils.mapRange(0, maxDist, 1, 0.4, dist);

        gsap.to(char, {
          scaleY,
          scaleX,
          y: yOffset,
          filter: `blur(${blurAmount}px)`,
          opacity,
          duration: 0.2,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      } else {
        // Character is far from the mouse
        gsap.to(char, {
          scaleY: 1,
          scaleX: 1,
          y: 0,
          filter: 'blur(8px)',
          opacity: 0.4,
          duration: 0.2,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      }
    });
  };

  const handleMouseLeave = () => {
    hoveringRef.current = false;
    if (!splitRef.current) return;
    gsap.to(splitRef.current.chars, {
      scaleY: 1,
      scaleX: 1,
      y: 0,
      filter: 'blur(0px)',
      opacity: 1,
      duration: 0.6,
      ease: 'elastic.out(1, 0.5)',
      overwrite: 'auto'
    });
  };

  return (
    <section
      ref={sectionRef}
      className="hero-scene min-h-screen flex flex-col justify-center relative px-8 md:px-16 lg:px-24 overflow-hidden"
      id="hero"
    >
      {/* Main name Container */}
      <div 
        ref={nameStageRef}
        className="hero-name-stage relative inline-block mt-12 md:mt-0 cursor-crosshair z-10 py-12"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <h1
          ref={nameRef}
          className="font-heading text-[clamp(3rem,13vw,16rem)] font-black leading-[0.85] tracking-tighter text-[var(--text)] whitespace-nowrap origin-bottom"
          style={{ perspective: '1000px' }}
        >
          {personalInfo.name}
        </h1>
      </div>

      {/* Subtitle with scramble */}
      <p
        ref={subtitleRef}
        className="font-mono text-sm md:text-base text-[var(--text-secondary)] mt-6 md:mt-8 tracking-widest uppercase relative z-20"
      >
        <ScrambleText text={personalInfo.subtitle} speed={25} />
      </p>

      {/* Stats row */}
      <div ref={statsRef} className="grid grid-cols-2 gap-y-8 gap-x-4 md:flex md:flex-wrap md:gap-16 mt-12 md:mt-16 relative z-20">
        {stats.map((stat, i) => (
          <div key={i} className="group">
            <div className="font-heading text-lg md:text-2xl font-bold text-[var(--text)] tracking-tight">
              {stat.value}
            </div>
            <div className="font-mono text-[10px] md:text-xs text-[var(--text-muted)] tracking-wider mt-1">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      <div className="hero-actions">
        <a href="#projects" className="hero-project-link" onClick={event => { event.preventDefault(); scrollToSection('#projects'); }}>Explorar proyectos <ArrowUpRight size={16} aria-hidden="true" /></a>
        <a href="#about" className="hero-about-link" onClick={event => { event.preventDefault(); scrollToSection('#about'); }}>Sobre mí <ArrowDownRight size={16} aria-hidden="true" /></a>
      </div>
      <div className="hero-handoff-line" aria-hidden="true" />

      {/* Scroll indicator */}
      <div
        ref={scrollIndicatorRef}
        className="absolute bottom-12 right-8 md:right-16 lg:right-24 flex flex-col items-center gap-3 z-20"
      >
        <span className="font-mono text-[10px] text-[var(--text-muted)] tracking-[0.2em] uppercase"
          style={{ writingMode: 'vertical-rl' }}
        >
          Scroll
        </span>
        <div className="w-[1px] h-12 bg-[var(--border-hover)]" />
      </div>
    </section>
  );
};