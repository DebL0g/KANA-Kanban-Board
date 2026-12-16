import { useState } from 'react';
import { Check, ImageOff, Plus, Trash2, X } from 'lucide-react';
import { ART_LIST, COLUMNS, DIFFICULTY_META, TAG_META } from '../data/artAndThemes';
import type { ArtId, BoardTheme, ChecklistItem, ColumnId, Difficulty, QuestCard, QuestTag } from '../types';

interface QuestModalProps {
  card: QuestCard;
  theme: BoardTheme;
  isNew?: boolean;
  onClose: () => void;
  onSave: (card: QuestCard) => void;
  onDelete?: (cardId: string) => void;
}

export function QuestModal({ card, theme, isNew = false, onClose, onSave, onDelete }: QuestModalProps) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description);
  const [columnId, setColumnId] = useState<ColumnId>(card.columnId);
  const [difficulty, setDifficulty] = useState<Difficulty>(card.difficulty);
  const [tag, setTag] = useState<QuestTag>(card.tag);
  const [coverArt, setCoverArt] = useState<ArtId | undefined>(card.coverArt);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(card.checklist);
  const [newStep, setNewStep] = useState('');

  function addStep() {
    const text = newStep.trim();
    if (!text) return;
    setChecklist((prev) => [...prev, { id: `step-${Date.now()}-${Math.random()}`, text, done: false }]);
    setNewStep('');
  }

  function toggleStep(id: string) {
    setChecklist((prev) => prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  }

  function removeStep(id: string) {
    setChecklist((prev) => prev.filter((item) => item.id !== id));
  }

  function handleSave() {
    const trimmed = title.trim();
    if (!trimmed) return;
    onSave({
      ...card,
      title: trimmed,
      description: description.trim(),
      columnId,
      difficulty,
      tag,
      coverArt,
      checklist,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border p-6 shadow-2xl"
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.border,
          color: theme.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">
              {isNew ? 'New Quest' : 'Edit Quest'}
            </h2>
            <p className="text-xs" style={{ color: theme.textMuted }}>
              Set rank, category, steps, and optional cover artwork
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border transition-colors hover:opacity-80"
            style={{ borderColor: theme.border, color: theme.textMuted }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Title */}
          <div>
            <label className="mb-1 block font-mono-num text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.textMuted }}>
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Quest title..."
              autoFocus
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm font-semibold outline-none"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
                color: theme.textPrimary,
              }}
            />
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1 block font-mono-num text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.textMuted }}>
              Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Details, links, or reminders..."
              className="w-full resize-none rounded-xl border px-3.5 py-2 text-sm outline-none"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
                color: theme.textSecondary,
              }}
            />
          </div>

          {/* Column & Difficulty */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono-num text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.textMuted }}>
                Column
              </label>
              <div className="flex flex-wrap gap-1.5">
                {COLUMNS.map((col) => {
                  const active = columnId === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => setColumnId(col.id)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        active ? theme.accentSoft : ''
                      }`}
                      style={
                        active
                          ? undefined
                          : { backgroundColor: theme.surfaceElevated, borderColor: theme.border, color: theme.textSecondary }
                      }
                    >
                      {col.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono-num text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.textMuted }}>
                Rank & XP
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['easy', 'normal', 'epic', 'boss'] as Difficulty[]).map((d) => {
                  const meta = DIFFICULTY_META[d];
                  const active = difficulty === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`rounded-lg border px-2.5 py-1.5 font-mono-num text-[11px] font-bold transition-colors ${
                        active ? (theme.isDark ? meta.pillDark : meta.pillLight) : ''
                      }`}
                      style={
                        active
                          ? undefined
                          : { backgroundColor: theme.surfaceElevated, borderColor: theme.border, color: theme.textSecondary }
                      }
                    >
                      {meta.rank} +{meta.xp}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Tag */}
          <div>
            <label className="mb-1.5 block font-mono-num text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.textMuted }}>
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(TAG_META) as QuestTag[]).map((t) => {
                const meta = TAG_META[t];
                const active = tag === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTag(t)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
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
            </div>
          </div>

          {/* Checklist */}
          <div>
            <label className="mb-1.5 block font-mono-num text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.textMuted }}>
              Steps ({checklist.filter((c) => c.done).length}/{checklist.length})
            </label>
            <div className="space-y-1.5">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 rounded-lg border px-3 py-1.5"
                  style={{ backgroundColor: theme.surfaceElevated, borderColor: theme.border }}
                >
                  <button
                    type="button"
                    onClick={() => toggleStep(item.id)}
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      item.done ? 'border-emerald-400 bg-emerald-500 text-slate-950' : 'border-slate-500'
                    }`}
                  >
                    {item.done && <Check className="h-3 w-3 stroke-[3]" />}
                  </button>
                  <span
                    className={`flex-1 text-xs font-medium ${item.done ? 'line-through opacity-50' : ''}`}
                    style={{ color: theme.textPrimary }}
                  >
                    {item.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeStep(item.id)}
                    className="opacity-60 hover:text-rose-400 hover:opacity-100"
                    aria-label="Remove step"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newStep}
                  onChange={(e) => setNewStep(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addStep();
                    }
                  }}
                  placeholder="Add a step..."
                  className="flex-1 rounded-lg border px-3 py-1.5 text-xs outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.border,
                    color: theme.textPrimary,
                  }}
                />
                <button
                  type="button"
                  onClick={addStep}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.border,
                    color: theme.textPrimary,
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Cover Artwork Picker */}
          <div>
            <label className="mb-1.5 block font-mono-num text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.textMuted }}>
              Cover Art (Optional)
            </label>
            <div className="grid max-h-40 grid-cols-5 gap-2 overflow-y-auto pr-1 sm:grid-cols-6">
              <button
                type="button"
                onClick={() => setCoverArt(undefined)}
                className="flex h-12 flex-col items-center justify-center rounded-lg border text-[10px] font-semibold"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  borderColor: !coverArt ? theme.borderHover : theme.border,
                  color: theme.textMuted,
                }}
              >
                <ImageOff className="mb-0.5 h-3.5 w-3.5" />
                None
              </button>

              {ART_LIST.map((art) => {
                const selected = coverArt === art.id;
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => setCoverArt(art.id)}
                    title={art.name}
                    className={`relative h-12 overflow-hidden rounded-lg border-2 ${
                      selected ? 'border-sky-400' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={art.src}
                      alt={art.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                      style={{ objectPosition: art.focalPoint }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between border-t pt-4" style={{ borderColor: theme.border }}>
          {!isNew && onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(card.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-400 transition-colors hover:bg-rose-500 hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border px-4 py-2 text-xs font-semibold"
              style={{ borderColor: theme.border, color: theme.textSecondary }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!title.trim()}
              className={`rounded-lg px-4 py-2 font-display text-xs font-bold disabled:opacity-40 ${theme.accentSolid}`}
            >
              {isNew ? 'Create Quest' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
