import { useRef, useState } from 'react';
import { Check, Download, Palette, RotateCcw, Upload, X } from 'lucide-react';
import { ART_LIST, COLUMNS, THEME_LIST } from '../data/artAndThemes';
import type { ArtId, BoardTheme, ColumnId, PlayerStats, ThemeId } from '../types';
import { getLevelInfo } from '../utils/game';

interface CompanionModalProps {
  open: boolean;
  theme: BoardTheme;
  companionId: ArtId;
  headerBannerId: ArtId;
  columnBanners: Record<ColumnId, ArtId>;
  stats: PlayerStats;
  onClose: () => void;
  onSelectCompanion: (id: ArtId) => void;
  onSelectHeaderBanner: (id: ArtId) => void;
  onSelectColumnBanner: (columnId: ColumnId, artId: ArtId) => void;
  onSelectTheme: (id: ThemeId) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => void;
  onResetDemo: () => void;
}

type StudioTab = 'header' | 'columns' | 'avatar';

export function CompanionModal({
  open,
  theme,
  companionId,
  headerBannerId,
  columnBanners,
  stats,
  onClose,
  onSelectCompanion,
  onSelectHeaderBanner,
  onSelectColumnBanner,
  onSelectTheme,
  onExportBackup,
  onImportBackup,
  onResetDemo,
}: CompanionModalProps) {
  const [tab, setTab] = useState<StudioTab>('header');
  const [activeColumn, setActiveColumn] = useState<ColumnId>('todo');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const levelInfo = getLevelInfo(stats.xp);
  const selectedArtId =
    tab === 'header' ? headerBannerId : tab === 'columns' ? columnBanners[activeColumn] : companionId;

  function handlePickArt(id: ArtId) {
    if (tab === 'header') {
      onSelectHeaderBanner(id);
    } else if (tab === 'columns') {
      onSelectColumnBanner(activeColumn, id);
    } else {
      onSelectCompanion(id);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border p-6 shadow-2xl"
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.border,
          color: theme.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold">Art & Banner Studio</h2>
            <p className="text-xs" style={{ color: theme.textMuted }}>
              Customize your main header banner, column headers, avatar, and theme ({ART_LIST.length} artworks)
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border"
            style={{ borderColor: theme.border, color: theme.textMuted }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex rounded-xl border p-1"
            style={{ backgroundColor: theme.surfaceElevated, borderColor: theme.border }}
          >
            {(
              [
                { id: 'header', label: 'Header Banner' },
                { id: 'columns', label: 'Column Banners' },
                { id: 'avatar', label: 'Avatar' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3 py-1.5 font-display text-xs font-semibold transition-colors ${
                  tab === t.id ? theme.accentSolid : ''
                }`}
                style={tab === t.id ? undefined : { color: theme.textSecondary }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'columns' && (
            <div className="flex items-center gap-1.5">
              {COLUMNS.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setActiveColumn(col.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    activeColumn === col.id ? theme.accentSoft : ''
                  }`}
                  style={
                    activeColumn === col.id
                      ? undefined
                      : { backgroundColor: theme.surfaceElevated, borderColor: theme.border, color: theme.textSecondary }
                  }
                >
                  {col.title}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Artwork Grid */}
        <div className="mb-6 grid max-h-[360px] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
          {ART_LIST.map((art) => {
            const selected = art.id === selectedArtId;
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => handlePickArt(art.id)}
                className={`group relative overflow-hidden rounded-xl border-2 text-left transition-colors ${
                  selected ? 'border-sky-400' : 'border-transparent hover:border-slate-500'
                }`}
              >
                <div className="relative h-28 w-full overflow-hidden">
                  <img
                    src={art.src}
                    alt={art.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                    style={{ objectPosition: art.focalPoint }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  {selected && (
                    <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-sky-400 text-slate-950">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-2 text-white">
                    <p className="truncate font-display text-xs font-bold leading-tight">{art.name}</p>
                    <p className="truncate text-[10px] text-slate-300">{art.subtitle}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Themes */}
        <div className="mb-5">
          <h3 className="mb-2 flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider" style={{ color: theme.textMuted }}>
            <Palette className="h-3.5 w-3.5" />
            Theme
          </h3>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {THEME_LIST.map((t) => {
              const active = t.id === theme.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTheme(t.id)}
                  className="flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    borderColor: active ? theme.borderHover : theme.border,
                  }}
                >
                  <span className={`h-8 w-8 shrink-0 rounded-lg bg-gradient-to-br ${t.swatch}`} />
                  <div className="min-w-0">
                    <p className="truncate font-display text-xs font-bold">{t.name}</p>
                    <p className="truncate text-[10px]" style={{ color: theme.textMuted }}>
                      {t.tagline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stats & Reset */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs"
          style={{ backgroundColor: theme.surfaceElevated, borderColor: theme.border }}
        >
          <div className="flex flex-wrap items-center gap-4 font-mono-num" style={{ color: theme.textSecondary }}>
            <span>
              LVL {levelInfo.level} · <strong>{levelInfo.title}</strong>
            </span>
            <span>XP: {stats.xp}</span>
            <span>Cleared: {stats.completedCount}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors hover:opacity-90"
              style={{ borderColor: theme.border, color: theme.textSecondary }}
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors hover:opacity-90"
              style={{ borderColor: theme.border, color: theme.textSecondary }}
            >
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                file.text().then(onImportBackup).catch(() => {});
                e.target.value = '';
              }}
            />

            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors hover:border-rose-400 hover:text-rose-400"
              style={{ borderColor: theme.border, color: theme.textMuted }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Board
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
