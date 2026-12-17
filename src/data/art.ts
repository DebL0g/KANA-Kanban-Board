import type { ArtId, ArtItem } from '../types';

const BASE = import.meta.env.BASE_URL;

function art(id: ArtId, name: string, focalPoint: string, isBanner: boolean, scaleClass?: string): ArtItem {
  return {
    id,
    name,
    src: `${BASE}art/${id}.webp`,
    thumb: `${BASE}art/thumbs/${id}.webp`,
    focalPoint,
    isBanner,
    scaleClass,
  };
}

/**
 * All illustrations belong to their original artists (collected from Pinterest and X).
 * See the "Credits & artwork disclaimer" section of the README.
 */
export const ART_LIST: ArtItem[] = [
  art('steam-station', 'Steam Station', '62% 28%', true),
  art('matcha-miku', 'Matcha Brew', '65% 28%', true),
  art('rainy-gelato', 'Rainy Afternoon', '45% 26%', true),
  art('defiance-miku', 'Defiance', '50% 34%', true),
  art('frieren-field', 'Blue Meadow', '60% 35%', true),
  art('water-spell', 'Water Spell', '52% 38%', true),
  art('crt-lockers', 'CRT Lockers', '62% 38%', true),
  art('goldfish-diver', 'Goldfish Diver', '55% 42%', true),
  art('meadow-breeze', 'Meadow Breeze', '60% 36%', true),
  art('eclipse-eye', 'Eclipse Orb', '50% 50%', true),
  art('sakura-miku', 'Sky Melody', '70% 24%', true),
  art('titan-ribs', 'Titan Ribs', '50% 34%', true),
  art('horned-ink', 'Horned Ink', '60% 38%', true),
  art('void-horizon', 'Void Horizon', '45% 42%', true),
  art('ocean-gulls', 'Sea Breeze', '56% 42%', true, 'scale-110'),
  art('mono-motion', 'Mono Drift', '62% 48%', true),
  art('lunar-cobalt', 'Lunar Cobalt', '50% 48%', true),
  art('window-reach', 'Window Reach', '50% 38%', true),
  art('bone-dragon', 'Bone Dragon', '52% 40%', true),
  art('jade-serpent', 'Jade Serpent', '45% 48%', true),
  art('indigo-koi', 'Indigo Koi', '50% 42%', true),
  art('silver-wink', 'Silver', '50% 46%', true),
  art('manga-zine', 'Mono Zine', '50% 48%', true),
  art('blush-gaze', 'Ink Gaze', '50% 45%', true),
  art('red-sun-lute', 'Crimson Sun', '50% 34%', false),
  art('oil-eye', 'Cobalt Oil', '50% 52%', false),
  art('spider-lilies', 'Higanbana', '55% 42%', false),
  art('cobalt-glitch', 'Cobalt Glitch', '48% 36%', false),
  art('camellia-wanderer', 'Camellia', '44% 34%', false),
  art('botanical-garden', 'Botanical', '56% 42%', false),
  art('cyber-rabbit', 'Cyber Rabbit', '45% 28%', false),
  art('film-branches', 'Film Grain', '48% 38%', false),
  art('ink-bloom', 'Wash Ink', '48% 36%', false),
  art('dissolve-ink', 'Dissolve', '44% 34%', false),
  art('not-a-robot', 'Not-a-Robot', '55% 24%', false),
];

export const ART_GALLERY = Object.fromEntries(ART_LIST.map((a) => [a.id, a])) as Record<ArtId, ArtItem>;

export const BANNER_ART_LIST = ART_LIST.filter((a) => a.isBanner);

export function isArtId(id: unknown): id is ArtId {
  return typeof id === 'string' && id in ART_GALLERY;
}
