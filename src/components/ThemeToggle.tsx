import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Moon, Sun } from 'lucide-react';

type ThemeDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

interface ThemeToggleProps {
  /** floating: fixed corner button (hidden on mobile). inline: placed inside the menu. */
  variant?: 'floating' | 'inline';
}

export const ThemeToggle = ({ variant = 'floating' }: ThemeToggleProps) => {
  const [isLight, setIsLight] = useState(() => document.documentElement.dataset.theme === 'light');

  // Several toggles can exist (corner + menu): keep each in sync with the document theme.
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setIsLight(root.dataset.theme === 'light'));
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);
  const [switching, setSwitching] = useState(false);

  const handleToggle = async (event: React.MouseEvent<HTMLButtonElement>) => {
    if (switching) return;
    const next = !isLight;
    const applyTheme = () => {
      document.documentElement.dataset.theme = next ? 'light' : 'dark';
      document.documentElement.style.colorScheme = next ? 'light' : 'dark';
      flushSync(() => setIsLight(next));
      try { localStorage.setItem('portfolio-theme', next ? 'light' : 'dark'); } catch { /* Storage can be unavailable in private contexts. */ }
    };
    const doc = document as ThemeDocument;
    if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      applyTheme();
      return;
    }
    // Keyboard activation originates at the control, not at the viewport's corner.
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    setSwitching(true);
    try {
      const transition = doc.startViewTransition(applyTheme);
      await transition.ready;
      await document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' },
      ).finished;
      await transition.finished;
    } catch {
      // A superseded transition should never leave the theme control locked.
    } finally { setSwitching(false); }
  };

  return (
    <button onClick={handleToggle} className={`theme-control theme-control--${variant}`} aria-label={isLight ? 'Activar tema oscuro' : 'Activar tema claro'} aria-pressed={isLight} aria-disabled={switching} title={isLight ? 'Tema oscuro' : 'Tema claro'}>
      <Sun size={20} strokeWidth={1.5} aria-hidden="true" className={isLight ? 'theme-icon-hidden' : 'theme-icon-visible'} />
      <Moon size={20} strokeWidth={1.5} aria-hidden="true" className={isLight ? 'theme-icon-visible' : 'theme-icon-hidden'} />
    </button>
  );
};
