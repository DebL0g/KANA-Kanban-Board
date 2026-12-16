export type ColumnId = 'todo' | 'in-progress' | 'done';

export type Difficulty = 'easy' | 'normal' | 'epic' | 'boss';

export type QuestTag = 'study' | 'coding' | 'life' | 'creative' | 'self-care';

export type ArtId =
  | 'steam-station'
  | 'matcha-miku'
  | 'rainy-gelato'
  | 'defiance-miku'
  | 'frieren-field'
  | 'water-spell'
  | 'crt-lockers'
  | 'goldfish-diver'
  | 'meadow-breeze'
  | 'eclipse-eye'
  | 'sakura-miku'
  | 'titan-ribs'
  | 'horned-ink'
  | 'void-horizon'
  | 'ocean-gulls'
  | 'mono-motion'
  | 'red-sun-lute'
  | 'oil-eye'
  | 'lunar-cobalt'
  | 'window-reach'
  | 'bone-dragon'
  | 'jade-serpent'
  | 'indigo-koi'
  | 'silver-wink'
  | 'manga-zine'
  | 'blush-gaze'
  | 'spider-lilies'
  | 'cobalt-glitch'
  | 'camellia-wanderer'
  | 'botanical-garden'
  | 'cyber-rabbit'
  | 'film-branches'
  | 'ink-bloom'
  | 'dissolve-ink'
  | 'not-a-robot';

export type ThemeId = 'obsidian' | 'crimson' | 'jade' | 'sumi';

export type BountyId = 'clear-two' | 'focus-one' | 'clear-high';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface QuestCard {
  id: string;
  title: string;
  description: string;
  columnId: ColumnId;
  difficulty: Difficulty;
  tag: QuestTag;
  coverArt?: ArtId;
  checklist: ChecklistItem[];
  rewarded: boolean;
  createdAt: number;
}

export interface ArtItem {
  id: ArtId;
  name: string;
  subtitle: string;
  src: string;
  focalPoint: string;
  isBanner?: boolean;
  scaleClass?: string;
  accent: string;
  greetings: string[];
  celebrations: string[];
}

export interface BoardTheme {
  id: ThemeId;
  name: string;
  tagline: string;
  isDark: boolean;
  defaultBanner: ArtId;
  pageBg: string;
  surface: string;
  surfaceElevated: string;
  cardBg: string;
  border: string;
  borderHover: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentSolid: string;
  accentBar: string;
  accentSoft: string;
  accentText: string;
  swatch: string;
}

export interface DailyProgress {
  date: string;
  clearedToday: number;
  focusSessions: number;
  highRankCleared: number;
  claimed: BountyId[];
}

export interface PlayerStats {
  xp: number;
  stardust: number;
  completedCount: number;
  streak: number;
  lastCompletedDate: string | null;
  daily: DailyProgress;
}

export interface PersistedState {
  cards: QuestCard[];
  stats: PlayerStats;
  themeId: ThemeId;
  companionId: ArtId;
  headerBannerId: ArtId;
  columnBanners: Record<ColumnId, ArtId>;
  soundEnabled: boolean;
}

export interface FloatingToast {
  id: string;
  text: string;
  subtext?: string;
  tone: 'xp' | 'level' | 'info' | 'delete';
}
