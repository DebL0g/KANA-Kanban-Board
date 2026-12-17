export type ColumnId = 'todo' | 'in-progress' | 'done';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskTag = 'study' | 'coding' | 'life' | 'creative' | 'self-care';

export type Repeat = 'none' | 'daily' | 'weekly';

export type ThemeId = 'yoru' | 'matcha' | 'yuuhi' | 'washi';

export type ViewFilter = 'all' | 'today' | 'overdue' | 'week';

export type SortMode = 'manual' | 'priority' | 'due';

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

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  columnId: ColumnId;
  priority: Priority;
  tag: TaskTag;
  /** Local calendar date, YYYY-MM-DD. */
  dueDate?: string;
  repeat: Repeat;
  coverArt?: ArtId;
  checklist: ChecklistItem[];
  createdAt: number;
  /** Set when the task lands in Done; cleared when it is reopened. */
  completedAt?: number;
}

export interface ArtItem {
  id: ArtId;
  name: string;
  src: string;
  thumb: string;
  focalPoint: string;
  isBanner?: boolean;
  scaleClass?: string;
}

export interface BoardTheme {
  id: ThemeId;
  name: string;
  tagline: string;
  isDark: boolean;
  defaultBanner: ArtId;
  /** CSS custom properties applied to :root. */
  vars: Record<string, string>;
  swatch: [string, string];
}

export interface BoardState {
  tasks: Task[];
  /** Timestamps of every completion, kept for the weekly stats and pixel town. */
  completions: number[];
  themeId: ThemeId;
  headerBannerId: ArtId;
  columnBanners: Record<ColumnId, ArtId>;
  soundEnabled: boolean;
}
