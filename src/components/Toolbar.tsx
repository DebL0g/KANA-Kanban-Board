import { memo, type RefObject } from 'react';
import { ArrowUpDown, Search, X } from 'lucide-react';
import { PRIORITY_META, PRIORITY_ORDER, TAG_LIST, TAG_META } from '../data/board';
import type { Priority, SortMode, TaskTag, ViewFilter } from '../types';

interface ToolbarProps {
  searchRef: RefObject<HTMLInputElement | null>;
  search: string;
  view: ViewFilter;
  tag: TaskTag | 'all';
  priority: Priority | 'all';
  sort: SortMode;
  onSearch: (v: string) => void;
  onView: (v: ViewFilter) => void;
  onTag: (v: TaskTag | 'all') => void;
  onPriority: (v: Priority | 'all') => void;
  onSort: (v: SortMode) => void;
  onReset: () => void;
}

const VIEWS: { id: ViewFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'week', label: 'Next 7 days' },
];

const SORT_LABEL: Record<SortMode, string> = { manual: 'Manual order', priority: 'By priority', due: 'By due date' };
const NEXT_SORT: Record<SortMode, SortMode> = { manual: 'priority', priority: 'due', due: 'manual' };

export const Toolbar = memo(function Toolbar(props: ToolbarProps) {
  const { searchRef, search, view, tag, priority, sort } = props;
  const filtered = Boolean(search.trim()) || view !== 'all' || tag !== 'all' || priority !== 'all';

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5 xl:flex-row xl:items-center">
      <div className="relative xl:w-64">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
        <input
          ref={searchRef}
          type="search"
          value={search}
          onChange={(e) => props.onSearch(e.target.value)}
          placeholder="Search tasks  ( / )"
          aria-label="Search tasks"
          className="field w-full py-1.5 pl-8 pr-3 text-xs"
        />
      </div>

      <div className="flex flex-1 flex-wrap items-center gap-1.5">
        <div className="seg" role="group" aria-label="View">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              onClick={() => props.onView(v.id)}
              className={`seg-btn ${view === v.id ? 'seg-btn-active' : ''}`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <span className="mx-1 hidden h-4 w-px bg-line sm:block" />

        {TAG_LIST.map((t) => {
          const active = tag === t;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={active}
              onClick={() => props.onTag(active ? 'all' : t)}
              className="chip"
              style={active ? { color: TAG_META[t].color, borderColor: TAG_META[t].color, background: `${TAG_META[t].color}1f` } : undefined}
            >
              {TAG_META[t].label}
            </button>
          );
        })}

        <span className="mx-1 hidden h-4 w-px bg-line sm:block" />

        {PRIORITY_ORDER.map((p) => {
          const active = priority === p;
          const meta = PRIORITY_META[p];
          return (
            <button
              key={p}
              type="button"
              aria-pressed={active}
              onClick={() => props.onPriority(active ? 'all' : p)}
              className="chip"
              title={`${meta.label} priority`}
              style={active ? { color: meta.color, borderColor: meta.color, background: `${meta.color}1f` } : undefined}
            >
              <span className="h-2 w-2" style={{ background: meta.color }} />
              {meta.label}
            </button>
          );
        })}

        {filtered && (
          <button type="button" onClick={props.onReset} className="chip text-[#f0566b]">
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => props.onSort(NEXT_SORT[sort])}
        className="chip self-start xl:self-auto"
        title="Change sort order"
        style={sort !== 'manual' ? { borderColor: 'var(--border-strong)', color: 'var(--accent)' } : undefined}
      >
        <ArrowUpDown className="h-3 w-3" />
        {SORT_LABEL[sort]}
      </button>
    </div>
  );
});
