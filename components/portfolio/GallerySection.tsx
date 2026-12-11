'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { CloudinaryPreset } from '@/lib/cloudinary';
import { runViewTransition } from '@/lib/viewTransition';
import { ProjectPart, LightboxImage, Photo } from '@/types';
import BlurImage from './BlurImage';
import Lightbox, { LIGHTBOX_TRANSITION_NAME } from './Lightbox';

interface GallerySectionProps {
  part: ProjectPart;
  partIndex: number;
  projectTitle: string;
  /** Photos of this part, in order */
  photos: Photo[];
}

type RowKind = 'full' | 'pair' | 'trio' | 'quad' | 'inset-right' | 'inset-left';
type Row = { kind: RowKind; items: number[] };

const ROW_SIZE: Record<RowKind, number> = {
  full: 1,
  pair: 2,
  trio: 3,
  quad: 4,
  'inset-right': 1,
  'inset-left': 1,
};

// Editorial rhythm per screen width: wider screens get more photos side by side.
const RHYTHMS: { minWidth: number; kinds: RowKind[] }[] = [
  { minWidth: 2400, kinds: ['full', 'quad', 'trio', 'quad', 'pair', 'quad'] },
  { minWidth: 1600, kinds: ['full', 'trio', 'pair', 'trio', 'inset-right', 'trio'] },
  { minWidth: 0, kinds: ['full', 'pair', 'inset-right', 'pair', 'inset-left'] },
];

function buildRows(count: number, width: number): Row[] {
  const rhythm = (RHYTHMS.find((r) => width >= r.minWidth) ?? RHYTHMS[RHYTHMS.length - 1]).kinds;
  const rows: Row[] = [];
  let i = 0;
  let step = 0;
  while (i < count) {
    let kind = rhythm[step % rhythm.length];
    const left = count - i;
    // Not enough photos left for this row: use the widest row that fits
    if (ROW_SIZE[kind] > left) kind = left >= 3 ? 'trio' : left === 2 ? 'pair' : 'inset-right';
    const size = ROW_SIZE[kind];
    rows.push({ kind, items: Array.from({ length: size }, (_, k) => i + k) });
    i += size;
    step++;
  }
  return rows;
}

/** Tracks an element's width so the photo rhythm can follow the screen (and browser zoom). */
function useElementWidth<T extends HTMLElement>(): [(el: T | null) => void, number] {
  const [width, setWidth] = useState(0);
  const observerRef = useRef<ResizeObserver | null>(null);
  const ref = useCallback((el: T | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    if (!el) return;
    // Measure right away so the first render already uses the right rhythm
    setWidth(el.getBoundingClientRect().width);
    const ro = new ResizeObserver((entries) => setWidth(entries[0].contentRect.width));
    ro.observe(el);
    observerRef.current = ro;
  }, []);
  return [ref, width];
}

export default function GallerySection({ part, partIndex, projectTitle, photos }: GallerySectionProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const photoRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const images: LightboxImage[] = useMemo(
    () =>
      photos.map((p) => ({
        src: p.url,
        title: projectTitle,
        description: part.title,
        width: p.width,
        height: p.height,
      })),
    [photos, projectTitle, part.title]
  );

  const [rowsRef, rowsWidth] = useElementWidth<HTMLDivElement>();
  const rows = useMemo(() => buildRows(images.length, rowsWidth), [images.length, rowsWidth]);

  const imgOf = (index: number) => photoRefs.current[index]?.querySelector('img') ?? null;

  // Opening: the clicked photo grows into the lightbox
  const openLightbox = (index: number) => {
    const img = imgOf(index);
    if (img) img.style.viewTransitionName = LIGHTBOX_TRANSITION_NAME;
    runViewTransition(() => {
      if (img) img.style.viewTransitionName = '';
      setLightboxIndex(index);
    });
  };

  // Closing: the lightbox photo shrinks back into its place in the story
  const closeLightbox = () => {
    if (lightboxIndex === null) return;
    const index = lightboxIndex;
    const button = photoRefs.current[index];
    const img = imgOf(index);
    button?.scrollIntoView({ block: 'center' });
    const transition = runViewTransition(() => {
      setLightboxIndex(null);
      if (img) img.style.viewTransitionName = LIGHTBOX_TRANSITION_NAME;
    });
    const cleanup = () => {
      if (img) img.style.viewTransitionName = '';
      button?.focus({ preventScroll: true });
    };
    if (transition) transition.finished.finally(cleanup);
    else cleanup();
  };

  const renderPhoto = (index: number, preset: CloudinaryPreset) => {
    const image = images[index];
    return (
      <figure key={index} className="story-photo">
        <button
          type="button"
          ref={(el) => {
            photoRefs.current[index] = el;
          }}
          className="story-photo-btn"
          onClick={() => openLightbox(index)}
          aria-label={`Open foto ${index + 1} van ${images.length}`}
        >
          <BlurImage
            src={image.src}
            preset={preset}
            alt={`${projectTitle} — ${part.title} — ${index + 1}`}
            width={image.width}
            height={image.height}
            eager={index < 2}
          />
        </button>
        <figcaption className="story-photo-index">{String(index + 1).padStart(2, '0')}</figcaption>
      </figure>
    );
  };

  return (
    <section className="story-part">
      <header className="story-part-head">
        <span className="story-part-number">Deel {String(partIndex + 1).padStart(2, '0')}</span>
        <h3 className="story-part-title">{part.title}</h3>
        {images.length > 0 && <span className="story-part-count">{images.length} foto&apos;s</span>}
      </header>

      {images.length === 0 ? (
        <div className="gallery-loading">
          <span>Foto&apos;s volgen binnenkort</span>
        </div>
      ) : (
        <div className="story-rows" ref={rowsRef}>
          {rows.map((row, r) => (
            <div key={r} className={`story-row story-row--${row.kind}`}>
              {row.items.map((i) => renderPhoto(i, row.kind === 'full' ? 'large' : 'gallery'))}
            </div>
          ))}
        </div>
      )}

      {lightboxIndex !== null && (
        <Lightbox
          images={images}
          index={lightboxIndex}
          onClose={closeLightbox}
          onNavigate={setLightboxIndex}
        />
      )}
    </section>
  );
}
