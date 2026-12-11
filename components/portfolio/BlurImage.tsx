'use client';

import { CSSProperties, useCallback, useState } from 'react';
import { cldUrl, CloudinaryPreset, isCloudinary } from '@/lib/cloudinary';

interface BlurImageProps {
  src: string;
  preset: CloudinaryPreset;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  eager?: boolean;
  style?: CSSProperties;
}

/**
 * Image that shows a tiny blurred version (from Cloudinary) while the real one loads,
 * then fades the sharp image in. Reserves the right space when width/height are known.
 */
export default function BlurImage({ src, preset, alt, width, height, className, eager, style }: BlurImageProps) {
  const [loaded, setLoaded] = useState(false);
  // Images that finished loading before hydration don't fire onLoad again
  const imgRef = useCallback((el: HTMLImageElement | null) => {
    if (el?.complete && el.naturalWidth > 0) setLoaded(true);
  }, []);

  const placeholder = isCloudinary(src) ? cldUrl(src, 'placeholder') : null;
  const wrapperStyle = {
    ...(placeholder ? { '--placeholder': `url("${placeholder}")` } : {}),
    ...(width && height ? { aspectRatio: `${width} / ${height}`, '--ar': String(width / height) } : {}),
    ...style,
  } as CSSProperties;

  return (
    <span
      className={`blur-img${loaded ? ' is-loaded' : ''}${className ? ` ${className}` : ''}`}
      style={wrapperStyle}
      data-sized={width && height ? '' : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={cldUrl(src, preset)}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
      />
    </span>
  );
}
