import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export function ChapterTitle({ children, className = '' }: { children: string; className?: string }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const title = titleRef.current;
      if (!title) return;
      gsap.fromTo(title.querySelector('.chapter-title-solid'),
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: title, start: 'top 95%', end: 'top 55%', scrub: 0.5 } },
      );
      gsap.fromTo(title, { x: () => innerWidth < 768 ? 0 : 60 },
        { x: 0, ease: 'none', scrollTrigger: { trigger: title, start: 'top bottom', end: 'top 55%', scrub: 0.5, invalidateOnRefresh: true } },
      );
    });
    return () => media.revert();
  }, []);
  return (
    <h2 ref={titleRef} className={`chapter-title ${className}`}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className="chapter-title-outline">{children}</span>
      <span aria-hidden="true" className="chapter-title-solid">{children}</span>
    </h2>
  );
}
