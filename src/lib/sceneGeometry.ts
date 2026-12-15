type TriggerBounds = { top: number; right: number; bottom: number; left: number; width: number; height: number };

export function menuOriginClip(bounds: TriggerBounds, width: number, height: number) {
  return `inset(${bounds.top}px ${Math.max(0, width - bounds.right)}px ${Math.max(0, height - bounds.bottom)}px ${bounds.left}px round ${Math.min(bounds.width, bounds.height) / 2}px)`;
}

export function scrollNavigationChange(previousY: number, nextY: number, heroEnd: number): boolean | null {
  if (nextY < heroEnd) return false;
  if (Math.abs(nextY - previousY) < 12) return null;
  return nextY < previousY;
}

export function sectionScrollTop(bounds: { top: number; bottom: number }, scrollY: number, viewportHeight: number, revealFromEnd = false) {
  return Math.max(0, scrollY + (revealFromEnd ? bounds.bottom - viewportHeight : bounds.top));
}
