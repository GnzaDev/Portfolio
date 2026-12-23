import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { navLinks, personalInfo } from '../data/portfolio';
import { MagneticButton, ScrambleText, LocalTime } from '../components';
import { DotMatrixText } from '../components/DotMatrixText';
import { scrollToSection } from '../lib/navigation';

export const ContactSection = () => {
  const stageRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const reveal = useRef({ value: 1 });
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add('(min-height: 700px) and (prefers-reduced-motion: no-preference)', () => {
      const stage = stageRef.current;
      if (!stage) return;
      const split = SplitText.create('.contact-word', { type: 'chars', mask: 'chars', charsClass: 'contact-glyph' });
      split.masks.forEach(mask => mask.classList.add('contact-glyph-mask'));

      // Contact is a normal full-viewport section: everything assembles while it scrolls into view,
      // in reading order (title, text, actions, then the dot-matrix name).
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: stage, start: 'top 85%', end: 'top top', scrub: 0.6, invalidateOnRefresh: true } })
        .from(split.chars, { yPercent: 110, stagger: 0.04, duration: 0.4 }, 0)
        .fromTo('.contact-title-lets', { '--lets-mix': 0 }, { '--lets-mix': 100, duration: 0.4 }, 0.1)
        .fromTo('.contact-intro, .contact-actions, .contact-socials', { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.3 }, 0.3)
        .fromTo(reveal.current, { value: 0 }, { value: 1, duration: 0.55 }, 0.45)
        .fromTo('.contact-reveal-line', { scaleX: 0 }, { scaleX: 1, duration: 0.4 }, 0.6);
      return () => { split.revert(); reveal.current.value = 1; };
    });
    return () => media.revert();
  }, []);

  // Hover moves the masks, never the glyphs: overwriting the glyph tweens would freeze the scroll reveal midway.
  const moveLetters = (event: React.PointerEvent<HTMLHeadingElement>) => {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    titleRef.current?.querySelectorAll('.contact-glyph-mask').forEach(letter => {
      const box = letter.getBoundingClientRect();
      const influence = Math.max(0, 1 - Math.abs(event.clientX - box.left - box.width / 2) / 200);
      gsap.to(letter, { y: -12 * influence, rotate: 3 * influence, duration: 0.3, ease: 'power3.out', overwrite: true });
    });
  };
  const resetLetters = () => {
    if (titleRef.current) gsap.to(titleRef.current.querySelectorAll('.contact-glyph-mask'), { y: 0, rotate: 0, duration: 0.5, ease: 'power3.out', overwrite: true });
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable: the mailto link remains */ }
  };

  return (
    <section id="contact" ref={stageRef} className="contact-stage" data-reveal-stage aria-labelledby="contact-title" onFocusCapture={() => scrollToSection('#contact')}>
      <div className="contact-panel">
        <div className="contact-veil" aria-hidden="true" />
        <div className="contact-topline"><span className="font-mono">05 / CONTACTO</span><LocalTime /></div>
        <div className="contact-main">
          <div className="contact-left">
            <h2 id="contact-title" ref={titleRef} className="contact-title font-heading" aria-label="Let's work" onPointerMove={moveLetters} onPointerLeave={resetLetters}>
              <span className="contact-title-lets" aria-hidden="true"><span className="contact-word">LET'S</span></span>{' '}
              <span className="contact-title-work" aria-hidden="true"><span className="contact-word">WORK</span></span>
            </h2>
            <p className="contact-intro">¿Tienes un proyecto en mente? Estoy abierto a nuevas oportunidades y colaboraciones.</p>
            <div className="contact-actions">
              <MagneticButton href={`mailto:${personalInfo.email}`} variant="outline" className="contact-email">ENVIAR EMAIL <ArrowUpRight size={16} aria-hidden="true" /></MagneticButton>
              <button type="button" className="contact-copy font-mono" onClick={copyEmail}>
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span aria-live="polite">{copied ? 'Copiado' : 'Copiar email'}</span>
              </button>
            </div>
          </div>
          <div className="contact-socials">
            <a href={personalInfo.github} target="_blank" rel="noopener noreferrer"><span className="contact-link-text"><ScrambleText text="GitHub" triggerOnHover /></span><ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (nueva pestaña)</span></a>
            <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer"><span className="contact-link-text"><ScrambleText text="LinkedIn" triggerOnHover /></span><ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (nueva pestaña)</span></a>
          </div>
        </div>
        <DotMatrixText text="BUILD" reveal={reveal} className="contact-name" />
        <footer className="contact-bottom">
          <div className="contact-reveal-line" aria-hidden="true" />
          <div className="contact-credits font-mono"><span>© {new Date().getFullYear()} Gonzalo Bustamante</span>
            <nav className="contact-index" aria-label="Índice del portfolio">
              {navLinks.filter(link => link.href !== '#contact').map(link => (
                <a key={link.href} href={link.href} onClick={event => { event.preventDefault(); scrollToSection(link.href); }}>{link.label.toLowerCase()}</a>
              ))}
            </nav>
            <span>Diseñado y desarrollado por Gonzalo</span></div>
        </footer>
      </div>
    </section>
  );
};
