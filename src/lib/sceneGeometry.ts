type TriggerBounds = { top: number; right: number; bottom: number; left: number; width: number; height: number };

/** Circle clip centred on the trigger; progress 1 covers the farthest viewport corner. */
export function menuOriginCircle(bounds: TriggerBounds, width: number, height: number, progress: number) {
  const cx = bounds.left + bounds.width / 2;
  const cy = bounds.top + bounds.height / 2;
  const radius = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
  return `circle(${progress ? radius : 0}px at ${cx}px ${cy}px)`;
}

export function scrollNavigationChange(previousY: number, nextY: number, heroEnd: number): boolean | null {
  if (nextY < heroEnd) return false;
  if (Math.abs(nextY - previousY) < 12) return null;
  return nextY < previousY;
}

export function sectionScrollTop(bounds: { top: number; bottom: number }, scrollY: number, viewportHeight: number, revealFromEnd = false) {
  return Math.max(0, scrollY + (revealFromEnd ? bounds.bottom - viewportHeight : bounds.top));
}
