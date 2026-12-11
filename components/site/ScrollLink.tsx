'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MouseEvent, ReactNode } from 'react';
import { smoothScrollTo } from './SmoothScroll';

interface ScrollLinkProps {
  /** Section on the homepage, e.g. "projects" — or omit for the top of the homepage */
  section?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Link to a homepage section. On the homepage it smooth-scrolls;
 * from another page it navigates to /#section.
 */
export default function ScrollLink({ section, className, children }: ScrollLinkProps) {
  const pathname = usePathname();
  const href = section ? `/#${section}` : '/';

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== '/') return;
    e.preventDefault();
    const el = section ? document.getElementById(section) : null;
    smoothScrollTo(el ?? 'top');
    history.replaceState(null, '', section ? `#${section}` : '/');
  };

  return (
    <Link href={href} className={className} onClick={onClick} scroll={!section}>
      {children}
    </Link>
  );
}
