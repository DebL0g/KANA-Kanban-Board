// One-off asset pipeline: run with `npm run assets`.
// - Converts every JPG/PNG in public/art to an optimised WebP (max 1600px wide)
//   plus a small thumbnail in public/art/thumbs for the pickers.
// - Renders the pixel-lantern app icon to SVG + the PNG sizes a PWA needs.
import { readdir, rm, writeFile, mkdir } from 'node:fs/promises';
import { extname, join, basename } from 'node:path';
import sharp from 'sharp';

const ART_DIR = 'public/art';
const THUMB_DIR = join(ART_DIR, 'thumbs');

async function convertArt() {
  await mkdir(THUMB_DIR, { recursive: true });
  const files = (await readdir(ART_DIR)).filter((f) => /\.(jpe?g|png)$/i.test(f));
  for (const file of files) {
    const src = join(ART_DIR, file);
    const name = basename(file, extname(file));
    await sharp(src).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(join(ART_DIR, `${name}.webp`));
    await sharp(src).resize({ width: 360, withoutEnlargement: true }).webp({ quality: 68 }).toFile(join(THUMB_DIR, `${name}.webp`));
    await rm(src);
    console.log(`art: ${file} -> ${name}.webp`);
  }
}

// 16x16 pixel lantern (chochin) with drifting sakura petals.
const ICON_ROWS = [
  '................',
  '.......ss.......',
  '.....kkkkkk..p..',
  '....rrrrrrrr....',
  '...ryyrrrrrRr...',
  '...RRRRRRRRRR...',
  '...ryyrrrrrRr...',
  '...ryrrwwrrRr...',
  '...RRRRRRRRRR...',
  '...ryrrrrrrRr.p.',
  '...ryrrrrrrRr...',
  '....RRRRRRRR....',
  '.....kkkkkk.....',
  '..p....yy.......',
  '......y..y......',
  '................',
];
const ICON_PALETTE = {
  s: '#c9b28a',
  k: '#2b1b2e',
  r: '#e0463c',
  R: '#a52f2a',
  y: '#ffb35c',
  w: '#ffe2ad',
  p: '#f3a6bb',
};

function iconSvg({ pad, rounded }) {
  const grid = 16 + pad * 2;
  let rects = '';
  ICON_ROWS.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.') { x += 1; continue; }
      let run = 1;
      while (row[x + run] === ch) run += 1;
      rects += `<rect x="${x + pad}" y="${y + pad}" width="${run}" height="1" fill="${ICON_PALETTE[ch]}"/>`;
      x += run;
    }
  });
  // Pixel-rounded background: clip one cell off each corner.
  const bg = rounded
    ? `<path d="M1 0H${grid - 1}V1H${grid}V${grid - 1}H${grid - 1}V${grid}H1V${grid - 1}H0V1H1Z" fill="#1b1c36"/>`
    : `<rect width="${grid}" height="${grid}" fill="#1b1c36"/>`;
  const glow = `<rect x="${pad + 2}" y="${pad + 3}" width="12" height="9" fill="#ff8a3d" opacity="0.14"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid} ${grid}" shape-rendering="crispEdges">${bg}${glow}${rects}</svg>`;
}

async function buildIcons() {
  const favicon = iconSvg({ pad: 1, rounded: true });
  await writeFile('public/favicon.svg', favicon);
  const regular = Buffer.from(favicon);
  const maskable = Buffer.from(iconSvg({ pad: 4, rounded: false }));
  const out = [
    ['public/pwa-192x192.png', regular, 192],
    ['public/pwa-512x512.png', regular, 512],
    ['public/maskable-512x512.png', maskable, 512],
    ['public/apple-touch-icon.png', maskable, 180],
  ];
  for (const [file, svg, size] of out) {
    await sharp(svg, { density: 2400 }).resize(size, size, { kernel: 'nearest' }).png().toFile(file);
    console.log(`icon: ${file}`);
  }
}

await convertArt();
await buildIcons();
