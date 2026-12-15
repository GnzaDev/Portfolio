import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import { personalInfo } from '../data/portfolio';
import { MagneticButton, ScrambleText, LocalTime } from '../components';
import { scrollToSection } from '../lib/navigation';

export const ContactSection = () => {
  const stageRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add('(min-height: 700px) and (prefers-reduced-motion: no-preference)', () => {
      const stage = stageRef.current;
      if (!stage) return;
      const scene = gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      scene.fromTo('.contact-title', { y: 100, scale: 0.9 }, { y: 0, scale: 1, ease: 'none' }, 0)
        .fromTo('.contact-intro', { opacity: 0.25, y: 28 }, { opacity: 1, y: 0, ease: 'none' }, 0.15)
        .fromTo('.contact-reveal-line', { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0);
    });
    return () => media.revert();
  }, []);

  const moveLetters = (event: React.PointerEvent<HTMLHeadingElement>) => {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    titleRef.current?.querySelectorAll('.contact-glyph').forEach(letter => {
      const box = letter.getBoundingClientRect();
      const influence = Math.max(0, 1 - Math.abs(event.clientX - box.left - box.width / 2) / 200);
      gsap.to(letter, { y: -18 * influence, rotate: 3 * influence, duration: 0.3, ease: 'power3.out', overwrite: true });
    });
  };
  const resetLetters = () => {
    if (titleRef.current) gsap.to(titleRef.current.querySelectorAll('.contact-glyph'), { y: 0, rotate: 0, duration: 0.5, ease: 'power3.out', overwrite: true });
  };

  return (
    <section id="contact" ref={stageRef} className="contact-stage" data-reveal-stage aria-labelledby="contact-title" onFocusCapture={() => scrollToSection('#contact')}>
      <div className="contact-panel">
        <div className="contact-topline"><span className="font-mono">05 / CONTACTO</span><LocalTime /></div>
        <div className="contact-center">
          <h2 id="contact-title" ref={titleRef} className="contact-title font-heading" aria-label="Let's work" onPointerMove={moveLetters} onPointerLeave={resetLetters}>
            <span className="contact-title-line contact-title-outline" aria-hidden="true">LET'S</span>
            <span className="contact-title-line" aria-hidden="true">{'WORK'.split('').map((letter, i) => <span key={i} className="contact-glyph">{letter}</span>)}<ArrowUpRight className="contact-title-arrow" strokeWidth={1} /></span>
          </h2>
          <div className="contact-intro">
            <p>¿Tienes un proyecto en mente? Estoy abierto a nuevas oportunidades y colaboraciones.</p>
            <MagneticButton href={`mailto:${personalInfo.email}`} variant="outline" className="contact-email">ENVIAR EMAIL <ArrowUpRight size={16} aria-hidden="true" /></MagneticButton>
          </div>
        </div>
        <footer className="contact-bottom">
          <div className="contact-reveal-line" aria-hidden="true" />
          <div className="contact-bottom-row">
            <div className="contact-socials">
              <a href={personalInfo.github} target="_blank" rel="noopener noreferrer"><ScrambleText text="GitHub" triggerOnHover /><ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (nueva pestaña)</span></a>
              <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer"><ScrambleText text="LinkedIn" triggerOnHover /><ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (nueva pestaña)</span></a>
            </div>
            <div className="contact-credits font-mono"><span>© {new Date().getFullYear()} Gonzalo Bustamante</span><span>Designed & Built with ♥</span></div>
          </div>
        </footer>
      </div>
    </section>
  );
};
