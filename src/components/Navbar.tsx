import { useEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, X } from 'lucide-react';
import { navLinks, personalInfo } from '../data/portfolio';
import { menuOriginCircle, scrollNavigationChange } from '../lib/sceneGeometry';
import { scrollToSection } from '../lib/navigation';
import { ThemeToggle } from './ThemeToggle';

const MenuClock = () => {
  const [time, setTime] = useState('');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit', hour12: false });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="mm-clock font-mono">{time && `SCL ${time}`}</span>;
};

const sectionHints: Record<string, string> = {
  '#about': 'Quién soy',
  '#skills': 'Stack y herramientas',
  '#experience': 'Trayectoria',
  '#projects': '08 proyectos',
  '#contact': 'Hablemos',
};

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const quickLinksRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const destinationRef = useRef<string | null>(null);
  const previousOverflowRef = useRef('');
  const [activeHref, setActiveHref] = useState<string | null>(null);

  useEffect(() => {
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => visible.set(`#${entry.target.id}`, entry.isIntersecting));
      const current = navLinks.find(link => visible.get(link.href));
      if (current) setActiveHref(current.href);
      else if (![...visible.values()].some(Boolean)) setActiveHref(null);
    }, { rootMargin: '-45% 0px -45% 0px' });
    navLinks.forEach(link => { const el = document.querySelector(link.href); if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    const ctx = gsap.context(() => {
      gsap.to(progressRef.current, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
      });
    });
    return () => {
      ctx.revert();
      timelineRef.current?.kill();
      dialog?.close();
      document.body.style.overflow = previousOverflowRef.current;
      window.dispatchEvent(new CustomEvent('portfolio:menu', { detail: false }));
    };
  }, []);

  useEffect(() => {
    let anchorY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const hero = document.getElementById('hero');
      if (dialogRef.current?.open || !hero) { anchorY = y; return; }
      const change = scrollNavigationChange(anchorY, y, hero.offsetTop + hero.offsetHeight);
      if (change !== null) {
        // Never retract a link while someone is navigating it with the keyboard.
        const focus = document.activeElement;
        const keyboardInside = quickLinksRef.current?.contains(focus) && focus?.matches(':focus-visible');
        if (change || !keyboardInside) setExpanded(change);
        anchorY = y;
      }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, []);

  const finishClose = () => {
    dialogRef.current?.close();
    document.body.style.overflow = previousOverflowRef.current;
    setIsOpen(false);
    window.dispatchEvent(new CustomEvent('portfolio:menu', { detail: false }));
    triggerRef.current?.focus({ preventScroll: true });
    const href = destinationRef.current;
    destinationRef.current = null;
    if (href) requestAnimationFrame(() => scrollToSection(href));
  };

  const closeMenu = (href?: string) => {
    destinationRef.current = href ?? null;
    if (timelineRef.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timelineRef.current.timeScale(1.8).reverse();
    } else finishClose();
  };

  const openMenu = () => {
    const dialog = dialogRef.current;
    const surface = surfaceRef.current;
    const trigger = triggerRef.current;
    if (!dialog || !surface || !trigger || dialog.open) return;
    timelineRef.current?.kill();
    previousOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    setIsOpen(true);
    window.dispatchEvent(new CustomEvent('portfolio:menu', { detail: true }));
    const chars = surface.querySelectorAll('.mm-rise');
    const fades = surface.querySelectorAll('.mm-num, .mm-end, .morph-menu-footer');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(chars, { clearProps: 'all' });
      gsap.set(fades, { clearProps: 'all' });
      gsap.set(surface, { clipPath: 'none' });
      gsap.fromTo(surface, { opacity: 0 }, { opacity: 1, duration: 0.2, clearProps: 'opacity' });
      return;
    }
    timelineRef.current = gsap.timeline({ onReverseComplete: finishClose })
      // Uniform circular reveal from the trigger centre: no aspect-ratio stretching.
      .fromTo(surface,
        { clipPath: menuOriginCircle(trigger.getBoundingClientRect(), innerWidth, innerHeight, 0) },
        { clipPath: menuOriginCircle(trigger.getBoundingClientRect(), innerWidth, innerHeight, 1), duration: 0.8, ease: 'power4.inOut' },
      )
      .fromTo(surface.querySelector('.morph-menu-links'), { y: 40 }, { y: 0, duration: 0.9, ease: 'expo.out' }, 0.3)
      .fromTo(chars, { yPercent: 115, rotate: 6 }, { yPercent: 0, rotate: 0, stagger: 0.01, duration: 0.8, ease: 'expo.out' }, 0.35)
      .fromTo(fades, { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.04, duration: 0.5, ease: 'power3.out' }, 0.65);
  };

  return (
    <>
      <a href="#hero" className="site-brand" onClick={event => { event.preventDefault(); scrollToSection('#hero'); }}>
        <span className="site-brand-name">GONZALO</span><span className="site-brand-dot">.</span>DEV
      </a>
      <nav className="scroll-nav" data-expanded={expanded} aria-label="Navegación rápida">
        <div ref={quickLinksRef} className="scroll-nav-links" aria-hidden={!expanded}>
          <div className="scroll-nav-links-inner">
            <a href="#projects" tabIndex={expanded ? 0 : -1} onClick={event => { event.preventDefault(); scrollToSection('#projects'); }}>Proyectos</a>
            <a href="#contact" tabIndex={expanded ? 0 : -1} onClick={event => { event.preventDefault(); scrollToSection('#contact'); }}>Contacto</a>
          </div>
        </div>
        <button ref={triggerRef} className="hamburger" onClick={openMenu} aria-label="Abrir menú" aria-expanded={isOpen} aria-controls="portfolio-menu">
          <span className="hamburger-line" /><span className="hamburger-line" /><span className="hamburger-line" />
        </button>
      </nav>
      <dialog ref={dialogRef} id="portfolio-menu" className="morph-menu-dialog" aria-label="Navegación principal" onCancel={event => { event.preventDefault(); closeMenu(); }}>
        <div ref={surfaceRef} className="morph-menu-surface">
          <span className="morph-menu-brand font-mono" aria-hidden="true">GONZALO.DEV</span>
          <button className="morph-menu-close" aria-label="Cerrar menú" onClick={() => closeMenu()} autoFocus><X size={22} strokeWidth={1.5} /></button>
          <nav className="morph-menu-links" aria-label="Secciones del portfolio">
            {navLinks.map((link, i) => (
              <a key={link.href} className="morph-menu-link" href={link.href} aria-label={link.label} aria-current={activeHref === link.href ? 'location' : undefined} data-active={activeHref === link.href} onClick={event => { event.preventDefault(); closeMenu(link.href); }}>
                <span className="mm-num font-mono" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span className="mm-label" aria-hidden="true">
                  {Array.from(link.label).map((char, j) => (
                    <span key={j} className="mm-char">
                      <span className="mm-rise"><span className="mm-roll" style={{ '--i': j } as CSSProperties}>
                        <span className="mm-c1">{char === ' ' ? '\u00A0' : char}</span>
                        <span className="mm-c2">{char === ' ' ? '\u00A0' : char}</span>
                      </span></span>
                    </span>
                  ))}
                </span>
                <span className="mm-end">
                  <span className="mm-hint font-mono" aria-hidden="true">{sectionHints[link.href]}</span>
                  <ArrowUpRight aria-hidden="true" />
                </span>
              </a>
            ))}
          </nav>
          <div className="morph-menu-footer">
            <span>De la idea a la interfaz.</span>
            <MenuClock />
            <ThemeToggle variant="inline" />
            <a href={`mailto:${personalInfo.email}`}><span className="mm-email-text">{personalInfo.email}</span><ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </dialog>
      <div className="scroll-progress" aria-hidden="true"><div ref={progressRef} className="scroll-progress-fill h-full" /></div>
    </>
  );
};
