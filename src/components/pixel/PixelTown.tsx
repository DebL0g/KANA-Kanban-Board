import { memo, useId } from 'react';
import { Sprite } from './Sprite';
import { CAT, CAT_PALETTE, FIREWORK, LANTERN_LIT, LANTERN_UNLIT, MINI_LANTERN, MOON, SAKURA_CANOPY } from './sprites';

export const TOWN_GOAL = 7;

const W = 120;
const H = 112;
const STREET = 82;
const RIVER = 88;

const STARS: [number, number][] = [
  [6, 4], [17, 11], [29, 3], [41, 9], [52, 2], [63, 7], [83, 4], [91, 15], [112, 12], [116, 3], [3, 18], [45, 17],
];

// Lantern string strung across the street, in front of the mountain.
const STR_A = { x: 0, y: 30 };
const STR_B = { x: W, y: 28 };
const stringY = (t: number) => STR_A.y + (STR_B.y - STR_A.y) * t + Math.sin(Math.PI * t) * 7;
const LANTERN_T = Array.from({ length: TOWN_GOAL }, (_, i) => (i + 1) / (TOWN_GOAL + 1));

/** Stepped (pixel) outline of Mt Fuji, peak at (70, 18). */
const FUJI_TOP = 18;
const FUJI_BASE = 60;
function fujiHalf(y: number) {
  return Math.round(2 + (y - FUJI_TOP) * 1.1 + Math.max(0, y - 46) * 0.6);
}

function fujiPath(): string {
  const left: string[] = [];
  const right: string[] = [];
  for (let y = FUJI_TOP; y < FUJI_BASE; y += 2) {
    const half = fujiHalf(y);
    left.push(`${70 - half} ${y}`, `${70 - half} ${y + 2}`);
    right.unshift(`${70 + half} ${y}`, `${70 + half} ${y + 2}`);
  }
  // right was built bottom-up per step pair; fix pair order so each step goes up then in.
  const rightPath = right.map((_, i, arr) => (i % 2 === 0 ? arr[i + 1] : arr[i - 1]));
  return `M${[...left, ...rightPath].join('L')}Z`;
}
const FUJI = fujiPath();

function cellRank(x: number, y: number) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function Window({ x, y, lit, w = 5, h = 5 }: { x: number; y: number; lit: boolean; w?: number; h?: number }) {
  return (
    <g>
      {lit && <rect x={x - 1} y={y - 1} width={w + 2} height={h + 2} fill="var(--shoji-on)" opacity={0.2} className="town-glow" />}
      <rect x={x} y={y} width={w} height={h} fill={lit ? 'var(--shoji-on)' : 'var(--shoji-off)'} />
      <rect x={x + Math.floor(w / 2)} y={y} width={1} height={h} fill="var(--wood)" opacity={0.5} />
      <rect x={x} y={y + Math.floor(h / 2)} width={w} height={1} fill="var(--wood)" opacity={0.5} />
    </g>
  );
}

/** Taiko-bashi: a red arched bridge, with its reflection in the river. */
function Bridge() {
  const from = 30;
  const to = 90;
  const deck = (x: number) => Math.round(RIVER + 1 - 8 * Math.sin((Math.PI * (x - from)) / (to - from)));
  const cols = [];
  for (let x = from; x <= to; x += 1) {
    const y = deck(x);
    cols.push(<rect key={`d${x}`} x={x} y={y} width={1} height={2} fill="var(--torii)" />);
    cols.push(<rect key={`r${x}`} x={x} y={2 * RIVER + 6 - y} width={1} height={1} fill="var(--torii)" opacity={0.25} />);
    if ((x - from) % 6 === 0) cols.push(<rect key={`p${x}`} x={x} y={y - 4} width={1} height={4} fill="var(--torii)" />);
    cols.push(<rect key={`t${x}`} x={x} y={y - 4} width={1} height={1} fill="var(--torii)" opacity={0.85} />);
  }
  return <g>{cols}</g>;
}

interface PixelTownProps {
  /** Tasks completed this week. */
  done: number;
}

/**
 * An Edo-style riverside street at night beneath Mt Fuji. It comes alive as tasks are finished
 * this week: lanterns light one by one, windows glow, the sakura blooms, a cat visits, a boat
 * drifts by, and at the weekly goal the pagoda lights up under fireworks. Quiet again each Monday.
 */
