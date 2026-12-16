import { memo, useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Target, Timer } from 'lucide-react';
import { DAILY_BOUNTIES } from '../data/artAndThemes';
import type { BoardTheme, BountyId, DailyProgress } from '../types';

interface FocusAndBountiesBarProps {
  theme: BoardTheme;
  daily: DailyProgress;
  onFocusComplete: () => void;
  onClaimBounty: (bountyId: BountyId, clientX: number, clientY: number) => void;
}

const PRESETS = [
  { label: '15m', seconds: 15 * 60 },
  { label: '25m', seconds: 25 * 60 },
  { label: '45m', seconds: 45 * 60 },
];

export const FocusAndBountiesBar = memo(function FocusAndBountiesBar({
  theme,
  daily,
  onFocusComplete,
  onClaimBounty,
}: FocusAndBountiesBarProps) {
  const [duration, setDuration] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onFocusComplete();
          return duration;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, duration, onFocusComplete]);

  function selectPreset(secs: number) {
    setRunning(false);
    setDuration(secs);
    setRemaining(secs);
  }

  function resetTimer() {
    setRunning(false);
    setRemaining(duration);
  }

  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');

  function getProgress(id: BountyId): number {
    if (id === 'clear-two') return daily.clearedToday;
    if (id === 'focus-one') return daily.focusSessions;
    return daily.highRankCleared;
  }

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border px-3.5 py-2.5 lg:flex-row lg:items-center lg:justify-between"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      {/* Left: Focus Timer */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: theme.textSecondary }}>
          <Timer className={`h-3.5 w-3.5 ${theme.accentText}`} />
          Focus
        </span>

        <span
          className="rounded-lg border px-2.5 py-1 font-mono-num text-sm font-bold tracking-wider"
          style={{
            backgroundColor: theme.surfaceElevated,
            borderColor: running ? theme.borderHover : theme.border,
            color: theme.textPrimary,
          }}
        >
          {mins}:{secs}
        </span>

        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${theme.accentSolid}`}
        >
          {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {running ? 'Pause' : 'Start'}
        </button>

        <button
          type="button"
          onClick={resetTimer}
          title="Reset timer"
          className="flex h-7 w-7 items-center justify-center rounded-lg border transition-colors hover:opacity-85"
          style={{
            backgroundColor: theme.surfaceElevated,
            borderColor: theme.border,
            color: theme.textMuted,
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center gap-1">
          {PRESETS.map((p) => {
            const active = duration === p.seconds;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => selectPreset(p.seconds)}
                className={`rounded-md border px-2 py-0.5 font-mono-num text-[10px] font-bold transition-colors ${
                  active ? theme.accentSoft : ''
                }`}
                style={
                  active
                    ? undefined
                    : { backgroundColor: theme.surfaceElevated, borderColor: theme.border, color: theme.textMuted }
                }
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Daily Bounties */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 inline-flex items-center gap-1 text-[11px] font-bold" style={{ color: theme.textMuted }}>
          <Target className="h-3.5 w-3.5" />
          Bounties:
        </span>

        {DAILY_BOUNTIES.map((b) => {
          const current = Math.min(b.target, getProgress(b.id));
          const isClaimed = daily.claimed.includes(b.id);
          const ready = current >= b.target && !isClaimed;

          return (
            <button
              key={b.id}
              type="button"
              disabled={!ready}
              onClick={(e) => ready && onClaimBounty(b.id, e.clientX, e.clientY)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                ready
                  ? 'cursor-pointer border-amber-400/70 bg-amber-400/15 text-amber-300 hover:bg-amber-400 hover:text-slate-950'
                  : isClaimed
                    ? 'opacity-55'
                    : 'cursor-default'
              }`}
              style={
                ready
                  ? undefined
                  : {
                      backgroundColor: theme.surfaceElevated,
                      borderColor: theme.border,
                      color: isClaimed ? theme.textMuted : theme.textSecondary,
                    }
              }
            >
              {isClaimed ? (
                <Check className="h-3 w-3 text-emerald-400" />
              ) : (
                <span className="font-mono-num text-[10px] opacity-80">
                  {current}/{b.target}
                </span>
              )}
              <span>{b.label}</span>
              <span className="font-mono-num text-[10px] font-bold text-amber-400">
                {ready ? `Claim +${b.xp}` : `+${b.xp}`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
});
