'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ScrollLink from '@/components/site/ScrollLink';

export default function SiteHeader() {
  const pathname = usePathname();
  const projectId = /^\/projecten\/([^/]+)/.exec(pathname)?.[1] ?? null;
  const [pastHero, setPastHero] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      setPastHero(y >= window.innerHeight * 0.75);
      // Hide while scrolling down, show again as soon as the visitor scrolls up (always near the top)
      if (y < 160) {
        setHidden(false);
        lastY = y;
      } else if (Math.abs(y - lastY) > 4) {
        setHidden(y > lastY && y > 160);
        lastY = y;
      }
    };
    const raf = requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', update);
    };
  }, [pathname]);

  // Every page starts with a dark full-bleed hero, so the header begins in its light-on-dark style
  const classes = ['site-header', !pastHero && 'on-hero', hidden && 'is-hidden'].filter(Boolean).join(' ');

  return (
    <header className={classes} style={{ viewTransitionName: 'site-header' }}>
      <ScrollLink className="wordmark">Van Asch Visuals</ScrollLink>
      {projectId ? (
        <Link
          className="header-back"
          href={`/#project-${projectId}`}
          transitionTypes={['nav-back']}
          scroll={false}
        >
          ← Alle projecten
        </Link>
      ) : (
        <nav className="site-nav">
          <ScrollLink section="projects">Projecten</ScrollLink>
          <ScrollLink section="about">Over mij</ScrollLink>
          <ScrollLink section="contact">Contact</ScrollLink>
        </nav>
      )}
    </header>
  );
}
