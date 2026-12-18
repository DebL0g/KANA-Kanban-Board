import { memo } from 'react';
import { AlertTriangle, CalendarClock, ListTodo } from 'lucide-react';
import { PixelTown, TOWN_GOAL } from './pixel/PixelTown';
import { PixelArt } from './pixel/Sprite';
import { LANTERN, LANTERN_LIT, LANTERN_UNLIT } from './pixel/sprites';

interface TownPanelProps {
  open: boolean;
  weekCounts: number[];
  dueToday: number;
  overdue: number;
  openCount: number;
  onShowView: (view: 'today' | 'overdue') => void;
  onExpand: () => void;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function townMessage(done: number): string {
  if (done === 0) return 'The street is dark. Finish a task to light the first lantern.';
  if (done < 3) return 'A few lanterns are glowing over the river.';
  if (done < 5) return 'The sakura is starting to bloom.';
  if (done < 6) return 'A cat came by to watch.';
  if (done < TOWN_GOAL) return 'A boat drifts under the bridge. One more!';
  return 'Every lantern is lit. Hanabi over the pagoda!';
}

export const TownPanel = memo(function TownPanel({ open, weekCounts, dueToday, overdue, openCount, onShowView, onExpand }: TownPanelProps) {
  const done = weekCounts.reduce((a, b) => a + b, 0);
  const lit = Math.min(done, TOWN_GOAL);

  const max = Math.max(1, ...weekCounts);
  const todayIdx = (new Date().getDay() + 6) % 7;

  const panel = (
    <aside className="flex w-full shrink-0 flex-col gap-3 lg:w-[290px] lg:overflow-y-auto" aria-label="This week">
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="relative aspect-[120/112] w-full">
          <PixelTown done={done} />
        </div>
        <div className="border-t border-line px-3 py-2">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-sm">
              <span key={lit} className="num-bump">
                {lit}
              </span>
              /{TOWN_GOAL} lanterns lit
            </p>
            <span className="font-pixel text-[9px] uppercase text-muted">this week</span>
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-ink-2">{townMessage(done)}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-3.5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-sm">Week so far</h2>
          <span className="font-pixel text-[9px] uppercase text-muted">{done} done</span>
        </div>

        <div className="flex h-16 items-end gap-1.5" role="img" aria-label={`Tasks done per day this week: ${weekCounts.join(', ')}`}>
          {weekCounts.map((count, i) => (
            <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1">
              <div
                className={`stat-bar w-full ${i === todayIdx ? 'stat-bar-today' : ''}`}
                style={{ height: count === 0 ? 3 : Math.max(8, Math.round((count / max) * 44)) }}
                title={`${count} done`}
              />
              <span className={`font-pixel text-[9px] ${i === todayIdx ? 'text-accent' : 'text-muted'}`}>{DAY_LABELS[i]}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <button type="button" onClick={() => onShowView('today')} className="stat-chip" title="Show tasks due today">
            <CalendarClock className="h-3.5 w-3.5 text-accent" />
            <span key={dueToday} className="num-bump font-display text-base leading-none">
              {dueToday}
            </span>
            <span className="text-[10px] text-muted">today</span>
          </button>
          <button type="button" onClick={() => onShowView('overdue')} className="stat-chip" title="Show overdue tasks">
            <AlertTriangle className={`h-3.5 w-3.5 ${overdue > 0 ? 'text-[#f0566b]' : 'text-muted'}`} />
            <span key={overdue} className="num-bump font-display text-base leading-none">
              {overdue}
            </span>
            <span className="text-[10px] text-muted">overdue</span>
          </button>
          <div className="stat-chip">
            <ListTodo className="h-3.5 w-3.5 text-muted" />
            <span key={openCount} className="num-bump font-display text-base leading-none">
              {openCount}
            </span>
            <span className="text-[10px] text-muted">open</span>
          </div>
        </div>
      </div>
    </aside>
  );

  const rail = (
    <button
      type="button"
      onClick={onExpand}
      className="hidden w-12 shrink-0 flex-col items-center gap-2 rounded-xl border border-line bg-surface py-3 hover:border-line-strong lg:flex"
      title="Show town panel"
      aria-label={`Show town panel. ${lit} of ${TOWN_GOAL} lanterns lit this week`}
    >
      <PixelArt rows={LANTERN} palette={lit > 0 ? LANTERN_LIT : LANTERN_UNLIT} scale={3} />
      <span className="font-pixel text-[10px] text-ink-2">
        {lit}/{TOWN_GOAL}
      </span>
      {overdue > 0 && <span className="mt-1 h-2 w-2 bg-[#f0566b]" title={`${overdue} overdue`} />}
    </button>
  );

  // Collapsing only applies on wide screens; on phones the panel always shows below the board.
  if (open) return panel;
  return (
    <>
      {rail}
      <div className="contents lg:hidden">{panel}</div>
    </>
  );
});
