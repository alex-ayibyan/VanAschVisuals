'use client';

import { useLayoutEffect } from 'react';

/**
 * When the homepage opens with a hash (/#about, /#project-xyz) jump to that element
 * before the first paint, so view transitions land on the right spot.
 */
export default function HashScroll() {
  useLayoutEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    if (id.startsWith('project-')) {
      el.scrollIntoView({ block: 'center' });
    } else {
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70 });
    }
  }, []);
  return null;
}
