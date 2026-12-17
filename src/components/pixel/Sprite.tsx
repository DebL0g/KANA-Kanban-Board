import { memo, type ReactElement } from 'react';

export type Palette = Record<string, string>;

interface SpriteProps {
  /** One string per pixel row; '.' or ' ' is transparent, other characters index the palette. */
  rows: string[];
  palette: Palette;
  x?: number;
  y?: number;
  flip?: boolean;
}

/** Renders a pixel sprite as merged horizontal runs inside a parent <svg>. */
export const Sprite = memo(function Sprite({ rows, palette, x = 0, y = 0, flip = false }: SpriteProps) {
  const width = Math.max(...rows.map((r) => r.length));
  const rects: ReactElement[] = [];
  rows.forEach((row, ry) => {
    let rx = 0;
    while (rx < row.length) {
      const ch = row[rx];
      if (ch === '.' || ch === ' ' || !palette[ch]) {
        rx += 1;
        continue;
      }
      let run = 1;
      while (row[rx + run] === ch) run += 1;
      const px = flip ? width - rx - run : rx;
      rects.push(<rect key={`${ry}-${rx}`} x={px} y={ry} width={run} height={1} fill={palette[ch]} />);
      rx += run;
    }
  });
  return <g transform={`translate(${x} ${y})`}>{rects}</g>;
});

interface PixelArtProps extends SpriteProps {
  /** CSS pixels per sprite pixel. */
  scale?: number;
  className?: string;
  title?: string;
}

/** Standalone pixel sprite as its own crisp <svg>. */
export function PixelArt({ rows, palette, scale = 3, className, title, flip }: PixelArtProps) {
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;
  return (
    <svg
      width={w * scale}
      height={h * scale}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <Sprite rows={rows} palette={palette} flip={flip} />
    </svg>
  );
}
