import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const WORD = 'CONTACTO';
// The second letter is the "O" we fly through.
const PORTAL_INDEX = 1;

/**
 * Bridge between Projects and Contact: the word CONTACTO is pinned and scaled up
 * around the counter of its "O" until the hole fills the viewport, landing on
 * the contact background.
 */
export const ContactZoom = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const word = wordRef.current;
    const portal = portalRef.current;
    if (!section || !word || !portal) return;
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      // Origin = centre of the O, measured in the word's own (untransformed) box.
      const setOrigin = () => {
        gsap.set(word, { scale: 1 });
        const w = word.getBoundingClientRect();
        const o = portal.getBoundingClientRect();
        gsap.set(word, { transformOrigin: `${o.left - w.left + o.width / 2}px ${o.top - w.top + o.height * 0.52}px` });
      };
      setOrigin();
      const css = getComputedStyle(document.documentElement);
      const from = css.getPropertyValue('--bg').trim();
      const to = css.getPropertyValue('--bg-elevated').trim();

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section, start: 'top top', end: '+=110%', pin: true, scrub: 0.6,
          anticipatePin: 1, invalidateOnRefresh: true, onRefreshInit: setOrigin,
        },
      });
      tl.fromTo(word, { scale: 1 }, { scale: 60, ease: 'power3.in', duration: 1 }, 0)
        .fromTo('.contact-zoom-letter:not(.is-portal)', { opacity: 1 }, { opacity: 0, duration: 0.35 }, 0.45)
        .fromTo(section, { backgroundColor: from }, { backgroundColor: to, duration: 0.3 }, 0.7)
        .fromTo('.contact-zoom-kicker', { opacity: 1, y: 0 }, { opacity: 0, y: -30, duration: 0.2 }, 0);
    });

    return () => media.revert();
  }, []);

  return (
    <section ref={sectionRef} className="contact-zoom" aria-hidden="true">
      <span className="contact-zoom-kicker font-mono">05 / Sigue bajando</span>
      <div ref={wordRef} className="contact-zoom-word font-heading">
        {WORD.split('').map((letter, i) => (
          <span
            key={i}
            ref={i === PORTAL_INDEX ? portalRef : undefined}
            className={`contact-zoom-letter${i === PORTAL_INDEX ? ' is-portal' : ''}`}
          >
            {letter}
          </span>
        ))}
      </div>
    </section>
  );
};
