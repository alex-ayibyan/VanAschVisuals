import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Pagina niet gevonden',
};

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="not-found-code">404</p>
      <h1 className="not-found-title">Deze pagina bestaat niet</h1>
      <p className="not-found-text">
        Misschien is het project verplaatst of is de link niet helemaal juist.
      </p>
      <Link href="/" className="not-found-link">
        ← Terug naar Van Asch Visuals
      </Link>
    </main>
  );
}
