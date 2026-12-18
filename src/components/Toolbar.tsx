import { memo, useEffect, useRef, useState, type RefObject } from 'react';
import { ArrowUpDown, PanelRightClose, PanelRightOpen, Search, SlidersHorizontal, X } from 'lucide-react';
import { PRIORITY_META, PRIORITY_ORDER, TAG_LIST, TAG_META } from '../data/board';
import type { Priority, SortMode, TaskTag, ViewFilter } from '../types';
import { usePresence, useSquash } from '../utils/motion';
import { Segmented } from './motion/Segmented';

interface ToolbarProps {
  searchRef: RefObject<HTMLInputElement | null>;
  search: string;
  view: ViewFilter;
  tag: TaskTag | 'all';
  priority: Priority | 'all';
  sort: SortMode;
  sidebarOpen: boolean;
  onSearch: (v: string) => void;
  onView: (v: ViewFilter) => void;
  onTag: (v: TaskTag | 'all') => void;
  onPriority: (v: Priority | 'all') => void;
  onSort: (v: SortMode) => void;
  onReset: () => void;
  onToggleSidebar: () => void;
}

const VIEWS: { id: ViewFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'week', label: 'Next 7 days' },
];

const SORT_LABEL: Record<SortMode, string> = { manual: 'Manual', priority: 'Priority', due: 'Due date' };
const NEXT_SORT: Record<SortMode, SortMode> = { manual: 'priority', priority: 'due', due: 'manual' };

export const Toolbar = memo(function Toolbar(props: ToolbarProps) {
  const { searchRef, search, view, tag, priority, sort, sidebarOpen } = props;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const popRef = useRef<HTMLDivElement | null>(null);
  const filterBtnRef = useRef<HTMLButtonElement | null>(null);
  const menu = usePresence(filtersOpen, 140);
  const sidebarSquash = useSquash(sidebarOpen);
  const sortSquash = useSquash(sort);
  const filterCount = (tag !== 'all' ? 1 : 0) + (priority !== 'all' ? 1 : 0);
  const anyFilter = Boolean(search.trim()) || view !== 'all' || filterCount > 0;

  useEffect(() => {
    if (!filtersOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!popRef.current?.contains(e.target as Node)) setFiltersOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFiltersOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [filtersOpen]);

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <div className="relative w-full sm:w-56">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
        <input
          ref={searchRef}
          type="search"
          value={search}
          onChange={(e) => props.onSearch(e.target.value)}
          placeholder="Search  ( / )"
          aria-label="Search tasks"
          className="field w-full py-1.5 pl-8 pr-3 text-xs"
        />
      </div>

      <Segmented options={VIEWS} value={view} onChange={props.onView} ariaLabel="View" />

      <div className="relative" ref={popRef}>
        <button
          ref={filterBtnRef}
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
          className="chip py-1.5"
          style={filterCount ? { borderColor: 'var(--border-strong)', color: 'var(--accent)' } : undefined}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters
          {filterCount > 0 && <span className="bg-accent px-1 font-pixel text-[9px] text-accent-ink">{filterCount}</span>}
        </button>
        {menu.mounted && (
          <div
            className={`${menu.closing ? 'menu-out' : 'menu-in'} absolute left-0 top-full z-40 mt-1.5 w-72 rounded-md border border-line bg-surface-2 p-3 shadow-xl`}
            // Origin-aware: the menu grows out of the middle of the Filters button.
            style={{ transformOrigin: `${(filterBtnRef.current?.offsetWidth ?? 80) / 2}px 0` }}
          >
            <p className="mb-1.5 font-pixel text-[10px] uppercase tracking-wider text-muted">Category</p>
            <div className="mb-3 flex flex-wrap gap-1.5">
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
            </div>
            <p className="mb-1.5 font-pixel text-[10px] uppercase tracking-wider text-muted">Priority</p>
            <div className="flex flex-wrap gap-1.5">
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
                    style={active ? { color: meta.color, borderColor: meta.color, background: `${meta.color}1f` } : undefined}
                  >
                    <span className="h-2 w-2" style={{ background: meta.color }} />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => props.onSort(NEXT_SORT[sort])}
        className="chip py-1.5"
        title="Change sort order"
        style={sort !== 'manual' ? { borderColor: 'var(--border-strong)', color: 'var(--accent)' } : undefined}
      >
        <ArrowUpDown className={`h-3.5 w-3.5 ${sortSquash}`} />
        Sort: {SORT_LABEL[sort]}
      </button>

      {anyFilter && (
        <button type="button" onClick={props.onReset} className="chip py-1.5 text-[#f0566b]">
          <X className="h-3 w-3" />
          Clear
        </button>
      )}

      <button
        type="button"
        onClick={props.onToggleSidebar}
        className="icon-btn ml-auto hidden h-8 w-8 lg:inline-flex"
        aria-label={sidebarOpen ? 'Hide town panel' : 'Show town panel'}
        title={sidebarOpen ? 'Hide town panel' : 'Show town panel'}
      >
        <span className={`inline-flex ${sidebarSquash}`}>
          {sidebarOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
        </span>
      </button>
    </div>
  );
});
