import { memo, type CSSProperties } from 'react';

export interface BurstEvent {
  id: number;
  x: number;
  y: number;
  big?: boolean;
}

const SYMBOLS = ['✦', '◆', '✧', '▪'];
const COLORS = ['#38bdf8', '#818cf8', '#34d399', '#fbbf24'];

export const SparkleBurst = memo(function SparkleBurst({ bursts }: { bursts: BurstEvent[] }) {
  if (bursts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {bursts.map((burst) => {
        const count = burst.big ? 12 : 8;
        return Array.from({ length: count }).map((_, idx) => {
          const angle = (Math.PI * 2 * idx) / count;
          const dist = (burst.big ? 88 : 54) + ((idx * 17) % 32);
          const tx = Math.cos(angle) * dist;
          const ty = Math.sin(angle) * dist - 16;

          const style = {
            left: `${burst.x}px`,
            top: `${burst.y}px`,
            color: COLORS[idx % COLORS.length],
            fontSize: burst.big ? '14px' : '11px',
            '--tx': `${tx.toFixed(0)}px`,
            '--ty': `${ty.toFixed(0)}px`,
          } as CSSProperties;

          return (
            <span key={`${burst.id}-${idx}`} className="burst-particle select-none" style={style}>
              {SYMBOLS[idx % SYMBOLS.length]}
            </span>
          );
        });
      })}
    </div>
  );
});
