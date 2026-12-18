import { memo, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, X } from 'lucide-react';
import { ART_GALLERY } from '../data/art';
import { PRIORITY_META, PRIORITY_ORDER, type ColumnConfig } from '../data/board';
import type { ArtId, ColumnId, Priority, Task } from '../types';
import { SmartImg } from './motion/SmartImg';
import { RoofStrip } from './pixel/PixelDecor';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
  column: ColumnConfig;
  bannerArtId: ArtId;
  tasks: Task[];
  sortDisabled: boolean;
  onQuickAdd: (columnId: ColumnId, title: string, priority: Priority) => void;
  onEdit: (task: Task) => void;
  onMove: (task: Task, column: ColumnId) => void;
  onToggleStep: (taskId: string, stepId: string) => void;
}

export const KanbanColumn = memo(function KanbanColumn({
  column,
  bannerArtId,
  tasks,
  sortDisabled,
  onQuickAdd,
  onEdit,
  onMove,
  onToggleStep,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const art = ART_GALLERY[bannerArtId];

  function submit() {
    const trimmed = title.trim();
    if (!trimmed) return;
    onQuickAdd(column.id, trimmed, priority);
    setTitle('');
    setPriority('medium');
  }

  function cancel() {
    setAdding(false);
    setTitle('');
  }

  return (
    <section
      ref={setNodeRef}
      aria-label={`${column.title} column`}
      className={`relative flex min-h-[320px] flex-col rounded-b-xl border border-t-0 bg-surface transition-colors lg:h-full lg:min-h-0 ${
        isOver ? 'border-line-strong' : 'border-line'
      }`}
    >
      {/* Pixel kawara roof over each column */}
      <div className="-mx-1.5 shrink-0">
        <RoofStrip />
        <div className="h-1 bg-[var(--roof-dark)]" />
      </div>

      <div className="relative h-16 shrink-0 overflow-hidden">
        <SmartImg
          src={art.src}
          className={`relative h-full w-full object-cover ${art.scaleClass ?? ''}`}
          style={{ objectPosition: art.focalPoint }}
        />
        <div className="banner-fade pointer-events-none absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-4 pb-2">
          <div>
            <p className="font-display text-[11px] leading-none text-ink-2">{column.kana}</p>
            <h2 className="mt-1 flex items-center gap-2 font-display text-lg leading-none">
              <span className="h-2.5 w-2.5" style={{ background: column.dot }} aria-hidden="true" />
              {column.title}
            </h2>
          </div>
          <span className="rounded border border-line bg-surface-2 px-2 py-0.5 font-pixel text-[10px] text-ink-2">
            <span key={tasks.length} className="num-bump">
              {tasks.length}
            </span>
          </span>
        </div>
      </div>

      <div className="column-scroll flex flex-1 flex-col gap-2.5 p-3 lg:min-h-0 lg:overflow-y-auto">
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-md border border-dashed border-line px-4 py-10 text-center">
              <p className="font-display text-sm text-ink-2">{column.id === 'done' ? 'Nothing finished yet' : 'Nothing here'}</p>
              <p className="mt-1 text-xs text-muted">Drag a task in or add one below</p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                sortDisabled={sortDisabled}
                onEdit={onEdit}
                onMove={onMove}
                onToggleStep={onToggleStep}
              />
            ))
          )}
        </SortableContext>
      </div>

      <div className="shrink-0 border-t border-line p-2.5">
        {adding ? (
          <div className="space-y-2 rounded-md border border-line bg-surface-2 p-2.5">
            <input
              type="text"
              value={title}
              autoFocus
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submit();
                if (e.key === 'Escape') {
                  e.stopPropagation();
                  cancel();
                }
              }}
              placeholder="Task title, then Enter"
              aria-label={`New task in ${column.title}`}
              className="field w-full px-2.5 py-1.5 text-sm"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1" role="group" aria-label="Priority">
                {PRIORITY_ORDER.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    aria-pressed={priority === p}
                    title={`${PRIORITY_META[p].label} priority`}
                    className="flex h-6 w-6 items-center justify-center rounded border"
                    style={{
                      borderColor: priority === p ? PRIORITY_META[p].color : 'var(--border)',
                      background: priority === p ? `${PRIORITY_META[p].color}26` : 'transparent',
                    }}
                  >
                    <span className="h-2 w-2" style={{ background: PRIORITY_META[p].color }} />
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                <button type="button" onClick={submit} className="btn-accent py-1 text-xs">
                  Add
                </button>
                <button type="button" onClick={cancel} className="icon-btn h-7 w-7" aria-label="Cancel">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-line py-2 text-xs font-semibold text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
          >
            <Plus className="h-3.5 w-3.5" />
            Add task
          </button>
        )}
      </div>
    </section>
  );
});
