import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { ArrowUpDown, Filter, Search, Trophy, X } from 'lucide-react';
import { CompanionModal } from './components/CompanionModal';
import { FocusAndBountiesBar } from './components/FocusAndBountiesBar';
import { KanbanColumn } from './components/KanbanColumn';
import { PlayerHud } from './components/PlayerHud';
import { QuestCardItem } from './components/QuestCardItem';
import { QuestModal } from './components/QuestModal';
import { SparkleBurst, type BurstEvent } from './components/SparkleBurst';
import { TRASH_DROP_ID, TrashDropZone } from './components/TrashDropZone';
import {
  ART_GALLERY,
  BANNER_ART_LIST,
  BOARD_THEMES,
  COLUMNS,
  DAILY_BOUNTIES,
  DIFFICULTY_META,
  TAG_META,
} from './data/artAndThemes';
import type {
  ArtId,
  BountyId,
  ColumnId,
  Difficulty,
  FloatingToast,
  PersistedState,
  QuestCard,
  QuestTag,
  ThemeId,
} from './types';
import {
  getDefaultState,
  getFreshDaily,
  getLevelInfo,
  getTodayKey,
  getYesterdayKey,
  loadState,
  saveState,
} from './utils/game';
import { sfx } from './utils/sound';

const COLUMN_IDS: ColumnId[] = ['todo', 'in-progress', 'done'];

