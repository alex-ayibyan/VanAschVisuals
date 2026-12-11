'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

let lenis: Lenis | null = null;

/** The active smooth-scroll instance, or null (reduced motion, touch-only, not mounted). */
export function getLenis(): Lenis | null {
  return lenis;
}

/** Smooth-scrolls to an element or the top of the page, with or without Lenis. */
export function smoothScrollTo(target: HTMLElement | 'top') {
  const instance = getLenis();
  if (instance) {
    instance.scrollTo(target === 'top' ? 0 : target, { offset: target === 'top' ? 0 : -70 });
  } else if (target === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    target.scrollIntoView({ behavior: 'smooth' });
  }
}

/** Buttery wheel scrolling (Lenis). Touch scrolling stays native. */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const instance = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis = instance;
    document.documentElement.classList.add('lenis');

    let frame = 0;
    const raf = (time: number) => {
      instance.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      instance.destroy();
      lenis = null;
      document.documentElement.classList.remove('lenis');
    };
  }, []);

  return null;
}
