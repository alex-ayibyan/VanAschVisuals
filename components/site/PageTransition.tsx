'use client';

import { ViewTransition } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Fades page content out and in on navigation. Keyed by path so React sees the old
 * page leave and the new one enter. Shared elements (the project cover) morph on top.
 */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <ViewTransition key={pathname} enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
