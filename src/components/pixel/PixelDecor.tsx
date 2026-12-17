import { useId } from 'react';
import { Sprite } from './Sprite';
import { ROOF_PALETTE, ROOF_TILE, SKYLINE_PALETTE, SKYLINE_TILE } from './sprites';

/** Kawara roof tiles running along the top edge of a panel. */
export function RoofStrip({ scale = 3, className = '' }: { scale?: number; className?: string }) {
  const id = useId();
  const h = ROOF_TILE.length * scale;
  return (
    <svg className={`block w-full ${className}`} height={h} shapeRendering="crispEdges" aria-hidden="true">
      <defs>
        <pattern
          id={id}
          width={ROOF_TILE[0].length}
          height={ROOF_TILE.length}
          patternUnits="userSpaceOnUse"
          patternTransform={`scale(${scale})`}
        >
          <Sprite rows={ROOF_TILE} palette={ROOF_PALETTE} />
        </pattern>
      </defs>
      <rect width="100%" height={h} fill="var(--roof)" />
      <rect width="100%" height={h} fill={`url(#${id})`} />
    </svg>
  );
}

/** Repeating pixel skyline that sits along the bottom of the page. */
export function Skyline({ scale = 3 }: { scale?: number }) {
  const id = useId();
  const h = SKYLINE_TILE.length * scale;
  return (
    <svg className="block w-full" height={h} shapeRendering="crispEdges" aria-hidden="true">
      <defs>
        <pattern
          id={id}
          width={SKYLINE_TILE[0].length}
          height={SKYLINE_TILE.length}
          patternUnits="userSpaceOnUse"
          patternTransform={`scale(${scale})`}
        >
          <Sprite rows={SKYLINE_TILE} palette={SKYLINE_PALETTE} />
        </pattern>
      </defs>
      <rect width="100%" height={h} fill={`url(#${id})`} />
    </svg>
  );
}

const PETALS = [
  { left: '8%', delay: '0s', duration: '9s' },
  { left: '27%', delay: '3.5s', duration: '11s' },
  { left: '49%', delay: '1.5s', duration: '10s' },
  { left: '68%', delay: '6s', duration: '12s' },
  { left: '86%', delay: '4.5s', duration: '9.5s' },
];

/** A handful of drifting pixel petals. Transform-only animation, disabled for reduced motion. */
export function FallingPetals() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="petal"
          style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration }}
        />
      ))}
    </div>
  );
}
