import { sectionScrollTop } from './sceneGeometry';

export function scrollToSection(href: string) {
  const target = document.querySelector<HTMLElement>(href);
  if (!target) return;
  const top = sectionScrollTop(target.getBoundingClientRect(), window.scrollY, window.innerHeight, target.hasAttribute('data-reveal-stage'));
  window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}
