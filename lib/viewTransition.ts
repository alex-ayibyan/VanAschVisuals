import { flushSync } from 'react-dom';

type VT = { finished: Promise<void> };
type DocWithVT = Document & { startViewTransition?: (cb: () => void) => VT };

/**
 * Runs a React state update inside a View Transition so the browser can morph
 * elements that share a view-transition-name (e.g. a photo growing into the lightbox).
 * flushSync makes React commit the DOM synchronously inside the callback, which the
 * View Transition API needs to capture the new state.
 * Returns the transition, or null when it ran without animation.
 */
export function runViewTransition(update: () => void): VT | null {
  const doc = document as DocWithVT;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Hidden tabs don't render frames, so a transition there would stall until timeout
  if (!doc.startViewTransition || reduced || document.visibilityState !== 'visible') {
    flushSync(update);
    return null;
  }
  return doc.startViewTransition(() => {
    flushSync(update);
  });
}
