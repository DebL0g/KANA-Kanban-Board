import { memo, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, X } from 'lucide-react';
import { ART_GALLERY, DIFFICULTY_META, type ColumnConfig } from '../data/artAndThemes';
import type { ArtId, BoardTheme, ColumnId, Difficulty, QuestCard } from '../types';
import { QuestCardItem } from './QuestCardItem';

interface KanbanColumnProps {
  column: ColumnConfig;
  bannerArtId: ArtId;
  theme: BoardTheme;
  cards: QuestCard[];
  onAddQuick: (columnId: ColumnId, title: string, difficulty: Difficulty) => void;
  onEditCard: (card: QuestCard) => void;
  onQuickComplete: (card: QuestCard, clientX: number, clientY: number) => void;
  onMoveColumn: (card: QuestCard, targetColumn: ColumnId, clientX: number, clientY: number) => void;
}

export const KanbanColumn = memo(function KanbanColumn({
  column,
  bannerArtId,
  theme,
  cards,
  onAddQuick,
  onEditCard,
  onQuickComplete,
  onMoveColumn,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: 'column', columnId: column.id },
  });

  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');

  const art = ART_GALLERY[bannerArtId];
  const columnXp = cards.reduce((sum, c) => sum + DIFFICULTY_META[c.difficulty].xp, 0);

  function handleSubmit() {
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddQuick(column.id, trimmed, difficulty);
    setTitle('');
    setDifficulty('normal');
    setIsAdding(false);
  }

  return (
    <section
      ref={setNodeRef}
      className="flex min-h-[460px] flex-col overflow-hidden rounded-2xl border transition-colors duration-150"
      style={{
        backgroundColor: theme.surface,
        borderColor: isOver ? theme.borderHover : theme.border,
      }}
    >
      {/* Column Header Banner */}
      <div className="relative h-24 overflow-hidden">
        <img
          src={art.src}
          alt={column.title}
          decoding="async"
          className={`h-full w-full object-cover ${art.scaleClass ?? ''}`}
          style={{ objectPosition: art.focalPoint }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: theme.isDark
              ? 'linear-gradient(180deg, rgba(11,14,20,0.18) 0%, rgba(18,22,33,0.55) 55%, rgba(18,22,33,0.98) 100%)'
              : 'linear-gradient(180deg, rgba(15,23,42,0.1) 0%, rgba(255,255,255,0.5) 55%, rgba(255,255,255,0.98) 100%)',
          }}
        />

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-4 pb-2.5">
          <div>
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${column.accentDot}`} />
              <h2 className="font-display text-base font-bold" style={{ color: theme.textPrimary }}>
                {column.title}
              </h2>
            </div>
            <p className="text-[11px] font-medium" style={{ color: theme.textMuted }}>
              {column.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-1.5 font-mono-num text-[11px] font-bold">
            <span
              className="rounded-md border px-2 py-0.5"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
                color: theme.textPrimary,
              }}
            >
              {cards.length}
            </span>
            <span
              className="rounded-md border px-2 py-0.5"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
                color: theme.textMuted,
              }}
            >
              {columnXp} XP
            </span>
          </div>
        </div>
      </div>

      {/* Cards Container */}
      <div className="flex flex-1 flex-col gap-2.5 p-3">
        <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {cards.length === 0 ? (
            <div
              className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed px-4 py-10 text-center"
              style={{ borderColor: theme.border }}
            >
              <p className="font-display text-sm font-semibold" style={{ color: theme.textSecondary }}>
                {column.id === 'done' ? 'Drop completed quests here' : 'Empty queue'}
              </p>
              <p className="mt-0.5 text-xs" style={{ color: theme.textMuted }}>
                Add a quest below or drag one in
              </p>
            </div>
          ) : (
            cards.map((card) => (
              <QuestCardItem
                key={card.id}
                card={card}
                theme={theme}
                onEdit={onEditCard}
                onQuickComplete={onQuickComplete}
                onMoveColumn={onMoveColumn}
              />
            ))
          )}
        </SortableContext>
      </div>

      {/* Inline Quick Add */}
      <div className="border-t p-3" style={{ borderColor: theme.border }}>
        {isAdding ? (
          <div
            className="space-y-2.5 rounded-xl border p-3"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.border,
            }}
          >
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmit();
                if (e.key === 'Escape') {
                  setIsAdding(false);
                  setTitle('');
                }
              }}
              placeholder="Quest title..."
              autoFocus
              className="w-full rounded-lg border px-3 py-2 text-sm font-medium outline-none"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.border,
                color: theme.textPrimary,
              }}
            />

            <div className="flex flex-wrap gap-1">
              {(['easy', 'normal', 'epic', 'boss'] as Difficulty[]).map((d) => {
                const meta = DIFFICULTY_META[d];
                const active = difficulty === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`rounded-md border px-2 py-0.5 font-mono-num text-[10px] font-bold transition-colors ${
                      active
                        ? theme.isDark
                          ? meta.pillDark
                          : meta.pillLight
                        : theme.isDark
                          ? 'border-slate-700 bg-transparent text-slate-400 hover:text-slate-200'
                          : 'border-slate-200 bg-white text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {meta.rank} +{meta.xp}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSubmit}
                className={`flex-1 rounded-lg py-1.5 font-display text-xs font-bold transition-colors ${theme.accentSolid}`}
              >
                Add Quest
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setTitle('');
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg border"
                style={{ borderColor: theme.border, color: theme.textMuted }}
                aria-label="Cancel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed py-2 font-display text-xs font-semibold transition-colors hover:opacity-100 opacity-80"
            style={{
              borderColor: theme.border,
              color: theme.textSecondary,
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Quest
          </button>
        )}
      </div>
    </section>
  );
});
