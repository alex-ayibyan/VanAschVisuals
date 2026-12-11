'use client';

import { PointerEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cldUrl } from '@/lib/cloudinary';
import { getLenis } from '@/components/site/SmoothScroll';
import { LightboxImage } from '@/types';

/** view-transition-name shared by the clicked photo and the lightbox photo */
export const LIGHTBOX_TRANSITION_NAME = 'lightbox-photo';

interface LightboxProps {
  images: LightboxImage[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

const SWIPE_DISTANCE = 70;
const DISMISS_DISTANCE = 120;

export default function Lightbox({ images, index, onClose, onNavigate }: LightboxProps) {
  const current = images[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  // Sharp version of the current photo has loaded (the gallery-size version shows meanwhile)
  const [fullLoaded, setFullLoaded] = useState<number | null>(null);

  const go = (dir: 1 | -1) => {
    const next = index + dir;
    if (next >= 0 && next < images.length) onNavigate(next);
  };

  // Keyboard, scroll lock, focus
  useEffect(() => {
    const lenis = getLenis();
    lenis?.stop();
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && index > 0) onNavigate(index - 1);
      if (e.key === 'ArrowRight' && index < images.length - 1) onNavigate(index + 1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [index, images.length, onClose, onNavigate]);

  // Keep the active thumbnail in view, and warm up the neighbours
  useEffect(() => {
    const active = thumbsRef.current?.querySelector<HTMLElement>('[aria-current="true"]');
    active?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    [index - 1, index + 1].forEach((i) => {
      if (images[i]) new Image().src = cldUrl(images[i].src, 'full');
    });
  }, [index, images]);

  // Swipe left/right to browse, drag down to close
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Let the arrow buttons receive their own clicks
    if ((e.target as Element).closest('button')) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Pointer already gone; dragging still works while it stays over the stage
    }
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    // Lock to the dominant direction; only allow dragging downwards vertically
    setOffset(Math.abs(dx) > Math.abs(dy) ? { x: dx, y: 0 } : { x: 0, y: Math.max(0, dy) });
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    const { x, y } = offset;
    drag.current = null;
    setDragging(false);
    setOffset({ x: 0, y: 0 });
    if (y > DISMISS_DISTANCE) onClose();
    else if (x < -SWIPE_DISTANCE) go(1);
    else if (x > SWIPE_DISTANCE) go(-1);
    else if (Math.abs(x) < 6 && y < 6 && e.target === e.currentTarget) onClose(); // tap on the backdrop
  };

  if (!current) return null;

  const dismissProgress = Math.min(offset.y / (DISMISS_DISTANCE * 2), 1);

  return createPortal(
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={`${current.title} — foto ${index + 1} van ${images.length}`}
      style={{ ['--lb-backdrop' as string]: String(1 - dismissProgress * 0.7) }}
      data-lenis-prevent
    >
      <div className="lb-top">
        <span className="lb-counter">
          {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
        </span>
        <span className="lb-caption">
          {current.title}
          {current.description && <span> — {current.description}</span>}
        </span>
        <button ref={closeRef} type="button" className="lb-close" onClick={onClose} aria-label="Sluiten">
          ×
        </button>
      </div>

      <div
        className={`lb-stage${dragging ? ' is-dragging' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className="lb-frame"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${1 - dismissProgress * 0.25})`,
            viewTransitionName: LIGHTBOX_TRANSITION_NAME,
          }}
        >
          {/* Gallery-size version is already cached, so it shows instantly; the sharp one fades in on top */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={`low-${index}`}
            className="lb-img"
            src={cldUrl(current.src, 'gallery')}
            alt=""
            width={current.width}
            height={current.height}
            draggable={false}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={`full-${index}`}
            className={`lb-img lb-img--full${fullLoaded === index ? ' is-loaded' : ''}`}
            src={cldUrl(current.src, 'full')}
            alt={`${current.title} — ${current.description} — ${index + 1}`}
            width={current.width}
            height={current.height}
            draggable={false}
            onLoad={() => setFullLoaded(index)}
          />
        </div>

        <button
          type="button"
          className="lb-nav lb-nav--prev"
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label="Vorige foto"
        >
          ‹
        </button>
        <button
          type="button"
          className="lb-nav lb-nav--next"
          onClick={() => go(1)}
          disabled={index === images.length - 1}
          aria-label="Volgende foto"
        >
          ›
        </button>
      </div>

      <div className="lb-thumbs" ref={thumbsRef}>
        {images.map((img, i) => (
          <button
            key={i}
            type="button"
            className="lb-thumb"
            aria-current={i === index}
            aria-label={`Foto ${i + 1}`}
            onClick={() => onNavigate(i)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cldUrl(img.src, 'thumb')} alt="" loading="lazy" draggable={false} />
          </button>
        ))}
      </div>
    </div>,
    document.body
  );
}
