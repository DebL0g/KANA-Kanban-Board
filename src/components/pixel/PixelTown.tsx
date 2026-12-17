import { memo, useId } from 'react';
import { Sprite } from './Sprite';
import {
  CAT,
  CAT_PALETTE,
  FIREWORK,
  LANTERN_LIT,
  LANTERN_UNLIT,
  MINI_LANTERN,
  MOON,
  SAKURA_CANOPY,
  TORII,
} from './sprites';

export const TOWN_GOAL = 7;

const W = 240;
const H = 48;
const GROUND = 40;

const STARS: [number, number][] = [
  [8, 4], [21, 9], [33, 3], [47, 7], [58, 2], [71, 6], [88, 3], [97, 9], [112, 4], [124, 10], [150, 6], [154, 12], [3, 13],
  [166, 3], [181, 8], [197, 4], [206, 11], [231, 5], [236, 12],
];

// Lantern string between the two houses, sagging in the middle.
const STRING_FROM = { x: 41, y: 17 };
const STRING_TO = { x: 104, y: 15 };
function stringY(t: number) {
  return STRING_FROM.y + (STRING_TO.y - STRING_FROM.y) * t + Math.sin(Math.PI * t) * 5;
}
const LANTERN_T = Array.from({ length: TOWN_GOAL }, (_, i) => (i + 1) / (TOWN_GOAL + 1));

/** Deterministic 0..1 value per canopy cell so the blossoms appear in a stable order. */
function cellRank(x: number, y: number) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function Window({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={6} height={6} fill={lit ? 'var(--shoji-on)' : 'var(--shoji-off)'} />
      <rect x={x + 2} y={y} width={1} height={6} fill="var(--wood)" opacity={0.55} />
      <rect x={x} y={y + 3} width={6} height={1} fill="var(--wood)" opacity={0.55} />
      {lit && <rect x={x - 1} y={y - 1} width={8} height={8} fill="var(--shoji-on)" opacity={0.18} className="town-glow" />}
    </g>
  );
}

interface PixelTownProps {
  /** Tasks completed this week. */
  done: number;
}

/**
 * A little Japanese street at night that comes alive as you finish tasks this week:
 * lanterns light one by one, windows glow, the sakura blooms, a cat visits, and at the
 * weekly goal there are fireworks. It starts quiet again every Monday.
 */
