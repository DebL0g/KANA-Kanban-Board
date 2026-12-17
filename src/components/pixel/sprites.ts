import type { Palette } from './Sprite';

// All pixel art in this folder is original and drawn as text grids.
// '.' is transparent; every other character is looked up in the palette.

export const SAKURA_BRANCH = [
  'ww........................',
  'Www.....pp................',
  '.WWww..pPPp.......pp......',
  '...WWwwwPcPp.....pPPp.....',
  '.....WWWwwwwww...pPcP.....',
  '...pp....W...WWwwwPPp.pp..',
  '..pPPp...pp.....WWwwwpPPp.',
  '..pPcP..pPPp.......WW.pcP.',
  '...pp...pPcP..........pp..',
  '.........pp...............',
];

export const SAKURA_PALETTE: Palette = {
  w: '#4a2c2a',
  W: '#6b3f35',
  p: '#f6b6c8',
  P: '#e98aa6',
  c: '#fff0f4',
};

export const LANTERN = [
  '...s...',
  '.kkkkk.',
  'rrrrrrr',
  'rhrrrdr',
  'ddddddd',
  'rhrrrdr',
  'rrrrrrr',
  '.kkkkk.',
  '...t...',
  '..t.t..',
];

export const LANTERN_LIT: Palette = {
  s: '#c9b28a',
  k: '#2b1b2e',
  r: '#e0463c',
  h: '#ffd08a',
  d: '#a52f2a',
  t: '#ffb35c',
};

export const LANTERN_UNLIT: Palette = {
  s: '#8a7d68',
  k: '#2b1b2e',
  r: '#5b2a33',
  h: '#6e3540',
  d: '#3f1d26',
  t: '#5b2a33',
};

export const MINI_LANTERN = ['.s.', 'rhr', 'rdr', '.t.'];

export const TORII = [
  'kkkkkkkkkkkkkkkkkkkk',
  '.TTTTTTTTTTTTTTTTTT.',
  '...TT....kk....TT...',
  'TTTTTTTTTTTTTTTTTTTT',
  '...TT..........TT...',
  '...TT..........TT...',
  '...TT..........TT...',
  '...TT..........TT...',
  '...TT..........TT...',
  '...TT..........TT...',
  '...TT..........TT...',
  '...TT..........TT...',
  '...TT..........TT...',
  '...TT..........TT...',
  '...TT..........TT...',
  '..kkkk........kkkk..',
];

export const CAT = [
  'k...k..',
  'kkkkk..',
  'kekek..',
  'kkokk.k',
  '.kkoo.k',
  '.kkkkkk',
];

export const CAT_PALETTE: Palette = { k: '#f1ece4', e: '#2a2420', o: '#e3a25a' };

export const MOON = ['..mmm..', '.mmmmm.', 'mmmmmMm', 'mmmmmmm', 'mMmmmmm', '.mmmmm.', '..mmm..'];

export const FIREWORK = [
  '....a....',
  '.a..b..a.',
  '..b.b.b..',
  '...bcb...',
  'abbcccbba',
  '...bcb...',
  '..b.b.b..',
  '.a..b..a.',
  '....a....',
];

export const SAKURA_CANOPY = [
  '.......cccccc.........',
  '....cccccccccccc......',
  '..cccccccccccccccc....',
  '.cccccccccccccccccccc.',
  'cccccccccccccccccccccc',
  'cccccccccccccccccccccc',
  '.cccccccccccccccccccc.',
  '..cccccccc.cccccccc...',
  '....cccc.....ccccc....',
];

/** Repeating 32x16 tile of a small town skyline for the page footer. */
export const SKYLINE_TILE = [
  '................................',
  '................................',
  '....RRRRRRRR....................',
  '...RRRRRRRRRR...................',
  '..RRRRRRRRRRRR.........RRRRRR...',
  '.RRRRRRRRRRRRRR.......RRRRRRRR..',
  '...wwwwwwwwww........RRRRRRRRRR.',
  '...wwyywwyyww..........wwwwww...',
  '...wwyywwyyww..........wyywyy...',
  '...wwwwwwwwww..........wyywyy...',
  '.RRRRRRRRRRRRRR........wwwwww...',
  '..wwwwwwwwwwww.........wwwwww...',
  '..wwyywwwwddww.........wwddww...',
  '..wwyywwwwddww.........wwddww...',
  'gggggggggggggggggggggggggggggggg',
  'ssssssssssssssssssssssssssssssss',
];

export const SKYLINE_PALETTE: Palette = {
  R: 'var(--roof-dark)',
  w: 'var(--wall)',
  y: 'var(--shoji-on)',
  d: 'var(--wood)',
  g: 'var(--stone)',
  s: 'var(--ground)',
};

/** Repeating 6x4 kawara roof tile used across the top of each column. */
export const ROOF_TILE = ['rrrrrd', 'rLLLrd', 'rLLLrd', 'dddddd'];

export const ROOF_PALETTE: Palette = {
  r: 'var(--roof)',
  L: 'var(--roof-light, rgba(255,255,255,0.14))',
  d: 'var(--roof-dark)',
};
