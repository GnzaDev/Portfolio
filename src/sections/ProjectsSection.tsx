import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, LockKeyhole, AudioLines, MapPin, Pill, Sparkles, Radio, Utensils, MessagesSquare, KeyRound, Code2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { projects } from '../data/portfolio';
import { ProjectMockup } from '../components/ProjectMockup';

const projectIcons: Record<string, LucideIcon> = {
  GnzaSync: AudioLines, DondeComerBAES: MapPin, 'Farmacia App': Pill, Tinkay: Sparkles,
  'StreamBot Discord': Radio, RestioAPP: Utensils, DimePiola: MessagesSquare, KeysBot: KeyRound,
};

export const ProjectsSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    const media = gsap.matchMedia();

    media.add('(min-width: 1024px) and (min-height: 800px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray<HTMLElement>('.work-card', track);
      const distance = () => Math.max(0, track.scrollWidth - section.clientWidth);
      const journey = gsap.to(track, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: section, start: 'top top', end: () => `+=${distance()}`,
          pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true,
          // Declaring a priority makes GSAP sort triggers by page position on refresh. Without it, crossing the
          // breakpoint recreates this pin last and the Contact zoom gets pinned on top of the projects.
          refreshPriority: 0,
          onUpdate: self => {
            if (barRef.current) gsap.set(barRef.current, { scaleX: self.progress });
            setActive(Math.round(self.progress * (projects.length - 1)));
          },
        },
      });
      triggerRef.current = journey.scrollTrigger!;

      const splits: SplitText[] = [];
      cards.forEach((card, i) => {
        const icon = card.querySelector('.work-project-icon');
        const copy = card.querySelector('.work-copy');
        const number = card.querySelector('.work-number');
        const title = card.querySelector('.work-copy h3');
        const enter = { trigger: card, containerAnimation: journey };

        const dim = card.querySelector('.work-dim');
        const numberText = card.querySelector('.work-number text');
        const rest = 'center 42%'; // resting position of the first/last cards
        // Depth: cards swing in from the right and out to the left around the perspective stage.
        gsap.set(card, { transformOrigin: '50% 50%' });
        if (i > 0) {
          gsap.fromTo(card, { rotateY: -18, scale: 0.86 }, { rotateY: 0, scale: 1, ease: 'none', scrollTrigger: { ...enter, start: 'left right', end: rest, scrub: true } });
          gsap.fromTo(dim, { opacity: 0.55 }, { opacity: 0, ease: 'none', scrollTrigger: { ...enter, start: 'left right', end: rest, scrub: true } });
          // Number draws in, then fills with the accent.
          gsap.fromTo(numberText, { strokeDashoffset: 2000 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { ...enter, start: 'left right', end: 'center 60%', scrub: true } });
          gsap.fromTo(numberText, { fillOpacity: 0 }, { fillOpacity: 0.08, ease: 'none', scrollTrigger: { ...enter, start: 'center 60%', end: rest, scrub: true } });
        }
        gsap.fromTo(card, { rotateY: 0, scale: 1 }, { rotateY: 18, scale: 0.86, ease: 'none', immediateRender: false, scrollTrigger: { ...enter, start: rest, end: 'right left', scrub: true } });
        gsap.fromTo(dim, { opacity: 0 }, { opacity: 0.55, ease: 'none', immediateRender: false, scrollTrigger: { ...enter, start: rest, end: 'right left', scrub: true } });
        // Outline number lags behind the card (slower parallax).
        gsap.fromTo(number, { xPercent: -14 }, { xPercent: 14, ease: 'none', scrollTrigger: { ...enter, start: 'left right', end: 'right left', scrub: true } });
        // The mockup glides in further than its card, which adds depth.
        const shot = card.querySelector('.work-shot');
        if (shot && i > 0) {
          gsap.fromTo(shot, { x: 220, y: 60 }, { x: 0, y: 0, ease: 'none', scrollTrigger: { ...enter, start: 'left right', end: rest, scrub: true } });
        }
        // Clip-path wipe as the card enters (the first card starts revealed).
        if (i > 0) {
          gsap.fromTo(copy,
            { clipPath: 'inset(0% 100% 0% 0% round 32px)' },
            { clipPath: 'inset(0% 0% 0% 0% round 32px)', ease: 'none', scrollTrigger: { ...enter, start: 'left 95%', end: 'left 40%', scrub: true } },
          );
        }
        // Title characters rise in once the card is on screen.
        if (title) {
          const split = new SplitText(title, { type: 'words,chars' });
          splits.push(split);
          gsap.from(split.chars, {
            y: 70, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.03,
            scrollTrigger: i === 0
              ? { trigger: section, start: 'top 70%', toggleActions: 'play none none none' }
              : { ...enter, start: 'left 70%', toggleActions: 'play none none reverse' },
          });
        }
        // Cascade once the card is ~60% from the left: icon pop, tags, then actions.
        const tags = card.querySelectorAll('.work-tech li');
        const actions = card.querySelectorAll('.work-actions > *');
        gsap.timeline({
          scrollTrigger: i === 0
            ? { trigger: section, start: 'top 70%', toggleActions: 'play none none none' }
            : { ...enter, start: 'left 60%', toggleActions: 'play none none reverse' },
        })
          .from(icon, { scale: 0.5, rotate: -30, opacity: 0, duration: 0.6, ease: 'back.out(2)' }, 0.25)
          .from(tags, { y: 22, opacity: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06 }, 0.5)
          .from(actions, { y: 22, opacity: 0, duration: 0.5, ease: 'power3.out', stagger: 0.1 }, '>-0.2');
      });
      return () => { splits.forEach(split => split.revert()); triggerRef.current = null; };
    });

    // Stacked layout (no pin): per-card reveal and number drift.
    media.add('(prefers-reduced-motion: no-preference) and (max-width: 1023px), (prefers-reduced-motion: no-preference) and (max-height: 799px)', () => {
      gsap.utils.toArray<HTMLElement>('.work-card', track).forEach(card => {
        gsap.from(card, { opacity: 0, y: 56, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none none' } });
        gsap.fromTo(card.querySelector('.work-number'), { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });

    // Cursor spotlight: one delegated listener, skipped on touch devices.
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const onMove = (e: PointerEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('.work-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    if (fine) section.addEventListener('pointermove', onMove);

    // Refresh after the display font has settled.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('portfolio:ready', refresh);
    return () => {
      window.removeEventListener('portfolio:ready', refresh);
      section.removeEventListener('pointermove', onMove);
      media.revert();
    };
  }, []);

  const goToProject = (index: number) => {
    const next = Math.max(0, Math.min(projects.length - 1, index));
    const trigger = triggerRef.current;
    if (trigger && trackRef.current) {
      const card = trackRef.current.children[next] as HTMLElement;
      const first = trackRef.current.children[0] as HTMLElement;
      const distance = trackRef.current.scrollWidth - sectionRef.current!.clientWidth;
      const progress = Math.min(1, (card.offsetLeft - first.offsetLeft) / distance);
      window.scrollTo({ top: trigger.start + progress * (trigger.end - trigger.start), behavior: 'smooth' });
    } else {
      document.getElementById(`project-${next}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section id="projects" ref={sectionRef} className="work-gallery" aria-labelledby="work-title">
      <header className="work-heading">
        <div className="work-title-row">
          <span className="font-mono work-section-number">04</span>
          <h2 id="work-title" className="font-heading">PROYECTOS<span className="work-total">({String(projects.length).padStart(2, '0')})</span></h2>
        </div>
        <p>Ideas que salen de la pantalla.<br /><span>Y se convierten en algo real.</span></p>
      </header>

      <div className="work-stage">
      <div ref={trackRef} className="work-track">
        {projects.map((project, i) => {
          const Icon = projectIcons[project.title] ?? Code2;
          return (
          <article key={project.title} id={`project-${i}`} className={`work-card${project.shot ? ' work-card--shot' : ''}`} aria-labelledby={`project-title-${i}`} onFocusCapture={() => { if (triggerRef.current && active !== i) goToProject(i); }}>
            <span className="work-glow" aria-hidden="true" />
            <svg className="work-number font-heading" viewBox="0 0 420 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><text x="420" y="240" textAnchor="end">{String(i + 1).padStart(2, '0')}</text></svg>
            {project.shot && <ProjectMockup shot={project.shot} title={project.title} />}
            <div className="work-copy">
              <div className="work-card-meta font-mono">
                <span>{String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
                <span>{project.status === 'PRIVATE' ? <><LockKeyhole size={12} aria-hidden="true" /> Privado</> : project.status === 'ACADEMIC' ? 'Académico' : project.status === 'PRODUCTION' ? 'En producción' : 'Hobby'}</span>
              </div>
              <div className="work-project-title"><Icon className="work-project-icon" strokeWidth={1.3} aria-hidden="true" /><h3 id={`project-title-${i}`} className="font-heading">{project.title}</h3></div>
              <p className="work-description">{project.description}</p>
              <ul className="work-tech" aria-label="Tecnologías">
                {project.tech.map(tech => <li key={tech}>{tech}</li>)}
              </ul>
              <div className="work-actions">
                {project.demo && <a className="work-button work-button-primary" href={project.demo} target="_blank" rel="noopener noreferrer"><span className="wb-label"><span data-text="Explorar web">Explorar web</span></span><span className="wb-arrow" aria-hidden="true"><ArrowUpRight size={18} /><ArrowUpRight size={18} /></span><span className="sr-only"> de {project.title} (nueva pestaña)</span></a>}
                {project.repo && <a className={`work-button ${project.demo ? '' : 'work-button-primary'}`} href={project.repo} target="_blank" rel="noopener noreferrer"><Github size={17} aria-hidden="true" /> Ver código<span className="sr-only"> de {project.title} (nueva pestaña)</span></a>}
                {!project.demo && !project.repo && <span className="work-no-link">{project.status === 'PRIVATE' ? 'Proyecto privado' : 'Aplicación de escritorio'} <ArrowUpRight size={16} aria-hidden="true" /></span>}
              </div>
            </div>
            <span className="work-dim" aria-hidden="true" />
          </article>
          );
        })}
      </div>
      </div>

      <nav className="work-navigation" aria-label="Recorrido de proyectos">
        <button className="work-icon-button" onClick={() => goToProject(active - 1)} disabled={active === 0} aria-label="Proyecto anterior"><ArrowLeft size={14} aria-hidden="true" /></button>
        <div className="work-progress">
          <div className="work-progress-label font-mono"><span>{String(active + 1).padStart(2, '0')}</span><span className="work-current-name">{projects[active].title}</span></div>
          <div className="work-progress-track" aria-hidden="true"><span ref={barRef} className="work-progress-bar" /></div>
        </div>
        <button className="work-icon-button" onClick={() => goToProject(active + 1)} disabled={active === projects.length - 1} aria-label="Proyecto siguiente"><ArrowRight size={14} aria-hidden="true" /></button>
      </nav>
    </section>
  );
};
