import { arrayMove } from '@dnd-kit/sortable';
import { ART_GALLERY, isArtId } from './data/art';
import { BOARD_THEMES, getStarterTasks, PRIORITY_META, TAG_META } from './data/board';
import type { ArtId, BoardState, ChecklistItem, ColumnId, Priority, Repeat, Task, TaskTag, ThemeId } from './types';
import { addDays, isDateKey, parseDateKey, startOfDay, toDateKey } from './utils/dates';

const STORAGE_KEY = 'kana_board_v5';
const LEGACY_KEY = 'kana_quest_board_v4';
const COMPLETION_HISTORY_DAYS = 60;

export const COLUMN_IDS: ColumnId[] = ['todo', 'in-progress', 'done'];

export function isColumnId(id: unknown): id is ColumnId {
  return typeof id === 'string' && (COLUMN_IDS as string[]).includes(id);
}

export function newId(prefix = 'task'): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function getDefaultState(): BoardState {
  const tasks = getStarterTasks();
  return {
    tasks,
    completions: tasks.flatMap((t) => (t.completedAt ? [t.completedAt] : [])),
    themeId: 'yoru',
    headerBannerId: 'matcha-miku',
    columnBanners: { todo: 'titan-ribs', 'in-progress': 'jade-serpent', done: 'bone-dragon' },
    soundEnabled: true,
  };
}

// ---------- Reducer ----------

export type Action =
  | { type: 'add'; task: Task }
  | { type: 'update'; task: Task }
  | { type: 'delete'; id: string }
  | { type: 'restore'; task: Task; index: number }
  | { type: 'move'; id: string; columnId: ColumnId }
  | { type: 'drag-over'; id: string; columnId: ColumnId }
  | { type: 'drag-settle'; id: string; from: ColumnId }
  | { type: 'reorder'; activeId: string; overId: string }
  | { type: 'toggle-step'; taskId: string; stepId: string }
  | { type: 'set-theme'; themeId: ThemeId }
  | { type: 'set-header-banner'; artId: ArtId }
  | { type: 'set-column-banner'; columnId: ColumnId; artId: ArtId }
  | { type: 'toggle-sound' }
  | { type: 'replace'; state: BoardState };

function nextRepeatDue(task: Task): string {
  const step = task.repeat === 'daily' ? 1 : 7;
  const today = startOfDay(new Date());
  let due = addDays(task.dueDate ? parseDateKey(task.dueDate) : today, step);
  while (due < today) due = addDays(due, step);
  return toDateKey(due);
}

/** Marks a task done, records the completion and spawns the next copy of a repeating task. */
function complete(state: BoardState, id: string, extra: Partial<Task> = {}): BoardState {
  const now = Date.now();
  let spawned: Task | null = null;
  const tasks = state.tasks.map((t) => {
    if (t.id !== id) return t;
    if (t.repeat !== 'none') {
      spawned = {
        ...t,
        ...extra,
        id: newId(),
        columnId: 'todo',
        dueDate: nextRepeatDue(t),
        checklist: t.checklist.map((c) => ({ ...c, done: false })),
        createdAt: now,
        completedAt: undefined,
      };
    }
    // The finished copy stops repeating so reopening it can't spawn duplicates.
    return { ...t, ...extra, columnId: 'done' as const, completedAt: now, repeat: 'none' as Repeat };
  });
  const cutoff = now - COMPLETION_HISTORY_DAYS * 86_400_000;
  return {
    ...state,
    tasks: spawned ? [...tasks, spawned] : tasks,
    completions: [...state.completions.filter((c) => c > cutoff), now],
  };
}

function reopen(state: BoardState, id: string, columnId: ColumnId): BoardState {
  const task = state.tasks.find((t) => t.id === id);
  const stamp = task?.completedAt;
  const idx = stamp ? state.completions.lastIndexOf(stamp) : -1;
  return {
    ...state,
    tasks: state.tasks.map((t) => (t.id === id ? { ...t, columnId, completedAt: undefined } : t)),
    completions: idx === -1 ? state.completions : state.completions.filter((_, i) => i !== idx),
  };
}

function moveTo(state: BoardState, id: string, columnId: ColumnId, from?: ColumnId): BoardState {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return state;
  const wasDone = (from ?? task.columnId) === 'done';
  if (columnId === 'done' && !wasDone) return complete(state, id);
  if (columnId !== 'done' && wasDone) return reopen(state, id, columnId);
  if (task.columnId === columnId) return state;
  return { ...state, tasks: state.tasks.map((t) => (t.id === id ? { ...t, columnId } : t)) };
}

