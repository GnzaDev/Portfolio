import { useEffect } from 'react';
import { scrollToSection } from '../lib/navigation';

const SECTION_MAP: Record<string, string> = {
  '1': '#about',
  '2': '#skills',
  '3': '#experience',
  '4': '#projects',
  '5': '#contact',
};

export function useKeyboardNav() {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key < '1' || e.key > '5') return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const section = SECTION_MAP[e.key];
      if (!section) return;

      e.preventDefault();
      if (document.querySelector('dialog[open]')) return;
      scrollToSection(section);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}