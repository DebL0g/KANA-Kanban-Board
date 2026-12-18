import { memo, type CSSProperties, type PointerEvent } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowLeft, ArrowRight, CalendarDays, Check, Repeat, RotateCcw } from 'lucide-react';
import { ART_GALLERY } from '../data/art';
import { PRIORITY_META, TAG_META } from '../data/board';
import type { ColumnId, Task } from '../types';
import { dueStatus, formatDue } from '../utils/dates';
import { useVelocityTilt } from '../utils/motion';
import { SmartImg } from './motion/SmartImg';
import { SquashCheck } from './motion/SquashCheck';

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onMove?: (task: Task, column: ColumnId) => void;
  onToggleStep?: (taskId: string, stepId: string) => void;
  isOverlay?: boolean;
  sortDisabled?: boolean;
}

const MAX_INLINE_STEPS = 3;
const stop = (e: PointerEvent) => e.stopPropagation();

const DUE_STYLE = {
  overdue: { color: '#f0566b', background: 'rgba(240, 86, 107, 0.14)' },
  today: { color: 'var(--accent)', background: 'var(--accent-soft)' },
  soon: { color: 'var(--text-2)', background: 'var(--surface-2)' },
  later: { color: 'var(--muted)', background: 'var(--surface-2)' },
} as const;

/** Sortable card used inside columns. */
export const TaskCard = memo(function TaskCard(props: Omit<TaskCardProps, 'isOverlay'>) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props.task.id,
    // While sorted or filtered, cards are not drop targets: dragging only moves between columns.
    disabled: props.sortDisabled ? { droppable: true, draggable: false } : false,
  });
  return (
    <TaskCardView
      {...props}
      dnd={{
        ref: setNodeRef,
        style: { transform: CSS.Translate.toString(transform), transition },
        bind: { ...attributes, ...listeners },
        isDragging,
      }}
    />
  );
});

/** Copy that follows the pointer while dragging. It swings with the drag speed (velocity tilt). */
export function TaskCardOverlay({ task }: { task: Task }) {
  const tiltRef = useVelocityTilt<HTMLDivElement>();
  return (
    <div ref={tiltRef} className="tilt-wrap">
      <TaskCardView task={task} isOverlay />
    </div>
  );
}

interface DndBindings {
  ref: (el: HTMLElement | null) => void;
  style: CSSProperties;
  bind: Record<string, unknown>;
  isDragging: boolean;
}

