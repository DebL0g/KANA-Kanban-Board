import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

interface SmartImgProps {
  src: string;
  alt?: string;
  className?: string;
  style?: CSSProperties;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
}

/**
 * Skeleton handoff: a shimmering placeholder fills the space, then cross-fades into the image
 * (which sharpens in from a soft blur) once it has actually loaded.
 * The parent must be `relative` with a size; the image is laid out by `className`.
 */
export function SmartImg({ src, alt = '', className = '', style, loading = 'lazy', fetchPriority }: SmartImgProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const loaded = loadedSrc === src;

  // Images already in the cache may finish before React attaches onLoad.
  useLayoutEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) setLoadedSrc(src);
  }, [src]);

  return (
    <>
      <span aria-hidden="true" className={`skeleton pointer-events-none absolute inset-0 ${loaded ? 'skeleton-done' : ''}`} />
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        draggable={false}
        onLoad={() => setLoadedSrc(src)}
        onError={() => setLoadedSrc(src)}
        className={`img-handoff ${loaded ? 'img-handoff-in' : ''} ${className}`}
        style={style}
      />
    </>
  );
}
