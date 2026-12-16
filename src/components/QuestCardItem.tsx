import { memo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowLeft, ArrowRight, Check, CheckSquare, GripVertical, Pencil, Zap } from 'lucide-react';
import { ART_GALLERY, DIFFICULTY_META, TAG_META } from '../data/artAndThemes';
import type { BoardTheme, ColumnId, QuestCard } from '../types';

interface QuestCardItemProps {
  card: QuestCard;
  theme: BoardTheme;
  onEdit: (card: QuestCard) => void;
  onQuickComplete: (card: QuestCard, clientX: number, clientY: number) => void;
  onMoveColumn?: (card: QuestCard, targetColumn: ColumnId, clientX: number, clientY: number) => void;
  isOverlay?: boolean;
}

export const QuestCardItem = memo(function QuestCardItem({
  card,
  theme,
  onEdit,
  onQuickComplete,
  onMoveColumn,
  isOverlay = false,
}: QuestCardItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card', card },
    disabled: isOverlay,
  });

  const style = isOverlay
    ? {
        backgroundColor: theme.cardBg,
        borderColor: theme.borderHover,
      }
    : {
        transform: CSS.Translate.toString(transform),
        transition,
        backgroundColor: theme.cardBg,
        borderColor: theme.border,
      };

  const diff = DIFFICULTY_META[card.difficulty];
  const tag = TAG_META[card.tag];
  const cover = card.coverArt ? ART_GALLERY[card.coverArt] : null;
  const isDone = card.columnId === 'done';
  const doneSteps = card.checklist.filter((c) => c.done).length;
  const totalSteps = card.checklist.length;

  return (
    <article
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      {...(isOverlay ? {} : attributes)}
      {...(isOverlay ? {} : listeners)}
      className={`group relative cursor-grab rounded-xl border border-l-[3px] ${diff.border} card-lift active:cursor-grabbing ${
        isDragging ? 'opacity-30' : ''
      } ${isOverlay ? 'shadow-2xl ring-1 ring-sky-400/50' : 'shadow-sm'}`}
    >
      {/* Optional Artwork Cover */}
      {cover && (
        <div className="relative h-24 w-full overflow-hidden rounded-t-[10px]">
          <img
            src={cover.src}
            alt={cover.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
            style={{ objectPosition: cover.focalPoint }}
            draggable={false}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: theme.isDark
                ? 'linear-gradient(180deg, transparent 35%, rgba(27,33,49,0.92) 100%)'
                : 'linear-gradient(180deg, transparent 40%, rgba(255,255,255,0.9) 100%)',
            }}
          />
        </div>
      )}

      <div className="p-3.5">
        {/* Top Row: Rank & Tag Badges */}
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono-num text-[10px] font-bold uppercase ${
                theme.isDark ? diff.pillDark : diff.pillLight
              }`}
            >
              {diff.rank} · {diff.label}
            </span>

            <span
              className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${
                theme.isDark ? tag.pillDark : tag.pillLight
              }`}
            >
              {tag.label}
            </span>
          </div>

          <div className="flex items-center gap-0.5 opacity-60 transition-opacity group-hover:opacity-100">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onEdit(card);
              }}
              title="Edit quest"
              className="flex h-6 w-6 items-center justify-center rounded-md transition-colors hover:bg-white/10"
              style={{ color: theme.textMuted }}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <GripVertical className="h-3.5 w-3.5" style={{ color: theme.textMuted }} />
          </div>
        </div>

        {/* Title & Notes */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => onEdit(card)}
          className="cursor-pointer space-y-1"
        >
          <h3
            className={`font-display text-[15px] font-semibold leading-snug ${isDone ? 'line-through opacity-55' : ''}`}
            style={{ color: theme.textPrimary }}
          >
            {card.title}
          </h3>
          {card.description && (
            <p className="line-clamp-2 text-xs leading-relaxed" style={{ color: theme.textMuted }}>
              {card.description}
            </p>
          )}
        </div>

        {/* Checklist Progress */}
        {totalSteps > 0 && (
          <div className="mt-2.5 space-y-1">
            <div className="flex items-center justify-between text-[11px]" style={{ color: theme.textMuted }}>
              <span className="inline-flex items-center gap-1 font-medium">
                <CheckSquare className="h-3 w-3" />
                Steps
              </span>
              <span className="font-mono-num">
                {doneSteps}/{totalSteps}
              </span>
            </div>
            <div
              className="h-1 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)' }}
            >
              <div
                className={`h-full rounded-full bg-gradient-to-r ${theme.accentBar}`}
                style={{ width: `${Math.round((doneSteps / totalSteps) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div
          className="mt-3 flex items-center justify-between border-t pt-2.5"
          style={{ borderColor: theme.border }}
        >
          <span className="inline-flex items-center gap-1 font-mono-num text-[11px] font-bold" style={{ color: theme.textSecondary }}>
            <Zap className="h-3 w-3 text-amber-400" />
            +{diff.xp} XP
          </span>

          <div className="flex items-center gap-1">
            {onMoveColumn && card.columnId !== 'todo' && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  const prevCol: ColumnId = card.columnId === 'done' ? 'in-progress' : 'todo';
                  onMoveColumn(card, prevCol, e.clientX, e.clientY);
                }}
                title="Move left"
                className="flex h-6 w-6 items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100"
                style={{ backgroundColor: theme.surfaceElevated, color: theme.textSecondary }}
              >
                <ArrowLeft className="h-3 w-3" />
              </button>
            )}

            {onMoveColumn && card.columnId !== 'done' && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  const nextCol: ColumnId = card.columnId === 'todo' ? 'in-progress' : 'done';
                  onMoveColumn(card, nextCol, e.clientX, e.clientY);
                }}
                title="Move right"
                className="flex h-6 w-6 items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100"
                style={{ backgroundColor: theme.surfaceElevated, color: theme.textSecondary }}
              >
                <ArrowRight className="h-3 w-3" />
              </button>
            )}

            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onQuickComplete(card, e.clientX, e.clientY);
              }}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                isDone
                  ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                  : theme.isDark
                    ? 'bg-white/8 text-slate-200 hover:bg-emerald-500 hover:text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <Check className="h-3 w-3 stroke-[2.5]" />
              {isDone ? 'Cleared' : 'Done'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
});
