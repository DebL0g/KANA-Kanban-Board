import { memo } from 'react';
import { ChevronLeft, ChevronRight, Download, Image, Plus, Volume2, VolumeX } from 'lucide-react';
import { ART_GALLERY } from '../data/art';
import { THEME_LIST } from '../data/board';
import type { ArtId, ThemeId } from '../types';
import { FallingPetals } from './pixel/PixelDecor';
import { LANTERN, LANTERN_LIT, SAKURA_BRANCH, SAKURA_PALETTE } from './pixel/sprites';
import { PixelArt } from './pixel/Sprite';

interface HeaderProps {
  headerBannerId: ArtId;
  themeId: ThemeId;
  soundEnabled: boolean;
  canInstall: boolean;
  onInstall: () => void;
  onToggleSound: () => void;
  onSelectTheme: (id: ThemeId) => void;
  onCycleBanner: (dir: -1 | 1) => void;
  onOpenStudio: () => void;
  onNewTask: () => void;
}

export const Header = memo(function Header({
  headerBannerId,
  themeId,
  soundEnabled,
  canInstall,
  onInstall,
  onToggleSound,
  onSelectTheme,
  onCycleBanner,
  onOpenStudio,
  onNewTask,
}: HeaderProps) {
  const banner = ART_GALLERY[headerBannerId];

  return (
    <header className="relative">
      {/* Pixel sakura branch hanging over the top-left corner */}
      <PixelArt
        rows={SAKURA_BRANCH}
        palette={SAKURA_PALETTE}
        scale={4}
        className="pointer-events-none absolute -left-3 -top-3 z-20 hidden sm:block"
      />
      {/* Two lanterns hanging from the top-right */}
      <div className="pointer-events-none absolute right-10 top-0 z-20 hidden gap-5 md:flex" aria-hidden="true">
        <div className="lantern-sway flex flex-col items-center">
          <span className="h-4 w-px bg-[var(--wood)]" />
          <PixelArt rows={LANTERN} palette={LANTERN_LIT} scale={3} />
        </div>
        <div className="lantern-sway flex flex-col items-center" style={{ animationDelay: '-1.4s' }}>
          <span className="h-8 w-px bg-[var(--wood)]" />
          <PixelArt rows={LANTERN} palette={LANTERN_LIT} scale={3} />
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-line bg-surface">
        <div className="relative h-40 w-full overflow-hidden sm:h-52">
          <img
            src={banner.src}
            alt=""
            decoding="async"
            fetchPriority="high"
            className={`h-full w-full object-cover ${banner.scaleClass ?? ''}`}
            style={{ objectPosition: banner.focalPoint }}
          />
          <div className="banner-fade pointer-events-none absolute inset-0" />
          <FallingPetals />

          <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
            <span className="hidden rounded bg-black/55 px-2 py-1 font-pixel text-[10px] uppercase tracking-wide text-white/85 sm:inline-block">
              {banner.name}
            </span>
            <div className="flex overflow-hidden rounded border border-white/15 bg-black/55 text-white">
              <button type="button" onClick={() => onCycleBanner(-1)} className="banner-btn" aria-label="Previous banner">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => onCycleBanner(1)} className="banner-btn border-l border-white/15" aria-label="Next banner">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 px-5 pb-4 pt-3 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-baseline gap-3">
              <h1 className="font-display text-4xl leading-none tracking-wide">KANA</h1>
              <span className="font-display text-sm text-accent">かな · board</span>
            </div>
            <p className="mt-1.5 text-xs text-muted sm:text-sm">A quiet little Kanban board. Finish tasks, light the town.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-md border border-line bg-surface-2 px-2 py-1.5" role="group" aria-label="Theme">
              {THEME_LIST.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTheme(t.id)}
                  title={`${t.name} — ${t.tagline}`}
                  aria-label={`${t.name} theme`}
                  aria-pressed={t.id === themeId}
                  className={`swatch ${t.id === themeId ? 'swatch-active' : ''}`}
                  style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }}
                />
              ))}
            </div>

            <button type="button" onClick={onOpenStudio} className="btn">
              <Image className="h-3.5 w-3.5" />
              Studio
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="icon-btn"
              aria-label={soundEnabled ? 'Mute sounds' : 'Turn sounds on'}
              title={soundEnabled ? 'Mute sounds' : 'Turn sounds on'}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            {canInstall && (
              <button type="button" onClick={onInstall} className="btn" title="Install KANA as an app">
                <Download className="h-3.5 w-3.5" />
                Install
              </button>
            )}

            <button type="button" onClick={onNewTask} className="btn-accent">
              <Plus className="h-4 w-4" />
              New task
            </button>
          </div>
        </div>
      </div>
    </header>
  );
});