export const PixelTown = memo(function PixelTown({ done }: PixelTownProps) {
  const gradId = useId();
  const lit = Math.min(done, TOWN_GOAL);
  const bloom = Math.min(1, done / 5);
  const goal = done >= TOWN_GOAL;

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
          <stop offset="55%" style={{ stopColor: 'var(--sky-bottom)' }} />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width={W} height={H} fill={`url(#${gradId})`} />
      {STARS.map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={1} height={1} fill="var(--star)" opacity={i % 3 === 0 ? 0.9 : 0.45} />
      ))}
      <Sprite rows={MOON} palette={{ m: 'var(--moon)', M: 'var(--shoji-off)' }} x={100} y={5} />

      {goal && (
        <g className="town-firework">
          <Sprite rows={FIREWORK} palette={{ a: '#ffd36e', b: '#ff7a8a', c: '#fff4d6' }} x={34} y={3} />
          <Sprite rows={FIREWORK} palette={{ a: '#8fd3ff', b: '#b59bff', c: '#ffffff' }} x={82} y={12} />
        </g>
      )}

      {/* Mt Fuji with snow cap */}
      <path d={FUJI} fill="var(--fuji)" />
      {[18, 20, 22, 24, 26, 28].map((y) => {
        const half = fujiHalf(y);
        return <rect key={y} x={70 - half} y={y} width={half * 2} height={2} fill="var(--snow)" />;
      })}
      {[-12, -7, -2, 3, 8].map((dx, i) => (
        <rect key={dx} x={70 + dx} y={30} width={2} height={i % 2 === 0 ? 3 : 2} fill="var(--snow)" />
      ))}

      {/* Drifting clouds */}
      <g className="cloud-drift">
        <rect x={8} y={22} width={18} height={2} fill="var(--cloud)" />
        <rect x={12} y={20} width={9} height={2} fill="var(--cloud)" />
        <rect x={84} y={34} width={22} height={2} fill="var(--cloud)" />
        <rect x={89} y={32} width={10} height={2} fill="var(--cloud)" />
      </g>

      {/* Far hills */}
      <path d="M0 58H8V55H18V53H30V56H44V54H58V57H76V55H92V52H104V55H120V70H0Z" fill="var(--far)" />

      {/* Five-storey pagoda */}
      <rect x={21} y={14} width={1} height={8} fill="var(--wood)" />
      {[0, 1, 2, 3, 4].map((i) => {
        const roofY = 22 + i * 8;
        const roofW = 11 + i * 3;
        const wallW = roofW - 5;
        return (
          <g key={i}>
            <rect x={21 - Math.floor(wallW / 2)} y={roofY + 2} width={wallW} height={6} fill="var(--torii)" opacity={0.78} />
            <rect x={21 - Math.floor(roofW / 2)} y={roofY} width={roofW} height={2} fill="var(--roof-dark)" />
            <rect x={21 - Math.floor(roofW / 2) + 1} y={roofY} width={roofW - 2} height={1} fill="var(--roof)" />
            <rect x={21 - Math.floor(roofW / 2) - 1} y={roofY - 1} width={1} height={1} fill="var(--roof-dark)" />
            <rect x={21 + Math.ceil(roofW / 2)} y={roofY - 1} width={1} height={1} fill="var(--roof-dark)" />
            <rect x={20} y={roofY + 4} width={3} height={2} fill={goal ? 'var(--shoji-on)' : 'var(--shoji-off)'} />
          </g>
        );
      })}

      {/* House A */}
      <rect x={0} y={62} width={38} height={2} fill="var(--roof-dark)" />
      <rect x={2} y={60} width={34} height={2} fill="var(--roof)" />
      <rect x={6} y={58} width={26} height={2} fill="var(--roof-dark)" />
      <rect x={2} y={64} width={34} height={STREET - 64} fill="var(--wall)" />
      <Window x={6} y={67} lit={done >= 1} />
      <Window x={14} y={67} lit={done >= 2} />
      <rect x={24} y={70} width={8} height={STREET - 70} fill="var(--wood)" />
      <rect x={23} y={70} width={10} height={4} fill="#3c5a8a" />
      <rect x={27} y={70} width={1} height={4} fill="var(--wood)" />

      {/* Sakura tree: blossoms fill in through the week */}
      <rect x={46} y={64} width={3} height={STREET - 64} fill="var(--wood)" />
      <rect x={43} y={66} width={3} height={1} fill="var(--wood)" />
      <rect x={49} y={65} width={3} height={1} fill="var(--wood)" />
      {SAKURA_CANOPY.flatMap((row, y) =>
        row.split('').map((ch, x) => {
          if (ch !== 'c') return null;
          const rank = cellRank(x, y);
          const key = `${x}-${y}`;
          if (rank >= bloom) {
            return rank < 0.22 ? <rect key={key} x={36 + x} y={55 + y} width={1} height={1} fill="var(--wood)" /> : null;
          }
          const fill = rank < bloom * 0.25 ? '#fff0f4' : rank < bloom * 0.65 ? '#f6b6c8' : '#e98aa6';
          return <rect key={key} x={36 + x} y={55 + y} width={1} height={1} fill={fill} />;
        }),
      )}

      {/* House B: two-storey shop */}
      <rect x={58} y={50} width={38} height={2} fill="var(--roof-dark)" />
      <rect x={60} y={48} width={34} height={2} fill="var(--roof)" />
      <rect x={64} y={46} width={26} height={2} fill="var(--roof-dark)" />
      <rect x={61} y={52} width={32} height={10} fill="var(--wall)" />
      <Window x={65} y={54} lit={done >= 3} />
      <Window x={75} y={54} lit={done >= 5} />
      <Window x={85} y={54} lit={done >= 6} />
      <rect x={57} y={62} width={40} height={2} fill="var(--roof-dark)" />
      <rect x={59} y={64} width={36} height={1} fill="var(--roof)" />
      <rect x={61} y={65} width={32} height={STREET - 65} fill="var(--wall)" />
      <Window x={64} y={68} w={13} h={6} lit={done >= 4} />
      <rect x={81} y={68} width={9} height={STREET - 68} fill="var(--wood)" />
      <rect x={80} y={68} width={11} height={4} fill="var(--torii)" />
      <rect x={85} y={68} width={1} height={4} fill="var(--wood)" />
      {done >= 4 && <Sprite rows={CAT} palette={CAT_PALETTE} x={74} y={40} />}

      {/* Yatai food stall with rising steam */}
      <rect x={101} y={69} width={1} height={STREET - 69} fill="var(--wood)" />
      <rect x={117} y={69} width={1} height={STREET - 69} fill="var(--wood)" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={99 + i * 3.5} y={66} width={3.5} height={3} fill={i % 2 === 0 ? 'var(--torii)' : '#f3ece0'} />
      ))}
      <rect x={103} y={69} width={4} height={3} fill="#3c5a8a" />
      <rect x={108} y={69} width={4} height={3} fill="#3c5a8a" />
      <rect x={99} y={75} width={21} height={STREET - 75} fill="var(--wood)" />
      <rect x={99} y={75} width={21} height={1} fill="var(--roof-dark)" />
      <g className="town-steam">
        <rect x={108} y={61} width={1} height={2} fill="var(--snow)" opacity={0.5} />
        <rect x={110} y={58} width={1} height={2} fill="var(--snow)" opacity={0.4} />
        <rect x={107} y={55} width={1} height={2} fill="var(--snow)" opacity={0.3} />
      </g>
      <Sprite rows={MINI_LANTERN} palette={done >= 2 ? LANTERN_LIT : LANTERN_UNLIT} x={98} y={70} />

      {/* Street */}
      <rect x={0} y={STREET} width={W} height={RIVER - STREET} fill="var(--ground)" />
      {Array.from({ length: 15 }, (_, i) => (
        <rect key={i} x={i * 8 + (i % 2) * 3} y={STREET + 2 + (i % 3)} width={4} height={1} fill="var(--stone)" />
      ))}

      {/* River with shimmer */}
      <rect x={0} y={RIVER} width={W} height={H - RIVER} fill="var(--water)" />
      <g className="town-shimmer">
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={(i * 17) % W} y={RIVER + 4 + ((i * 5) % 18)} width={3 + (i % 3)} height={1} fill="var(--star)" opacity={0.35} />
        ))}
      </g>
      {/* Lantern light reflected in the water */}
      {LANTERN_T.slice(0, lit).map((t, i) => (
        <rect key={i} x={Math.round(t * W) - 1} y={RIVER + 10 + (i % 2) * 3} width={2} height={1} fill="#ffb35c" opacity={0.5} />
      ))}
      <Bridge />

      {/* A little boat drifts by late in the week */}
      {done >= 6 && (
        <g>
          <rect x={6} y={101} width={16} height={2} fill="var(--wood)" />
          <rect x={8} y={103} width={12} height={1} fill="var(--wood)" />
          <rect x={18} y={95} width={1} height={6} fill="var(--wood)" />
          <Sprite rows={MINI_LANTERN} palette={LANTERN_LIT} x={17} y={93} />
        </g>
      )}

      {/* Festival lantern string across the street */}
      <polyline
        points={Array.from({ length: 25 }, (_, i) => {
          const t = i / 24;
          return `${STR_A.x + (STR_B.x - STR_A.x) * t},${stringY(t)}`;
        }).join(' ')}
        fill="none"
        stroke="var(--wood)"
        strokeWidth={0.5}
        shapeRendering="auto"
      />
      {LANTERN_T.map((t, i) => {
        const x = Math.round(STR_A.x + (STR_B.x - STR_A.x) * t) - 1;
        const y = Math.round(stringY(t));
        const on = i < lit;
        return (
          // town-ignite is added the moment a lantern turns on, so it flares up as it lights.
          <g key={i} className={on ? 'town-ignite' : undefined}>
            {on && <rect x={x - 2} y={y - 1} width={7} height={7} fill="#ffb35c" opacity={0.22} className="town-glow" />}
            <Sprite rows={MINI_LANTERN} palette={on ? LANTERN_LIT : LANTERN_UNLIT} x={x} y={y} />
          </g>
        );
      })}
    </svg>
  );
});