function TaskCardView({
  task,
  onEdit,
  onMove,
  onToggleStep,
  isOverlay = false,
  dnd,
}: TaskCardProps & { dnd?: DndBindings }) {
  const isDragging = dnd?.isDragging ?? false;
  const priority = PRIORITY_META[task.priority];
  const tag = TAG_META[task.tag];
  const cover = task.coverArt ? ART_GALLERY[task.coverArt] : null;
  const isDone = task.columnId === 'done';
  const doneSteps = task.checklist.filter((c) => c.done).length;
  const status = task.dueDate && !isDone ? dueStatus(task.dueDate) : null;

  const prevCol: ColumnId | null = task.columnId === 'done' ? 'in-progress' : task.columnId === 'in-progress' ? 'todo' : null;
  const nextCol: ColumnId | null = task.columnId === 'todo' ? 'in-progress' : task.columnId === 'in-progress' ? 'done' : null;

  return (
    <article
      ref={dnd?.ref}
      style={dnd?.style}
      {...dnd?.bind}
      aria-label={`${task.title}. ${priority.label} priority${task.dueDate ? `, due ${formatDue(task.dueDate)}` : ''}`}
      onClick={() => onEdit?.(task)}
      className={`task-card group ${isDragging ? 'opacity-30' : ''} ${isOverlay ? 'task-card-overlay' : ''}`}
    >
      <span className="absolute inset-y-0 left-0 w-1" style={{ background: priority.color }} aria-hidden="true" />

      {cover && (
        <div className="relative h-20 overflow-hidden">
          <SmartImg src={cover.thumb} className="relative h-full w-full object-cover" style={{ objectPosition: cover.focalPoint }} />
          <div className="card-fade pointer-events-none absolute inset-0" />
        </div>
      )}

      <div className="py-3 pl-4 pr-3">
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
          <span className="pill" style={{ color: tag.color, background: `${tag.color}1f` }}>
            {tag.label}
          </span>
          {task.priority !== 'medium' && (
            <span className="pill" style={{ color: priority.color, background: `${priority.color}1f` }}>
              {priority.label}
            </span>
          )}
          {status && task.dueDate && (
            <span className="pill" style={DUE_STYLE[status]}>
              <CalendarDays className="h-3 w-3" />
              {formatDue(task.dueDate)}
            </span>
          )}
          {task.repeat !== 'none' && (
            <span className="pill text-muted" title={`Repeats ${task.repeat}`}>
              <Repeat className="h-3 w-3" />
              {task.repeat}
            </span>
          )}
        </div>

        <h3 className={`text-sm font-semibold leading-snug ${isDone ? 'text-muted line-through' : 'text-ink'}`}>{task.title}</h3>
        {task.description && <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">{task.description}</p>}

        {task.checklist.length > 0 && (
          <ul className="mt-2 space-y-1">
            {task.checklist.slice(0, MAX_INLINE_STEPS).map((step) => (
              <li key={step.id}>
                <button
                  type="button"
                  onPointerDown={stop}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleStep?.(task.id, step.id);
                  }}
                  className="flex w-full items-center gap-2 text-left text-xs text-ink-2 hover:text-ink"
                  aria-pressed={step.done}
                >
                  <SquashCheck done={step.done} />
                  <span className={step.done ? 'text-muted line-through' : ''}>{step.text}</span>
                </button>
              </li>
            ))}
            {task.checklist.length > MAX_INLINE_STEPS && (
              <li className="pl-6 text-[11px] text-muted">+{task.checklist.length - MAX_INLINE_STEPS} more</li>
            )}
          </ul>
        )}

        <div className="mt-2.5 flex items-center justify-between gap-2">
          {task.checklist.length > 0 ? (
            <div className="flex flex-1 items-center gap-2">
              <div className="h-1.5 max-w-[90px] flex-1 bg-[var(--surface-2)]">
                <div className="h-full bg-accent" style={{ width: `${(doneSteps / task.checklist.length) * 100}%` }} />
              </div>
              <span className="font-pixel text-[9px] text-muted">
                {doneSteps}/{task.checklist.length}
              </span>
            </div>
          ) : (
            <span />
          )}

          {onMove && (
            <div className="flex items-center gap-1 opacity-70 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              {prevCol && (
                <button
                  type="button"
                  onPointerDown={stop}
                  onClick={(e) => {
                    e.stopPropagation();
                    onMove(task, prevCol);
                  }}
                  className="mini-btn"
                  aria-label={`Move "${task.title}" left`}
                  title="Move left"
                >
                  <ArrowLeft className="h-3 w-3" />
                </button>
              )}
              {nextCol && nextCol !== 'done' && (
                <button
                  type="button"
                  onPointerDown={stop}
                  onClick={(e) => {
                    e.stopPropagation();
                    onMove(task, nextCol);
                  }}
                  className="mini-btn"
                  aria-label={`Move "${task.title}" right`}
                  title="Move right"
                >
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
              <button
                type="button"
                onPointerDown={stop}
                onClick={(e) => {
                  e.stopPropagation();
                  onMove(task, isDone ? 'in-progress' : 'done');
                }}
                className={`mini-btn px-2 ${isDone ? '' : 'mini-btn-done'}`}
                title={isDone ? 'Reopen (back to Doing)' : 'Mark done'}
              >
                {isDone ? <RotateCcw className="h-3 w-3" /> : <Check className="h-3 w-3" strokeWidth={3} />}
                <span className="text-[11px] font-semibold">{isDone ? 'Reopen' : 'Done'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