export const PixelTown = memo(function PixelTown({ done }: PixelTownProps) {
  const gradId = useId();
  const lit = Math.min(done, TOWN_GOAL);
  const bloom = Math.min(1, done / 5);

  const canopyX = 63;
  const canopyY = 15;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
      shapeRendering="crispEdges"
      className="block h-full w-full"
      role="img"
      aria-label={`Pixel town: ${lit} of ${TOWN_GOAL} lanterns lit this week`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--sky-top)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--sky-bottom)' }} />
        </linearGradient>
      </defs>

      {/* Sky, stars, moon */}
      <rect width={W} height={H} fill={`url(#${gradId})`} />
      {STARS.map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={1} height={1} fill="var(--star)" opacity={i % 3 === 0 ? 0.9 : 0.5} />
      ))}
      <Sprite rows={MOON} palette={{ m: 'var(--moon)', M: 'var(--shoji-off)' }} x={214} y={3} />

      {/* Weekly goal reached: fireworks */}
      {done >= TOWN_GOAL && (
        <g className="town-firework">
          <Sprite rows={FIREWORK} palette={{ a: '#ffd36e', b: '#ff7a8a', c: '#fff4d6' }} x={52} y={2} />
          <Sprite rows={FIREWORK} palette={{ a: '#8fd3ff', b: '#b59bff', c: '#ffffff' }} x={96} y={5} />
          <Sprite rows={FIREWORK} palette={{ a: '#a6f0b4', b: '#ffd36e', c: '#ffffff' }} x={196} y={9} />
        </g>
      )}

      {/* Far hills */}
      <path d="M0 34H10V31H22V29H34V31H48V28H60V30H76V27H92V29H108V26H122V29H136V27H150V30H164V27H178V25H194V28H208V30H222V27H240V40H0Z" fill="var(--far)" />

      {/* House A: single-storey machiya */}
      <rect x={4} y={18} width={38} height={2} fill="var(--roof-dark)" />
      <rect x={6} y={16} width={34} height={2} fill="var(--roof)" />
      <rect x={10} y={14} width={26} height={2} fill="var(--roof-dark)" />
      <rect x={14} y={13} width={18} height={1} fill="var(--roof)" />
      <rect x={8} y={20} width={30} height={GROUND - 20} fill="var(--wall)" />
      <Window x={11} y={23} lit={done >= 1} />
      <Window x={20} y={23} lit={done >= 2} />
      <Window x={29} y={23} lit={done >= 4} />
      <rect x={8} y={31} width={30} height={1} fill="var(--roof-dark)" />
      <rect x={19} y={33} width={8} height={GROUND - 33} fill="var(--wood)" />
      <rect x={18} y={33} width={10} height={3} fill="var(--torii)" />
      <rect x={22} y={33} width={1} height={3} fill="var(--wood)" />

      {/* Torii gate */}
      <Sprite rows={TORII} palette={{ T: 'var(--torii)', k: 'var(--wood)' }} x={46} y={GROUND - 16} />

      {/* Sakura tree: blossoms fill in as the week goes on */}
      <rect x={73} y={24} width={3} height={GROUND - 24} fill="var(--wood)" />
      <rect x={70} y={26} width={3} height={1} fill="var(--wood)" />
      <rect x={76} y={25} width={4} height={1} fill="var(--wood)" />
      {SAKURA_CANOPY.flatMap((row, y) =>
        row.split('').map((ch, x) => {
          if (ch !== 'c') return null;
          const rank = cellRank(x, y);
          if (rank >= bloom) {
            // Bare branch hints before bloom.
            return rank < 0.22 ? (
              <rect key={`${x}-${y}`} x={canopyX + x} y={canopyY + y} width={1} height={1} fill="var(--wood)" />
            ) : null;
          }
          const fill = rank < bloom * 0.25 ? '#fff0f4' : rank < bloom * 0.65 ? '#f6b6c8' : '#e98aa6';
          return <rect key={`${x}-${y}`} x={canopyX + x} y={canopyY + y} width={1} height={1} fill={fill} />;
        }),
      )}

      {/* House B: two-storey shop */}
      <rect x={106} y={12} width={42} height={2} fill="var(--roof-dark)" />
      <rect x={108} y={10} width={38} height={2} fill="var(--roof)" />
      <rect x={112} y={9} width={30} height={1} fill="var(--roof-dark)" />
      <rect x={109} y={14} width={36} height={12} fill="var(--wall)" />
      <Window x={113} y={17} lit={done >= 3} />
      <Window x={124} y={17} lit={done >= 5} />
      <Window x={135} y={17} lit={done >= 6} />
      <rect x={104} y={26} width={46} height={2} fill="var(--roof-dark)" />
      <rect x={106} y={28} width={42} height={1} fill="var(--roof)" />
      <rect x={109} y={29} width={36} height={GROUND - 29} fill="var(--wall)" />
      <rect x={113} y={31} width={14} height={6} fill={done >= 1 ? 'var(--shoji-on)' : 'var(--shoji-off)'} />
      <rect x={120} y={31} width={1} height={6} fill="var(--wood)" opacity={0.55} />
      <rect x={131} y={31} width={9} height={GROUND - 31} fill="var(--wood)" />
      <rect x={130} y={31} width={11} height={3} fill="#3c5a8a" />
      <rect x={135} y={31} width={1} height={3} fill="var(--wood)" />


      {/* Five-storey pagoda: its windows light up when the weekly goal is reached */}
      <rect x={176} y={3} width={1} height={7} fill="var(--wood)" />
      {[0, 1, 2, 3].map((i) => {
        const roofY = 10 + i * 7;
        const roofW = 14 + i * 4;
        const wallW = roofW - 6;
        return (
          <g key={i}>
            <rect x={176 - Math.floor(wallW / 2)} y={roofY + 2} width={wallW} height={5} fill="var(--wall)" />
            <rect x={176 - Math.floor(roofW / 2)} y={roofY} width={roofW} height={2} fill="var(--roof-dark)" />
            <rect x={175} y={roofY + 3} width={3} height={3} fill={done >= TOWN_GOAL ? 'var(--shoji-on)' : 'var(--shoji-off)'} />
          </g>
        );
      })}
      <rect x={166} y={38} width={21} height={2} fill="var(--stone)" />

      {/* Yatai food stall */}
      <rect x={203} y={27} width={1} height={GROUND - 27} fill="var(--wood)" />
      <rect x={229} y={27} width={1} height={GROUND - 27} fill="var(--wood)" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={200 + i * 4} y={24} width={4} height={3} fill={i % 2 === 0 ? 'var(--torii)' : '#f3ece0'} />
      ))}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={205 + i * 8} y={27} width={7} height={4} fill="#3c5a8a" />
      ))}
      <rect x={200} y={34} width={33} height={GROUND - 34} fill="var(--wood)" />
      <rect x={200} y={34} width={33} height={1} fill="var(--roof-dark)" />
      <Sprite rows={MINI_LANTERN} palette={done >= 2 ? LANTERN_LIT : LANTERN_UNLIT} x={231} y={28} />

      {/* A cat visits once the week is going well */}
      {done >= 4 && <Sprite rows={CAT} palette={CAT_PALETTE} x={127} y={3} />}

      {/* Lantern string */}
      <polyline
        points={Array.from({ length: 17 }, (_, i) => {
          const t = i / 16;
          return `${STRING_FROM.x + (STRING_TO.x - STRING_FROM.x) * t},${stringY(t)}`;
        }).join(' ')}
        fill="none"
        stroke="var(--wood)"
        strokeWidth={0.5}
        shapeRendering="auto"
      />
      {LANTERN_T.map((t, i) => {
        const x = Math.round(STRING_FROM.x + (STRING_TO.x - STRING_FROM.x) * t) - 1;
        const y = Math.round(stringY(t));
        const on = i < lit;
        return (
          <g key={i}>
            {on && <rect x={x - 2} y={y - 1} width={7} height={7} fill="#ffb35c" opacity={0.22} className="town-glow" />}
            <Sprite rows={MINI_LANTERN} palette={on ? LANTERN_LIT : LANTERN_UNLIT} x={x} y={y} />
          </g>
        );
      })}

      {/* Street */}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="var(--ground)" />
      {Array.from({ length: 30 }, (_, i) => (
        <rect key={i} x={i * 8 + (i % 2) * 3} y={GROUND + 2 + (i % 3)} width={4} height={1} fill="var(--stone)" />
      ))}
    </svg>
  );
});