function isColumnId(id: string): id is ColumnId {
  return COLUMN_IDS.includes(id as ColumnId);
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [editingCard, setEditingCard] = useState<QuestCard | null>(null);
  const [isCreatingModal, setIsCreatingModal] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTag, setFilterTag] = useState<QuestTag | 'all'>('all');
  const [filterDiff, setFilterDiff] = useState<Difficulty | 'all'>('all');
  const [sortMode, setSortMode] = useState<'manual' | 'rank' | 'newest'>('manual');
  const [speech, setSpeech] = useState(() => ART_GALLERY[loadState().companionId].greetings[0]);
  const [bursts, setBursts] = useState<BurstEvent[]>([]);
  const [toasts, setToasts] = useState<FloatingToast[]>([]);
  const [levelUpBanner, setLevelUpBanner] = useState<{ level: number; title: string } | null>(null);

  const burstCounter = useRef(1);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const soundEnabledRef = useRef(state.soundEnabled);
  soundEnabledRef.current = state.soundEnabled;

  const theme = BOARD_THEMES[state.themeId];

  // Sync html & body background with active theme to eliminate white overscroll flash
  useEffect(() => {
    document.documentElement.style.backgroundColor = theme.pageBg;
    document.body.style.backgroundColor = theme.pageBg;
  }, [theme.pageBg]);

  // Debounced persistence — never blocks frames during drag
  useEffect(() => {
    if (activeCardId) return;
    const timer = window.setTimeout(() => saveState(state), 220);
    return () => window.clearTimeout(timer);
  }, [state, activeCardId]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
  );

  const activeCard = useMemo(
    () => state.cards.find((c) => c.id === activeCardId) ?? null,
    [state.cards, activeCardId],
  );

  const cardsByColumn = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const map: Record<ColumnId, QuestCard[]> = { todo: [], 'in-progress': [], done: [] };
    const rankOrder: Record<Difficulty, number> = { boss: 4, epic: 3, normal: 2, easy: 1 };

    for (const card of state.cards) {
      if (filterTag !== 'all' && card.tag !== filterTag) continue;
      if (filterDiff !== 'all' && card.difficulty !== filterDiff) continue;
      if (q && !card.title.toLowerCase().includes(q) && !card.description.toLowerCase().includes(q)) continue;
      map[card.columnId].push(card);
    }

    if (sortMode !== 'manual') {
      for (const col of COLUMN_IDS) {
        map[col].sort((a, b) =>
          sortMode === 'rank'
            ? rankOrder[b.difficulty] - rankOrder[a.difficulty]
            : b.createdAt - a.createdAt,
        );
      }
    }

    return map;
  }, [state.cards, searchQuery, filterTag, filterDiff, sortMode]);

  const completionPct = useMemo(() => {
    if (state.cards.length === 0) return 0;
    const doneCount = state.cards.filter((c) => c.columnId === 'done').length;
    return Math.round((doneCount / state.cards.length) * 100);
  }, [state.cards]);

  const pushToast = useCallback((text: string, tone: FloatingToast['tone'], subtext?: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, subtext, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2550);
  }, []);

  const triggerBurst = useCallback((x: number, y: number, big = false) => {
    const id = ++burstCounter.current;
    setBursts((prev) => [...prev, { id, x, y, big }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 750);
  }, []);

  const grantXp = useCallback(
    (
      xpGain: number,
      shardGain: number,
      toastSubtext: string,
      x: number,
      y: number,
      updateDaily?: (daily: PersistedState['stats']['daily']) => PersistedState['stats']['daily'],
      countCompletion = false,
    ) => {
      const today = getTodayKey();
      const yesterday = getYesterdayKey();

      setState((prev) => {
        const prevLevel = getLevelInfo(prev.stats.xp).level;
        const nextXp = prev.stats.xp + xpGain;
        const nextLevelInfo = getLevelInfo(nextXp);
        const comp = ART_GALLERY[prev.companionId];
        setSpeech(comp.celebrations[Math.floor(Math.random() * comp.celebrations.length)]);

        let nextStreak = prev.stats.streak;
        if (countCompletion && prev.stats.lastCompletedDate !== today) {
          nextStreak = prev.stats.lastCompletedDate === yesterday ? prev.stats.streak + 1 : 1;
        }

        const baseDaily = prev.stats.daily.date === today ? prev.stats.daily : getFreshDaily();
        const nextDaily = updateDaily ? updateDaily(baseDaily) : baseDaily;

        const leveledUp = nextLevelInfo.level > prevLevel;
        triggerBurst(x, y, leveledUp);

        if (leveledUp) {
          sfx.levelUp(prev.soundEnabled);
          setLevelUpBanner({ level: nextLevelInfo.level, title: nextLevelInfo.title });
          pushToast(`LEVEL UP · LVL ${nextLevelInfo.level}`, 'level', nextLevelInfo.title);
          window.setTimeout(() => setLevelUpBanner(null), 3200);
        } else {
          sfx.complete(prev.soundEnabled);
          pushToast(`+${xpGain} XP · +${shardGain} Shards`, 'xp', toastSubtext);
        }

        return {
          ...prev,
          stats: {
            xp: nextXp,
            stardust: prev.stats.stardust + shardGain,
            completedCount: prev.stats.completedCount + (countCompletion ? 1 : 0),
            streak: nextStreak,
            lastCompletedDate: countCompletion ? today : prev.stats.lastCompletedDate,
            daily: nextDaily,
          },
        };
      });
    },
    [pushToast, triggerBurst],
  );

  const awardQuestCompletion = useCallback(
    (card: QuestCard, x: number, y: number) => {
      const diff = DIFFICULTY_META[card.difficulty];
      const isHighRank = card.difficulty === 'epic' || card.difficulty === 'boss';
      grantXp(
        diff.xp,
        diff.stardust,
        card.title,
        x,
        y,
        (d) => ({
          ...d,
          clearedToday: d.clearedToday + 1,
          highRankCleared: d.highRankCleared + (isHighRank ? 1 : 0),
        }),
        true,
      );
    },
    [grantXp],
  );

  const handleFocusComplete = useCallback(() => {
    grantXp(
      40,
      20,
      'Focus Session Complete',
      window.innerWidth / 2,
      180,
      (d) => ({ ...d, focusSessions: d.focusSessions + 1 }),
      false,
    );
  }, [grantXp]);

  const handleClaimBounty = useCallback(
    (bountyId: BountyId, clientX: number, clientY: number) => {
      const bounty = DAILY_BOUNTIES.find((b) => b.id === bountyId);
      if (!bounty) return;
      grantXp(
        bounty.xp,
        bounty.shards,
        `Bounty: ${bounty.label}`,
        clientX,
        clientY,
        (d) => (d.claimed.includes(bountyId) ? d : { ...d, claimed: [...d.claimed, bountyId] }),
        false,
      );
    },
    [grantXp],
  );

  const handleOpenNewModal = useCallback(() => {
    setIsCreatingModal(true);
    setEditingCard({
      id: `quest-${Date.now()}`,
      title: '',
      description: '',
      columnId: 'todo',
      difficulty: 'normal',
      tag: 'coding',
      coverArt: undefined,
      checklist: [],
      rewarded: false,
      createdAt: Date.now(),
    });
  }, []);

  // Keyboard shortcuts: N = New Quest, / = Search, Esc = Close modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if (e.key === 'Escape') {
        setEditingCard(null);
        setIsCreatingModal(false);
        setGalleryOpen(false);
        return;
      }

      if (inInput) return;

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        handleOpenNewModal();
      } else if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleOpenNewModal]);

  const handleAddQuick = useCallback(
    (columnId: ColumnId, title: string, difficulty: Difficulty) => {
      const newCard: QuestCard = {
        id: `quest-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title,
        description: '',
        columnId,
        difficulty,
        tag: 'life',
        checklist: [],
        rewarded: columnId === 'done',
        createdAt: Date.now(),
      };

      setState((prev) => ({ ...prev, cards: [...prev.cards, newCard] }));
      sfx.add(soundEnabledRef.current);

      if (columnId === 'done') {
        awardQuestCompletion(newCard, window.innerWidth / 2, window.innerHeight / 3);
      } else {
        setSpeech(`Added "${title}" to the queue.`);
        pushToast('Quest added', 'info', title);
      }
    },
    [awardQuestCompletion, pushToast],
  );

  const handleEditCard = useCallback((card: QuestCard) => {
    setIsCreatingModal(false);
    setEditingCard(card);
  }, []);

  const handleSaveCard = useCallback(
    (updated: QuestCard) => {
      const shouldAward = updated.columnId === 'done' && !updated.rewarded;
      const finalCard: QuestCard = shouldAward ? { ...updated, rewarded: true } : updated;

      setState((prev) => {
        const exists = prev.cards.some((c) => c.id === finalCard.id);
        return {
          ...prev,
          cards: exists
            ? prev.cards.map((c) => (c.id === finalCard.id ? finalCard : c))
            : [...prev.cards, finalCard],
        };
      });

      if (shouldAward) {
        awardQuestCompletion(finalCard, window.innerWidth / 2, window.innerHeight / 3);
      } else {
        sfx.add(soundEnabledRef.current);
        pushToast(isCreatingModal ? 'Quest created' : 'Quest updated', 'info', finalCard.title);
      }

      setEditingCard(null);
      setIsCreatingModal(false);
    },
    [awardQuestCompletion, isCreatingModal, pushToast],
  );

  const handleDeleteCard = useCallback(
    (cardId: string) => {
      setState((prev) => {
        const target = prev.cards.find((c) => c.id === cardId);
        if (target) {
          pushToast('Quest deleted', 'delete', target.title);
          setSpeech(`Removed "${target.title}".`);
        }
        return {
          ...prev,
          cards: prev.cards.filter((c) => c.id !== cardId),
        };
      });
      sfx.delete(soundEnabledRef.current);
      setEditingCard(null);
      setIsCreatingModal(false);
    },
    [pushToast],
  );

  const handleQuickComplete = useCallback(
    (card: QuestCard, clientX: number, clientY: number) => {
      const movingToDone = card.columnId !== 'done';
      const nextCol: ColumnId = movingToDone ? 'done' : 'todo';
      const shouldAward = movingToDone && !card.rewarded;

      setState((prev) => ({
        ...prev,
        cards: prev.cards.map((c) =>
          c.id === card.id ? { ...c, columnId: nextCol, rewarded: c.rewarded || shouldAward } : c,
        ),
      }));

      if (shouldAward) {
        awardQuestCompletion(card, clientX, clientY);
      } else if (movingToDone) {
        sfx.drop(soundEnabledRef.current);
        triggerBurst(clientX, clientY, false);
      } else {
        sfx.pickup(soundEnabledRef.current);
        setSpeech(`Moved "${card.title}" back to Quest Log.`);
      }
    },
    [awardQuestCompletion, triggerBurst],
  );

  const handleMoveColumn = useCallback(
    (card: QuestCard, targetColumn: ColumnId, clientX: number, clientY: number) => {
      const shouldAward = targetColumn === 'done' && !card.rewarded;

      setState((prev) => ({
        ...prev,
        cards: prev.cards.map((c) =>
          c.id === card.id ? { ...c, columnId: targetColumn, rewarded: c.rewarded || shouldAward } : c,
        ),
      }));

      if (shouldAward) {
        awardQuestCompletion(card, clientX, clientY);
      } else {
        sfx.drop(soundEnabledRef.current);
      }
    },
    [awardQuestCompletion],
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveCardId(String(event.active.id));
    sfx.pickup(soundEnabledRef.current);
  }, []);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (overId === TRASH_DROP_ID || activeId === overId) return;

    setState((prev) => {
      const activeIdx = prev.cards.findIndex((c) => c.id === activeId);
      if (activeIdx === -1) return prev;
      const dragged = prev.cards[activeIdx];

      const overColumn: ColumnId | null = isColumnId(overId)
        ? overId
        : (prev.cards.find((c) => c.id === overId)?.columnId ?? null);

      if (!overColumn || dragged.columnId === overColumn) return prev;

      const updatedCards = [...prev.cards];
      updatedCards[activeIdx] = { ...dragged, columnId: overColumn };
      return { ...prev, cards: updatedCards };
    });
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      const activeId = String(active.id);
      setActiveCardId(null);

      if (!over) return;
      const overId = String(over.id);

      if (overId === TRASH_DROP_ID) {
        handleDeleteCard(activeId);
        return;
      }

      const draggedCard = state.cards.find((c) => c.id === activeId);
      if (!draggedCard) return;

      if (!isColumnId(overId) && activeId !== overId) {
        setState((prev) => {
          const oldIndex = prev.cards.findIndex((c) => c.id === activeId);
          const newIndex = prev.cards.findIndex((c) => c.id === overId);
          if (oldIndex === -1 || newIndex === -1) return prev;
          return { ...prev, cards: arrayMove(prev.cards, oldIndex, newIndex) };
        });
      }

      const landedColumn: ColumnId = isColumnId(overId)
        ? overId
        : (state.cards.find((c) => c.id === overId)?.columnId ?? draggedCard.columnId);

      if (landedColumn === 'done' && !draggedCard.rewarded) {
        setState((prev) => ({
          ...prev,
          cards: prev.cards.map((c) => (c.id === activeId ? { ...c, columnId: 'done', rewarded: true } : c)),
        }));
        const rect = active.rect.current.translated;
        const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
        const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 3;
        awardQuestCompletion(draggedCard, cx, cy);
      } else {
        sfx.drop(soundEnabledRef.current);
      }
    },
    [awardQuestCompletion, handleDeleteCard, state.cards],
  );

  const handleSelectTheme = useCallback((themeId: ThemeId) => {
    setState((prev) => ({
      ...prev,
      themeId,
      headerBannerId: BOARD_THEMES[themeId].defaultBanner,
    }));
    sfx.add(soundEnabledRef.current);
    setSpeech(`Theme switched to ${BOARD_THEMES[themeId].name}.`);
  }, []);

  const handleCycleBanner = useCallback((dir: -1 | 1) => {
    setState((prev) => {
      const idx = BANNER_ART_LIST.findIndex((a) => a.id === prev.headerBannerId);
      const nextIdx = idx === -1 ? 0 : (idx + dir + BANNER_ART_LIST.length) % BANNER_ART_LIST.length;
      const nextArt = BANNER_ART_LIST[nextIdx];
      setSpeech(`Header banner: ${nextArt.name}.`);
      return { ...prev, headerBannerId: nextArt.id };
    });
  }, []);

  const handleSelectCompanion = useCallback((companionId: ArtId) => {
    setState((prev) => ({ ...prev, companionId }));
    setSpeech(ART_GALLERY[companionId].greetings[0]);
  }, []);

  const handleSelectHeaderBanner = useCallback((headerBannerId: ArtId) => {
    setState((prev) => ({ ...prev, headerBannerId }));
    setSpeech(`Header banner set to ${ART_GALLERY[headerBannerId].name}.`);
  }, []);

  const handleSelectColumnBanner = useCallback((columnId: ColumnId, artId: ArtId) => {
    setState((prev) => ({
      ...prev,
      columnBanners: { ...prev.columnBanners, [columnId]: artId },
    }));
  }, []);

  const handleToggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const handleOpenGallery = useCallback(() => setGalleryOpen(true), []);

  const handleExportBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kana-quest-board-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Backup exported', 'info');
  }, [pushToast, state]);

  const handleImportBackup = useCallback(
    (jsonText: string) => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<PersistedState>;
        if (!Array.isArray(parsed.cards)) {
          pushToast('Invalid backup file', 'delete');
          return;
        }
        const fallback = getDefaultState();
        setState({
          cards: parsed.cards,
          stats: parsed.stats ? { ...fallback.stats, ...parsed.stats } : fallback.stats,
          themeId: parsed.themeId ?? fallback.themeId,
          companionId: parsed.companionId && parsed.companionId in ART_GALLERY ? parsed.companionId : fallback.companionId,
          headerBannerId:
            parsed.headerBannerId && parsed.headerBannerId in ART_GALLERY ? parsed.headerBannerId : fallback.headerBannerId,
          columnBanners: parsed.columnBanners ?? fallback.columnBanners,
          soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : fallback.soundEnabled,
        });
        setGalleryOpen(false);
        pushToast('Backup imported', 'xp');
      } catch {
        pushToast('Could not read JSON file', 'delete');
      }
    },
    [pushToast],
  );

  const handleResetDemo = useCallback(() => {
    const fresh = getDefaultState();
    setState(fresh);
    setSpeech(ART_GALLERY[fresh.companionId].greetings[0]);
    setGalleryOpen(false);
    pushToast('Board reset', 'info');
  }, [pushToast]);

  const hasFilters = Boolean(searchQuery.trim() || filterTag !== 'all' || filterDiff !== 'all');

  return (
    <div
      className="min-h-screen w-full"
      style={{ backgroundColor: theme.pageBg, color: theme.textPrimary }}
    >
      <SparkleBurst bursts={bursts} />

      {/* Level Up Banner */}
      {levelUpBanner && (
        <div className="pointer-events-none fixed inset-x-0 top-5 z-50 flex justify-center px-4">
          <div
            className="flex items-center gap-3 rounded-xl border px-5 py-3 shadow-2xl"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderHover,
            }}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400 text-slate-950">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <p className="font-mono-num text-[10px] font-bold uppercase tracking-widest text-amber-400">
                Rank Up
              </p>
              <p className="font-display text-base font-bold">
                LVL {levelUpBanner.level} · {levelUpBanner.title}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Lightweight Toasts */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="animate-toast-slide rounded-xl border px-4 py-2.5 shadow-lg"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor:
                toast.tone === 'level'
                  ? 'rgba(251,191,36,0.5)'
                  : toast.tone === 'delete'
                    ? 'rgba(244,63,94,0.45)'
                    : theme.borderHover,
            }}
          >
            <p className="font-display text-xs font-bold">{toast.text}</p>
            {toast.subtext && (
              <p className="text-[11px]" style={{ color: theme.textMuted }}>
                {toast.subtext}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Main Layout */}
      <div className="mx-auto flex max-w-7xl flex-col gap-3.5 px-4 py-5 sm:px-6 lg:px-8">
        <PlayerHud
          stats={state.stats}
          theme={theme}
          companionId={state.companionId}
          headerBannerId={state.headerBannerId}
          speech={speech}
          soundEnabled={state.soundEnabled}
          onToggleSound={handleToggleSound}
          onSelectTheme={handleSelectTheme}
          onCycleBanner={handleCycleBanner}
          onOpenGallery={handleOpenGallery}
          onQuickAdd={handleOpenNewModal}
        />

        <FocusAndBountiesBar
          theme={theme}
          daily={state.stats.daily}
          onFocusComplete={handleFocusComplete}
          onClaimBounty={handleClaimBounty}
        />

        {/* Compact Search & Filter Bar */}
        <div
          className="flex flex-col gap-2.5 rounded-xl border px-3.5 py-2.5 md:flex-row md:items-center md:justify-between"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <div className="relative flex-1 md:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
              style={{ color: theme.textMuted }}
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search quests (press /)..."
              className="w-full rounded-lg border py-1.5 pl-8 pr-7 text-xs font-medium outline-none"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
                color: theme.textPrimary,
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-0.5 inline-flex items-center gap-1 text-[11px] font-semibold" style={{ color: theme.textMuted }}>
              <Filter className="h-3 w-3" />
              Filter:
            </span>

            {(Object.keys(TAG_META) as QuestTag[]).map((t) => {
              const meta = TAG_META[t];
              const active = filterTag === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterTag(active ? 'all' : t)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    active ? (theme.isDark ? meta.pillDark : meta.pillLight) : ''
                  }`}
                  style={
                    active
                      ? undefined
                      : { backgroundColor: theme.surfaceElevated, borderColor: theme.border, color: theme.textSecondary }
                  }
                >
                  {meta.label}
                </button>
              );
            })}

            <span className="mx-1 hidden h-3.5 w-px sm:inline-block" style={{ backgroundColor: theme.border }} />

            {(['easy', 'normal', 'epic', 'boss'] as Difficulty[]).map((d) => {
              const meta = DIFFICULTY_META[d];
              const active = filterDiff === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setFilterDiff(active ? 'all' : d)}
                  className={`rounded-md border px-2 py-1 font-mono-num text-[11px] font-bold transition-colors ${
                    active ? (theme.isDark ? meta.pillDark : meta.pillLight) : ''
                  }`}
                  style={
                    active
                      ? undefined
                      : { backgroundColor: theme.surfaceElevated, borderColor: theme.border, color: theme.textMuted }
                  }
                >
                  {meta.rank}
                </button>
              );
            })}

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterTag('all');
                  setFilterDiff('all');
                }}
                className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 px-2 py-1 text-[11px] font-semibold text-rose-400 hover:bg-rose-500/25"
              >
                <X className="h-3 w-3" />
                Reset
              </button>
            )}

            <span className="mx-1 hidden h-3.5 w-px sm:inline-block" style={{ backgroundColor: theme.border }} />

            <button
              type="button"
              onClick={() =>
                setSortMode((m) => (m === 'manual' ? 'rank' : m === 'rank' ? 'newest' : 'manual'))
              }
              title="Cycle card sort order"
              className="inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono-num text-[11px] font-semibold transition-colors"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: sortMode !== 'manual' ? theme.borderHover : theme.border,
                color: theme.textSecondary,
              }}
            >
              <ArrowUpDown className="h-3 w-3" />
              {sortMode === 'manual' ? 'Manual' : sortMode === 'rank' ? 'Rank S→C' : 'Newest'}
            </button>

            <span
              className="inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono-num text-[11px] font-bold"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
                color: theme.textSecondary,
              }}
              title="Board completion progress"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {completionPct}%
            </span>
          </div>
        </div>

        {/* Kanban Columns */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <main className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {COLUMNS.map((col) => (
              <KanbanColumn
                key={col.id}
                column={col}
                bannerArtId={state.columnBanners[col.id]}
                theme={theme}
                cards={cardsByColumn[col.id]}
                onAddQuick={handleAddQuick}
                onEditCard={handleEditCard}
                onQuickComplete={handleQuickComplete}
                onMoveColumn={handleMoveColumn}
              />
            ))}
          </main>

          <TrashDropZone visible={Boolean(activeCardId)} theme={theme} />

          <DragOverlay dropAnimation={null}>
            {activeCard ? (
              <div className="w-[320px]">
                <QuestCardItem
                  card={activeCard}
                  theme={theme}
                  onEdit={() => {}}
                  onQuickComplete={() => {}}
                  isOverlay
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        <footer className="pb-2 pt-1 text-center font-mono-num text-[11px]" style={{ color: theme.textMuted }}>
          Shortcuts: [N] New Quest · [/] Search · [Esc] Close · Auto-saved locally
        </footer>
      </div>

      {/* Modals */}
      {editingCard && (
        <QuestModal
          key={editingCard.id}
          card={editingCard}
          theme={theme}
          isNew={isCreatingModal}
          onClose={() => {
            setEditingCard(null);
            setIsCreatingModal(false);
          }}
          onSave={handleSaveCard}
          onDelete={handleDeleteCard}
        />
      )}

      <CompanionModal
        open={galleryOpen}
        theme={theme}
        companionId={state.companionId}
        headerBannerId={state.headerBannerId}
        columnBanners={state.columnBanners}
        stats={state.stats}
        onClose={() => setGalleryOpen(false)}
        onSelectCompanion={handleSelectCompanion}
        onSelectHeaderBanner={handleSelectHeaderBanner}
        onSelectColumnBanner={handleSelectColumnBanner}
        onSelectTheme={handleSelectTheme}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetDemo={handleResetDemo}
      />
    </div>
  );
}
