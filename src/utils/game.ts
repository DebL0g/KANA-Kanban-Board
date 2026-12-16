import { ART_GALLERY, INITIAL_CARDS } from '../data/artAndThemes';
import type { ArtId, DailyProgress, PersistedState } from '../types';

const STORAGE_KEY = 'kana_quest_board_v4';

export interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
}

const RANK_TITLES = [
  'Initiate',
  'Scout',
  'Vanguard',
  'Tactician',
  'Phantom',
  'Ascendant',
  'Sovereign',
  'Mythic',
];

export function xpNeededForLevel(level: number): number {
  return 100 + (level - 1) * 50;
}

export function getLevelInfo(totalXp: number): LevelInfo {
  let level = 1;
  let remaining = Math.max(0, totalXp);

  while (remaining >= xpNeededForLevel(level)) {
    remaining -= xpNeededForLevel(level);
    level += 1;
  }

  const nextLevelXp = xpNeededForLevel(level);
  const title = RANK_TITLES[Math.min(level - 1, RANK_TITLES.length - 1)];

  return {
    level,
    title,
    currentLevelXp: remaining,
    nextLevelXp,
    progressPct: Math.min(100, Math.round((remaining / nextLevelXp) * 100)),
  };
}

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getFreshDaily(): DailyProgress {
  return {
    date: getTodayKey(),
    clearedToday: 0,
    focusSessions: 0,
    highRankCleared: 0,
    claimed: [],
  };
}

function validArt(id: unknown, fallback: ArtId): ArtId {
  return typeof id === 'string' && id in ART_GALLERY ? (id as ArtId) : fallback;
}

export function getDefaultState(): PersistedState {
  return {
    cards: INITIAL_CARDS,
    stats: {
      xp: 45,
      stardust: 25,
      completedCount: 1,
      streak: 1,
      lastCompletedDate: getTodayKey(),
      daily: { ...getFreshDaily(), clearedToday: 1 },
    },
    themeId: 'obsidian',
    companionId: 'red-sun-lute',
    headerBannerId: 'matcha-miku',
    columnBanners: {
      todo: 'titan-ribs',
      'in-progress': 'jade-serpent',
      done: 'bone-dragon',
    },
    soundEnabled: true,
  };
}

export function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const fallback = getDefaultState();
    const today = getTodayKey();
    const daily =
      parsed.stats?.daily && parsed.stats.daily.date === today
        ? { ...getFreshDaily(), ...parsed.stats.daily }
        : getFreshDaily();

    const cards = Array.isArray(parsed.cards)
      ? parsed.cards.map((c) => ({
          ...c,
          coverArt: c.coverArt && c.coverArt in ART_GALLERY ? c.coverArt : undefined,
        }))
      : fallback.cards;

    return {
      cards,
      stats: parsed.stats ? { ...fallback.stats, ...parsed.stats, daily } : fallback.stats,
      themeId: parsed.themeId ?? fallback.themeId,
      companionId: validArt(parsed.companionId, fallback.companionId),
      headerBannerId: validArt(parsed.headerBannerId, fallback.headerBannerId),
      columnBanners: {
        todo: validArt(parsed.columnBanners?.todo, fallback.columnBanners.todo),
        'in-progress': validArt(parsed.columnBanners?.['in-progress'], fallback.columnBanners['in-progress']),
        done: validArt(parsed.columnBanners?.done, fallback.columnBanners.done),
      },
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : fallback.soundEnabled,
    };
  } catch {
    return getDefaultState();
  }
}

export function saveState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
