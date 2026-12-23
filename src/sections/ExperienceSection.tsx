import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, BriefcaseBusiness, GraduationCap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { experience, education, certifications } from '../data/portfolio';
import { TextReveal } from '../components';

interface TimelineEntry {
  period: string;
  title: string;
  org: string;
  body: React.ReactNode;
}

// The most recent year of the period: when a degree or job ended, or when an ongoing one started.
const latestYear = (period: string) => period.match(/\d{4}/g)?.pop() ?? period;

const workEntries: TimelineEntry[] = experience.map(exp => ({
  period: exp.period,
  title: exp.position,
  org: exp.company,
  body: (
    <ul className="space-y-3">
      {exp.responsibilities.map(resp => (
        <li key={resp} className="flex items-start gap-4">
          <span className="timeline-bullet mt-1.5 text-xs" aria-hidden="true">+</span>
          {resp}
        </li>
      ))}
    </ul>
  ),
}));

const educationEntries: TimelineEntry[] = education.map(edu => ({
  period: edu.period,
  title: edu.degree,
  org: edu.institution,
  body: <p>{edu.description}</p>,
}));

interface GroupHeaderProps {
  label: string;
  count: string;
  icon: LucideIcon;
}

// Sticks beside the entries on desktop so the current category is always visible.
const GroupHeader = ({ label, count, icon: Icon }: GroupHeaderProps) => (
  <div className="timeline-group-aside">
    <div className="timeline-group-header">
      <Icon className="timeline-group-icon" strokeWidth={1.3} aria-hidden="true" />
      <h3 className="timeline-group-label font-heading">{label}</h3>
      <p className="timeline-group-count font-mono">{count}</p>
    </div>
  </div>
);

const TimelineGroup = ({ entries, variant, ...header }: GroupHeaderProps & { entries: TimelineEntry[]; variant: 'work' | 'education' }) => (
  <div className={`timeline-group timeline-group--${variant}`}>
    <GroupHeader {...header} />
    {entries.map(entry => (
      <article key={entry.title} className="timeline-entry">
        <span className="timeline-dot" aria-hidden="true" />
        <span className="timeline-year font-heading" aria-hidden="true">{latestYear(entry.period)}</span>
        <div className="timeline-content">
          <p className="timeline-period font-mono">{entry.period}</p>
          <h4 className="timeline-title font-heading">{entry.title}</h4>
          <p className="timeline-org font-mono">{entry.org}</p>
          <div className="timeline-body">{entry.body}</div>
        </div>
      </article>
    ))}
  </div>
);

export const ExperienceSection: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      // The progress line draws down the track as you read it.
      gsap.fromTo('.timeline-progress', { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: track, start: 'top 65%', end: 'bottom 65%', scrub: 0.5 },
      });

      // Each entry lights up when the line reaches its dot.
      gsap.utils.toArray<HTMLElement>('.timeline-entry', track).forEach(entry => {
        ScrollTrigger.create({ trigger: entry, start: 'top 65%', end: 'max', toggleClass: { targets: entry, className: 'is-active' } });
        gsap.from(entry.querySelector('.timeline-content'), {
          x: 40, opacity: 0, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: entry, start: 'top 80%', once: true },
        });
        gsap.from(entry.querySelector('.timeline-year'), {
          yPercent: 60, opacity: 0, duration: 1, ease: 'expo.out',
          scrollTrigger: { trigger: entry, start: 'top 80%', once: true },
        });
      });
    });

    return () => media.revert();
  }, []);

  return (
    <section id="experience" className="py-32 md:py-48 px-6 md:px-12 lg:px-24 bg-[var(--bg)] relative z-10">
      <div className="max-w-screen-2xl mx-auto flex flex-col gap-16 md:gap-24 relative">
        <div className="w-full min-w-0">
          <div className="flex items-start gap-4 mb-4">
            <span className="font-mono text-sm text-[var(--text-muted)] shrink-0 mt-2 tracking-widest">03</span>
            <TextReveal as="h2" className="font-heading text-[clamp(2.5rem,11vw,11rem)] font-black text-[var(--text)] tracking-tighter leading-none">
              EXPERIENCE
            </TextReveal>
          </div>
          <p className="font-body text-[var(--text-secondary)] text-lg pl-8 lg:pl-12 max-w-sm">
            Un recorrido por mi trayectoria profesional y educativa en el mundo del desarrollo de software.
          </p>
        </div>

        <div ref={trackRef} className="timeline w-full lg:w-2/3 lg:ml-auto pb-16">
          <span className="timeline-rail" aria-hidden="true" />
          <span className="timeline-progress" aria-hidden="true" />
          <TimelineGroup variant="work" label="Trabajo" count={`${workEntries.length} experiencias`} icon={BriefcaseBusiness} entries={workEntries} />
          <TimelineGroup variant="education" label="Educación" count={`${educationEntries.length} títulos`} icon={GraduationCap} entries={educationEntries} />
          <div className="timeline-group">
            <GroupHeader label="Certificaciones" count={`${certifications.length} · INACAP`} icon={Award} />
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-[var(--text-secondary)]">
              {certifications.map(cert => (
                <li key={cert} className="flex items-start gap-4">
                  <span className="timeline-bullet mt-1.5 text-xs" aria-hidden="true">+</span>
                  {cert}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
