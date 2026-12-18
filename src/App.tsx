import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { GetAppModal } from './components/GetAppModal';
import { Header } from './components/Header';
import { KanbanColumn } from './components/KanbanColumn';
import { Skyline } from './components/pixel/PixelDecor';
import { StudioModal } from './components/StudioModal';
import { TaskCardOverlay } from './components/TaskCard';
import { TaskModal } from './components/TaskModal';
import { Toasts, type Toast } from './components/Toasts';
import { Toolbar } from './components/Toolbar';
import { TownPanel } from './components/TownPanel';
import { TRASH_DROP_ID, TrashDropZone } from './components/TrashDropZone';
import { BANNER_ART_LIST } from './data/art';
import { BOARD_THEMES, COLUMNS, PRIORITY_META } from './data/board';
import { boardReducer, COLUMN_IDS, getDefaultState, isColumnId, loadState, newId, sanitizeState, saveState } from './store';
import type { ArtId, ColumnId, Priority, SortMode, Task, TaskTag, ThemeId, ViewFilter } from './types';
import { daysUntil, startOfWeek, toDateKey } from './utils/dates';
import { sfx } from './utils/sound';
import { useInstallPrompt } from './utils/useInstallPrompt';

/** True inside the packaged desktop app (Tauri), where the "Get the app" button makes no sense. */
const IS_DESKTOP_APP = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

const SIDEBAR_KEY = 'kana_sidebar_open';
function readSidebarPref(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_KEY) !== 'false';
  } catch {
    return true;
  }
}

function blankTask(): Task {
  return {
    id: newId(),
    title: '',
    description: '',
    columnId: 'todo',
    priority: 'medium',
    tag: 'life',
    repeat: 'none',
    checklist: [],
    createdAt: Date.now(),
  };
}

function matchesView(task: Task, view: ViewFilter): boolean {
  if (view === 'all') return true;
  if (!task.dueDate || task.columnId === 'done') return false;
  const diff = daysUntil(task.dueDate);
  if (view === 'today') return diff <= 0;
  if (view === 'overdue') return diff < 0;
  return diff <= 7;
}

