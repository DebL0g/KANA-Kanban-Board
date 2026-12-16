import { memo } from 'react';
import { ChevronLeft, ChevronRight, Flame, Image, Plus, Volume2, VolumeX, Zap } from 'lucide-react';
import { ART_GALLERY, THEME_LIST } from '../data/artAndThemes';
import type { ArtId, BoardTheme, PlayerStats, ThemeId } from '../types';
import { getLevelInfo } from '../utils/game';

interface PlayerHudProps {
  stats: PlayerStats;
  theme: BoardTheme;
  companionId: ArtId;
  headerBannerId: ArtId;
  speech: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSelectTheme: (themeId: ThemeId) => void;
  onCycleBanner: (dir: -1 | 1) => void;
  onOpenGallery: () => void;
  onQuickAdd: () => void;
}

export const PlayerHud = memo(function PlayerHud({
  stats,
  theme,
  companionId,
  headerBannerId,
  speech,
  soundEnabled,
  onToggleSound,
  onSelectTheme,
  onCycleBanner,
  onOpenGallery,
  onQuickAdd,
}: PlayerHudProps) {
  const companion = ART_GALLERY[companionId];
  const banner = ART_GALLERY[headerBannerId];
  const levelInfo = getLevelInfo(stats.xp);

  return (
    <header
      className="relative overflow-hidden rounded-2xl border"
      style={{
        backgroundColor: theme.surface,
        borderColor: theme.border,
      }}
    >
      {/* Full-bleed Widescreen Headbanner */}
      <div className="relative h-36 w-full overflow-hidden sm:h-44">
        <img
          src={banner.src}
          alt={banner.name}
          decoding="async"
          className={`h-full w-full object-cover ${banner.scaleClass ?? ''}`}
          style={{ objectPosition: banner.focalPoint }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: theme.isDark
              ? 'linear-gradient(180deg, rgba(11,14,20,0.22) 0%, rgba(18,22,33,0.45) 55%, rgba(18,22,33,0.98) 100%)'
              : 'linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(255,255,255,0.42) 60%, rgba(255,255,255,0.98) 100%)',
          }}
        />

        {/* Top-right Banner Switcher Controls */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <span className="hidden rounded-lg bg-black/55 px-2.5 py-1 font-mono-num text-[11px] font-medium text-slate-200 sm:inline-block">
            {banner.name}
          </span>
          <div className="flex items-center overflow-hidden rounded-lg border border-white/15 bg-black/55 text-white">
            <button
              type="button"
              onClick={() => onCycleBanner(-1)}
              title="Previous banner"
              className="flex h-7 w-7 items-center justify-center transition-colors hover:bg-white/15"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onCycleBanner(1)}
              title="Next banner"
              className="flex h-7 w-7 items-center justify-center border-l border-white/15 transition-colors hover:bg-white/15"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* HUD Content Row */}
      <div className="relative -mt-10 flex flex-col gap-4 px-5 pb-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
        {/* Left: Avatar + Title + Status Line */}
        <div className="flex items-end gap-4">
          <button
            type="button"
            onClick={onOpenGallery}
            title="Change Avatar & Banners"
            className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 shadow-lg transition-transform hover:scale-[1.03]"
            style={{
              borderColor: theme.isDark ? '#334155' : '#ffffff',
              backgroundColor: theme.surfaceElevated,
            }}
          >
            <img
              src={companion.src}
              alt={companion.name}
              decoding="async"
              className="h-full w-full object-cover"
              style={{ objectPosition: companion.focalPoint }}
            />
          </button>

          <div className="min-w-0 pb-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1
                className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
                style={{ color: theme.textPrimary }}
              >
                KANA
              </h1>
              <span
                className={`rounded-md border px-2 py-0.5 font-mono-num text-[11px] font-bold uppercase tracking-wider ${theme.accentSoft}`}
              >
                Quest Board
              </span>
            </div>

            <p className="mt-1 truncate text-xs font-medium sm:text-sm" style={{ color: theme.textSecondary }}>
              <span className={`mr-1.5 font-mono-num text-xs font-bold ${theme.accentText}`}>
                [{companion.name}]
              </span>
              {speech}
            </p>
          </div>
        </div>

        {/* Right: Level Bar + Compact Controls */}
        <div className="flex flex-col gap-3 lg:min-w-[380px] lg:items-end">
          {/* XP Progress Bar */}
          <div
            className="w-full rounded-xl border px-3.5 py-2.5"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.border,
            }}
          >
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className={`font-mono-num font-bold ${theme.accentText}`}>LVL {levelInfo.level}</span>
                <span className="font-display font-semibold" style={{ color: theme.textPrimary }}>
                  {levelInfo.title}
                </span>
              </div>
              <span className="font-mono-num text-[11px]" style={{ color: theme.textMuted }}>
                {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
              </span>
            </div>

            <div
              className="h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)' }}
            >
              <div
                className={`h-full rounded-full bg-gradient-to-r ${theme.accentBar} transition-[width] duration-300 ease-out`}
                style={{ width: `${Math.max(4, levelInfo.progressPct)}%` }}
              />
            </div>
          </div>

          {/* Stat Chips & Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono-num text-xs font-bold"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
                color: theme.textPrimary,
              }}
              title="Shards earned"
            >
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              {stats.stardust}
            </span>

            <span
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono-num text-xs font-bold"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
                color: theme.textPrimary,
              }}
              title="Daily streak"
            >
              <Flame className="h-3.5 w-3.5 text-rose-400" />
              {stats.streak}d
            </span>

            {/* Theme Swatches */}
            <div
              className="inline-flex items-center gap-1.5 rounded-lg border px-2 py-1.5"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
              }}
            >
              {THEME_LIST.map((t) => {
                const active = t.id === theme.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTheme(t.id)}
                    title={t.name}
                    className={`h-4 w-4 rounded-full bg-gradient-to-br ${t.swatch} transition-transform ${
                      active ? 'scale-115 ring-2 ring-white/80' : 'opacity-65 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenGallery}
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors hover:opacity-90"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
                color: theme.textPrimary,
              }}
            >
              <Image className="h-3.5 w-3.5" />
              Art & Banners
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? 'Mute audio' : 'Enable audio'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors hover:opacity-90"
              style={{
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
                color: soundEnabled ? theme.textPrimary : theme.textMuted,
              }}
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={onQuickAdd}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-display text-xs font-bold transition-colors ${theme.accentSolid}`}
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              New Quest
            </button>
          </div>
        </div>
      </div>
    </header>
  );
});
