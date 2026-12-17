import { memo } from 'react';
import { AlertTriangle, CalendarClock, ListTodo } from 'lucide-react';
import { PixelTown, TOWN_GOAL } from './pixel/PixelTown';

interface TownPanelProps {
  weekCounts: number[];
  dueToday: number;
  overdue: number;
  open: number;
  onShowView: (view: 'today' | 'overdue') => void;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function townMessage(done: number): string {
  if (done === 0) return 'The street is dark. Finish a task to light the first lantern.';
  if (done < 3) return 'A few lanterns are glowing. Keep going.';
  if (done < 5) return 'The sakura is starting to bloom.';
  if (done < TOWN_GOAL) return 'A cat came by to watch. Almost there.';
  return 'Every lantern is lit. Hanabi tonight!';
}

export const TownPanel = memo(function TownPanel({ weekCounts, dueToday, overdue, open, onShowView }: TownPanelProps) {
  const done = weekCounts.reduce((a, b) => a + b, 0);
  const max = Math.max(1, ...weekCounts);
  const todayIdx = (new Date().getDay() + 6) % 7;

  return (
    <section className="grid gap-3 lg:grid-cols-[1fr_300px]" aria-label="This week">
      <div className="relative overflow-hidden rounded-xl border border-line bg-surface">
        <div className="h-36 sm:h-44">
          <PixelTown done={done} />
        </div>
        <div className="absolute left-3 top-3 rounded bg-black/45 px-2.5 py-1.5 text-white">
          <p className="font-pixel text-[10px] uppercase tracking-wider text-white/75">This week</p>
          <p className="font-display text-sm leading-tight">
            {Math.min(done, TOWN_GOAL)}/{TOWN_GOAL} lanterns lit
          </p>
        </div>
        <p className="border-t border-line px-4 py-2 text-xs text-ink-2">{townMessage(done)}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-base">Week so far</h2>
          <span className="font-pixel text-[10px] uppercase text-muted">{done} done</span>
        </div>

        <div className="flex h-20 items-end gap-1.5" role="img" aria-label={`Tasks done per day this week: ${weekCounts.join(', ')}`}>
          {weekCounts.map((count, i) => (
            <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1">
              <div
                  className={`stat-bar w-full ${i === todayIdx ? 'stat-bar-today' : ''}`}
                style={{ height: count === 0 ? 3 : Math.max(8, Math.round((count / max) * 60)) }}
                title={`${count} done`}
              />
              <span className={`font-pixel text-[9px] ${i === todayIdx ? 'text-accent' : 'text-muted'}`}>{DAY_LABELS[i]}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button type="button" onClick={() => onShowView('today')} className="stat-chip" title="Show tasks due today">
            <CalendarClock className="h-3.5 w-3.5 text-accent" />
            <span className="font-display text-lg leading-none">{dueToday}</span>
            <span className="text-[10px] text-muted">due today</span>
          </button>
          <button type="button" onClick={() => onShowView('overdue')} className="stat-chip" title="Show overdue tasks">
            <AlertTriangle className={`h-3.5 w-3.5 ${overdue > 0 ? 'text-[#f0566b]' : 'text-muted'}`} />
            <span className="font-display text-lg leading-none">{overdue}</span>
            <span className="text-[10px] text-muted">overdue</span>
          </button>
          <div className="stat-chip">
            <ListTodo className="h-3.5 w-3.5 text-muted" />
            <span className="font-display text-lg leading-none">{open}</span>
            <span className="text-[10px] text-muted">open</span>
          </div>
        </div>
      </div>
    </section>
  );
});