export default function App() {
  const [state, dispatch] = useReducer(boardReducer, undefined, loadState);
  const [editing, setEditing] = useState<{ task: Task; isNew: boolean } | null>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [getAppOpen, setGetAppOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(readSidebarPref);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [view, setView] = useState<ViewFilter>('all');
  const [tagFilter, setTagFilter] = useState<TaskTag | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [sort, setSort] = useState<SortMode>('manual');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const dragFrom = useRef<ColumnId | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const { canInstall, install } = useInstallPrompt();

  // Keep the latest state reachable from stable callbacks without re-creating them.
  const stateRef = useRef(state);
  stateRef.current = state;

  const theme = BOARD_THEMES[state.themeId];

  // Apply theme colours as CSS variables (also colours the overscroll area and the app title bar).
  useEffect(() => {
    const root = document.documentElement;
    for (const [key, value] of Object.entries(theme.vars)) root.style.setProperty(key, value);
    root.style.colorScheme = theme.isDark ? 'dark' : 'light';
    root.style.setProperty('--date-icon-filter', theme.isDark ? 'invert(0.85)' : 'none');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.vars['--bg']);
  }, [theme]);

  // Debounced save; skipped mid-drag so dragging never stutters.
  useEffect(() => {
    if (activeId) return;
    const timer = window.setTimeout(() => saveState(state), 250);
    return () => window.clearTimeout(timer);
  }, [state, activeId]);

  // ---------- Feedback ----------

  const dismissToast = useCallback((id: number) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const pushToast = useCallback(
    (toast: Omit<Toast, 'id'>, ms = 3000) => {
      const id = ++toastId.current;
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      window.setTimeout(() => dismissToast(id), ms);
    },
    [dismissToast],
  );

  const play = useCallback((name: keyof typeof sfx) => sfx[name](stateRef.current.soundEnabled), []);

  const announceTransition = useCallback(
    (task: Task, from: ColumnId, to: ColumnId) => {
      if (to === 'done' && from !== 'done') {
        play('complete');
        pushToast({
          tone: 'done',
          text: 'Task done — a lantern lights up',
          subtext: task.repeat !== 'none' ? `${task.title} · next one added to To Do` : task.title,
        });
      } else if (from !== to) {
        play('drop');
      }
    },
    [play, pushToast],
  );

  // ---------- Task actions ----------

  const openNew = useCallback(() => setEditing({ task: blankTask(), isNew: true }), []);
  const openEdit = useCallback((task: Task) => setEditing({ task, isNew: false }), []);

  const moveTask = useCallback(
    (task: Task, columnId: ColumnId) => {
      dispatch({ type: 'move', id: task.id, columnId });
      announceTransition(task, task.columnId, columnId);
    },
    [announceTransition],
  );

  const quickAdd = useCallback(
    (columnId: ColumnId, title: string, priority: Priority) => {
      const task: Task = { ...blankTask(), title, priority, columnId };
      dispatch({ type: 'add', task });
      if (columnId === 'done') announceTransition(task, 'todo', 'done');
      else play('add');
    },
    [announceTransition, play],
  );

  const toggleStep = useCallback((taskId: string, stepId: string) => dispatch({ type: 'toggle-step', taskId, stepId }), []);

  const deleteTask = useCallback(
    (id: string) => {
      const index = stateRef.current.tasks.findIndex((t) => t.id === id);
      const task = stateRef.current.tasks[index];
      if (!task) return;
      dispatch({ type: 'delete', id });
      play('delete');
      setEditing(null);
      pushToast(
        { tone: 'delete', text: 'Task deleted', subtext: task.title, action: { label: 'Undo', run: () => dispatch({ type: 'restore', task, index }) } },
        6000,
      );
    },
    [play, pushToast],
  );

  const saveTask = useCallback(
    (task: Task, isNew: boolean) => {
      const prevColumn = isNew ? 'todo' : (stateRef.current.tasks.find((t) => t.id === task.id)?.columnId ?? 'todo');
      dispatch({ type: isNew ? 'add' : 'update', task });
      setEditing(null);
      if (task.columnId === 'done' && prevColumn !== 'done') announceTransition(task, prevColumn, 'done');
      else {
        play('add');
        pushToast({ tone: 'info', text: isNew ? 'Task added' : 'Task saved', subtext: task.title });
      }
    },
    [announceTransition, play, pushToast],
  );

  // ---------- Filtering & stats ----------

  const filtersActive = Boolean(search.trim()) || view !== 'all' || tagFilter !== 'all' || priorityFilter !== 'all';
  const sortDisabled = sort !== 'manual' || filtersActive;

  const tasksByColumn = useMemo(() => {
    const q = search.trim().toLowerCase();
    const map: Record<ColumnId, Task[]> = { todo: [], 'in-progress': [], done: [] };
    for (const t of state.tasks) {
      if (tagFilter !== 'all' && t.tag !== tagFilter) continue;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) continue;
      if (!matchesView(t, view)) continue;
      if (q && !`${t.title}\n${t.description}\n${t.checklist.map((c) => c.text).join('\n')}`.toLowerCase().includes(q)) continue;
      map[t.columnId].push(t);
    }
    if (sort !== 'manual') {
      const byPriority = (a: Task, b: Task) => PRIORITY_META[b.priority].weight - PRIORITY_META[a.priority].weight;
      const byDue = (a: Task, b: Task) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999');
      for (const col of COLUMN_IDS) {
        map[col].sort((a, b) => (sort === 'priority' ? byPriority(a, b) || byDue(a, b) : byDue(a, b) || byPriority(a, b)));
      }
    }
    return map;
  }, [state.tasks, search, view, tagFilter, priorityFilter, sort]);

  const today = toDateKey(new Date());
  const stats = useMemo(() => {
    const weekStart = startOfWeek(new Date()).getTime();
    const weekCounts = [0, 0, 0, 0, 0, 0, 0];
    for (const c of state.completions) {
      if (c < weekStart) continue;
      const idx = Math.floor((c - weekStart) / 86_400_000);
      if (idx >= 0 && idx < 7) weekCounts[idx] += 1;
    }
    let dueToday = 0;
    let overdue = 0;
    let open = 0;
    for (const t of state.tasks) {
      if (t.columnId === 'done') continue;
      open += 1;
      if (t.dueDate === today) dueToday += 1;
      else if (t.dueDate && t.dueDate < today) overdue += 1;
    }
    return { weekCounts, dueToday, overdue, open };
    // `today` changes the result at midnight even if nothing else did.
  }, [state.completions, state.tasks, today]);

  const resetFilters = useCallback(() => {
    setSearch('');
    setView('all');
    setTagFilter('all');
    setPriorityFilter('all');
  }, []);

  const showView = useCallback((v: 'today' | 'overdue') => setView((cur) => (cur === v ? 'all' : v)), []);

  // ---------- Keyboard shortcuts ----------

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((open) => {
      try {
        localStorage.setItem(SIDEBAR_KEY, String(!open));
      } catch {
        // Preference just won't be remembered.
      }
      return !open;
    });
  }, []);

  const modalOpen = Boolean(editing) || studioOpen || getAppOpen;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (modalOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return;
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        openNew();
      } else if (e.key === '/') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen, openNew]);

  // ---------- Drag & drop ----------

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const activeTask = useMemo(() => state.tasks.find((t) => t.id === activeId) ?? null, [state.tasks, activeId]);

  const columnOf = useCallback((overId: string): ColumnId | null => {
    if (isColumnId(overId)) return overId;
    return stateRef.current.tasks.find((t) => t.id === overId)?.columnId ?? null;
  }, []);

  const onDragStart = useCallback(
    (e: DragStartEvent) => {
      const id = String(e.active.id);
      setActiveId(id);
      dragFrom.current = stateRef.current.tasks.find((t) => t.id === id)?.columnId ?? null;
      play('pickup');
    },
    [play],
  );

  const onDragOver = useCallback(
    (e: DragOverEvent) => {
      if (!e.over) return;
      const overId = String(e.over.id);
      if (overId === TRASH_DROP_ID) return;
      const column = columnOf(overId);
      if (column) dispatch({ type: 'drag-over', id: String(e.active.id), columnId: column });
    },
    [columnOf],
  );

  const onDragEnd = useCallback(
    (e: DragEndEvent) => {
      const id = String(e.active.id);
      const from = dragFrom.current;
      setActiveId(null);
      dragFrom.current = null;
      if (!from) return;

      const overId = e.over ? String(e.over.id) : null;
      if (overId === TRASH_DROP_ID) {
        deleteTask(id);
        return;
      }
      if (!overId) {
        dispatch({ type: 'drag-over', id, columnId: from });
        return;
      }
      if (!sortDisabled && !isColumnId(overId) && overId !== id) dispatch({ type: 'reorder', activeId: id, overId });

      const task = stateRef.current.tasks.find((t) => t.id === id);
      const landed = columnOf(overId) ?? task?.columnId ?? from;
      if (landed !== task?.columnId) dispatch({ type: 'drag-over', id, columnId: landed });
      dispatch({ type: 'drag-settle', id, from });
      if (task) announceTransition(task, from, landed);
    },
    [announceTransition, columnOf, deleteTask, sortDisabled],
  );

  const onDragCancel = useCallback(() => {
    if (activeId && dragFrom.current) dispatch({ type: 'drag-over', id: activeId, columnId: dragFrom.current });
    setActiveId(null);
    dragFrom.current = null;
  }, [activeId]);

  // ---------- Appearance & backups ----------

  const selectTheme = useCallback((themeId: ThemeId) => dispatch({ type: 'set-theme', themeId }), []);
  const cycleBanner = useCallback((dir: -1 | 1) => {
    const idx = BANNER_ART_LIST.findIndex((a) => a.id === stateRef.current.headerBannerId);
    const next = BANNER_ART_LIST[(idx + dir + BANNER_ART_LIST.length) % BANNER_ART_LIST.length];
    dispatch({ type: 'set-header-banner', artId: next.id });
  }, []);
  const toggleSound = useCallback(() => dispatch({ type: 'toggle-sound' }), []);
  const openStudio = useCallback(() => setStudioOpen(true), []);
  const openGetApp = useCallback(() => setGetAppOpen(true), []);

  const exportBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(stateRef.current, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kana-board-${toDateKey(new Date())}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    pushToast({ tone: 'info', text: 'Backup downloaded' });
  }, [pushToast]);

  const importBackup = useCallback(
    (json: string) => {
      let next = null;
      try {
        next = sanitizeState(JSON.parse(json));
      } catch {
        next = null;
      }
      if (!next) {
        pushToast({ tone: 'delete', text: 'That file isn’t a KANA backup' });
        return;
      }
      dispatch({ type: 'replace', state: next });
      setStudioOpen(false);
      pushToast({ tone: 'info', text: 'Backup restored', subtext: `${next.tasks.length} tasks` });
    },
    [pushToast],
  );

  const resetBoard = useCallback(() => {
    dispatch({ type: 'replace', state: getDefaultState() });
    setStudioOpen(false);
    pushToast({ tone: 'info', text: 'Board reset' });
  }, [pushToast]);

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink lg:h-dvh lg:overflow-hidden">
      <a href="#board" className="skip-link">
        Skip to board
      </a>

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-3 px-3 pt-3 sm:px-5 sm:pt-4 lg:min-h-0">
        <Header
          headerBannerId={state.headerBannerId}
          themeId={state.themeId}
          soundEnabled={state.soundEnabled}
          showGetApp={!IS_DESKTOP_APP}
          onGetApp={openGetApp}
          onToggleSound={toggleSound}
          onSelectTheme={selectTheme}
          onCycleBanner={cycleBanner}
          onOpenStudio={openStudio}
          onNewTask={openNew}
        />

        <Toolbar
          searchRef={searchRef}
          search={search}
          view={view}
          tag={tagFilter}
          priority={priorityFilter}
          sort={sort}
          sidebarOpen={sidebarOpen}
          onSearch={setSearch}
          onView={setView}
          onTag={setTagFilter}
          onPriority={setPriorityFilter}
          onSort={setSort}
          onReset={resetFilters}
          onToggleSidebar={toggleSidebar}
        />

        <div className="flex flex-col gap-4 lg:min-h-0 lg:flex-1 lg:flex-row">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDragEnd={onDragEnd}
            onDragCancel={onDragCancel}
          >
            <main id="board" className="grid min-w-0 flex-1 grid-cols-1 gap-x-4 gap-y-6 pt-1.5 lg:min-h-0 lg:grid-cols-3">
              {COLUMNS.map((col) => (
                <KanbanColumn
                  key={col.id}
                  column={col}
                  bannerArtId={state.columnBanners[col.id]}
                  tasks={tasksByColumn[col.id]}
                  sortDisabled={sortDisabled}
                  onQuickAdd={quickAdd}
                  onEdit={openEdit}
                  onMove={moveTask}
                  onToggleStep={toggleStep}
                />
              ))}
            </main>

            <TrashDropZone visible={Boolean(activeId)} />

            <DragOverlay dropAnimation={null}>{activeTask ? <TaskCardOverlay task={activeTask} /> : null}</DragOverlay>
          </DndContext>

          <TownPanel
            open={sidebarOpen}
            weekCounts={stats.weekCounts}
            dueToday={stats.dueToday}
            overdue={stats.overdue}
            openCount={stats.open}
            onShowView={showView}
            onExpand={toggleSidebar}
          />
        </div>

        {sortDisabled && (
          <p className="shrink-0 text-center text-[11px] text-muted">
            Reordering inside a column is paused while sorting or filtering. You can still drag between columns.
          </p>
        )}
      </div>

      <footer className="mt-3 shrink-0" title="Shortcuts: N new task · / search · Esc close">
        <Skyline scale={2} />
      </footer>

      {editing && (
        <TaskModal
          key={editing.task.id}
          task={editing.task}
          isNew={editing.isNew}
          onClose={() => setEditing(null)}
          onSave={(task) => saveTask(task, editing.isNew)}
          onDelete={deleteTask}
        />
      )}

      {getAppOpen && (
        <GetAppModal
          canInstallWeb={canInstall}
          onInstallWeb={() => {
            setGetAppOpen(false);
            void install();
          }}
          onClose={() => setGetAppOpen(false)}
        />
      )}

      {studioOpen && (
        <StudioModal
          themeId={state.themeId}
          headerBannerId={state.headerBannerId}
          columnBanners={state.columnBanners}
          onClose={() => setStudioOpen(false)}
          onSelectTheme={selectTheme}
          onSelectHeaderBanner={(artId: ArtId) => dispatch({ type: 'set-header-banner', artId })}
          onSelectColumnBanner={(columnId: ColumnId, artId: ArtId) => dispatch({ type: 'set-column-banner', columnId, artId })}
          onExport={exportBackup}
          onImport={importBackup}
          onReset={resetBoard}
        />
      )}

      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