export function boardReducer(state: BoardState, action: Action): BoardState {
  switch (action.type) {
    case 'add': {
      const withTask = { ...state, tasks: [...state.tasks, { ...action.task, columnId: 'todo' as ColumnId }] };
      return moveTo(withTask, action.task.id, action.task.columnId, 'todo');
    }
    case 'update': {
      const prev = state.tasks.find((t) => t.id === action.task.id);
      if (!prev) return state;
      const updated = { ...state, tasks: state.tasks.map((t) => (t.id === prev.id ? { ...action.task, columnId: prev.columnId } : t)) };
      return moveTo(updated, prev.id, action.task.columnId);
    }
    case 'delete':
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) };
    case 'restore': {
      if (state.tasks.some((t) => t.id === action.task.id)) return state;
      const tasks = [...state.tasks];
      tasks.splice(Math.min(action.index, tasks.length), 0, action.task);
      return { ...state, tasks };
    }
    case 'move':
      return moveTo(state, action.id, action.columnId);
    case 'drag-over':
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.id && t.columnId !== action.columnId ? { ...t, columnId: action.columnId } : t)),
      };
    case 'drag-settle': {
      const task = state.tasks.find((t) => t.id === action.id);
      if (!task) return state;
      const landed = task.columnId;
      if (landed === action.from) return state;
      // Put the column back first so moveTo sees the real transition.
      const reset = { ...state, tasks: state.tasks.map((t) => (t.id === task.id ? { ...t, columnId: action.from } : t)) };
      const moved = moveTo(reset, task.id, landed, action.from);
      return moved === reset ? state : moved;
    }
    case 'reorder': {
      const oldIndex = state.tasks.findIndex((t) => t.id === action.activeId);
      const newIndex = state.tasks.findIndex((t) => t.id === action.overId);
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return state;
      return { ...state, tasks: arrayMove(state.tasks, oldIndex, newIndex) };
    }
    case 'toggle-step':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.taskId
            ? { ...t, checklist: t.checklist.map((c) => (c.id === action.stepId ? { ...c, done: !c.done } : c)) }
            : t,
        ),
      };
    case 'set-theme':
      return { ...state, themeId: action.themeId, headerBannerId: BOARD_THEMES[action.themeId].defaultBanner };
    case 'set-header-banner':
      return { ...state, headerBannerId: action.artId };
    case 'set-column-banner':
      return { ...state, columnBanners: { ...state.columnBanners, [action.columnId]: action.artId } };
    case 'toggle-sound':
      return { ...state, soundEnabled: !state.soundEnabled };
    case 'replace':
      return action.state;
    default:
      return state;
  }
}

// ---------- Validation & persistence ----------

const LEGACY_PRIORITY: Record<string, Priority> = { easy: 'low', normal: 'medium', epic: 'high', boss: 'urgent' };
const LEGACY_THEME: Record<string, ThemeId> = { obsidian: 'yoru', jade: 'matcha', crimson: 'yuuhi', sumi: 'washi' };

type Loose = Record<string, unknown>;

function isObject(v: unknown): v is Loose {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function sanitizeChecklist(raw: unknown): ChecklistItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isObject)
    .filter((c) => typeof c.text === 'string')
    .map((c) => ({ id: typeof c.id === 'string' ? c.id : newId('step'), text: c.text as string, done: Boolean(c.done) }));
}

export function sanitizeTask(raw: unknown): Task | null {
  if (!isObject(raw) || typeof raw.title !== 'string' || !raw.title.trim()) return null;
  const priority: Priority =
    typeof raw.priority === 'string' && raw.priority in PRIORITY_META
      ? (raw.priority as Priority)
      : (LEGACY_PRIORITY[String(raw.difficulty)] ?? 'medium');
  const columnId = isColumnId(raw.columnId) ? raw.columnId : 'todo';
  const createdAt = typeof raw.createdAt === 'number' ? raw.createdAt : Date.now();
  return {
    id: typeof raw.id === 'string' ? raw.id : newId(),
    title: raw.title.trim(),
    description: typeof raw.description === 'string' ? raw.description : '',
    columnId,
    priority,
    tag: typeof raw.tag === 'string' && raw.tag in TAG_META ? (raw.tag as TaskTag) : 'life',
    dueDate: isDateKey(raw.dueDate) ? raw.dueDate : undefined,
    repeat: raw.repeat === 'daily' || raw.repeat === 'weekly' ? raw.repeat : 'none',
    coverArt: isArtId(raw.coverArt) ? raw.coverArt : undefined,
    checklist: sanitizeChecklist(raw.checklist),
    createdAt,
    completedAt: columnId === 'done' && typeof raw.completedAt === 'number' ? raw.completedAt : undefined,
  };
}

/** Accepts current saves, legacy (v4 quest board) saves and imported backups. Returns null if unusable. */
export function sanitizeState(raw: unknown): BoardState | null {
  if (!isObject(raw)) return null;
  const rawTasks = Array.isArray(raw.tasks) ? raw.tasks : Array.isArray(raw.cards) ? raw.cards : null;
  if (!rawTasks) return null;

  const fallback = getDefaultState();
  const seen = new Set<string>();
  const tasks = rawTasks
    .map(sanitizeTask)
    .filter((t): t is Task => t !== null)
    .map((t) => {
      const task = seen.has(t.id) ? { ...t, id: newId() } : t;
      seen.add(task.id);
      return task;
    });

  const themeId: ThemeId =
    typeof raw.themeId === 'string' && raw.themeId in BOARD_THEMES
      ? (raw.themeId as ThemeId)
      : (LEGACY_THEME[String(raw.themeId)] ?? fallback.themeId);

  const banners = isObject(raw.columnBanners) ? raw.columnBanners : {};
  const art = (v: unknown, fb: ArtId): ArtId => (isArtId(v) ? v : fb);

  return {
    tasks,
    completions: Array.isArray(raw.completions) ? raw.completions.filter((c): c is number => typeof c === 'number') : [],
    themeId,
    headerBannerId: art(raw.headerBannerId, BOARD_THEMES[themeId].defaultBanner),
    columnBanners: {
      todo: art(banners.todo, fallback.columnBanners.todo),
      'in-progress': art(banners['in-progress'], fallback.columnBanners['in-progress']),
      done: art(banners.done, fallback.columnBanners.done),
    },
    soundEnabled: typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : true,
  };
}

export function loadState(): BoardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (!raw) return getDefaultState();
    return sanitizeState(JSON.parse(raw)) ?? getDefaultState();
  } catch {
    return getDefaultState();
  }
}

export function saveState(state: BoardState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked (private window): the board still works for this session.
  }
}

export const ALL_ART_IDS = Object.keys(ART_GALLERY) as ArtId[];
