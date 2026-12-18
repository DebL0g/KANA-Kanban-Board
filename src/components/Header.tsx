import { memo } from 'react';
import { ChevronLeft, ChevronRight, MonitorDown, Palette, Plus, Volume2, VolumeX } from 'lucide-react';
import { ART_GALLERY } from '../data/art';
import { THEME_LIST } from '../data/board';
import type { ArtId, ThemeId } from '../types';
import { useMagnetic, useSquash } from '../utils/motion';
import { SmartImg } from './motion/SmartImg';
import { FallingPetals } from './pixel/PixelDecor';
import { LANTERN, LANTERN_LIT, SAKURA_BRANCH, SAKURA_PALETTE } from './pixel/sprites';
import { PixelArt } from './pixel/Sprite';

interface HeaderProps {
  headerBannerId: ArtId;
  themeId: ThemeId;
  soundEnabled: boolean;
  showGetApp: boolean;
  onGetApp: () => void;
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
  showGetApp,
  onGetApp,
  onToggleSound,
  onSelectTheme,
  onCycleBanner,
  onOpenStudio,
  onNewTask,
}: HeaderProps) {
  const banner = ART_GALLERY[headerBannerId];
  const newTaskRef = useMagnetic<HTMLButtonElement>();
  const getAppRef = useMagnetic<HTMLButtonElement>(0.25, 5);
  const soundSquash = useSquash(soundEnabled);
  const themeSquash = useSquash(themeId);

  return (
    <header className="relative shrink-0">
      <PixelArt
        rows={SAKURA_BRANCH}
        palette={SAKURA_PALETTE}
        scale={3}
        className="pointer-events-none absolute -left-2 -top-2 z-20 hidden sm:block"
      />

      <div className="relative overflow-hidden rounded-xl border border-line bg-surface">
        <SmartImg
          src={banner.src}
          loading="eager"
          fetchPriority="high"
          className={`absolute inset-0 h-full w-full object-cover ${banner.scaleClass ?? ''}`}
          style={{ objectPosition: banner.focalPoint }}
        />
        <div className="header-fade pointer-events-none absolute inset-0" />
        <FallingPetals />

        {/* Lanterns hanging from the top edge, between title and controls */}
        <div className="pointer-events-none absolute left-[38%] top-0 hidden gap-6 lg:flex" aria-hidden="true">
          <div className="lantern-sway flex flex-col items-center">
            <span className="h-2 w-px bg-[var(--wood)]" />
            <PixelArt rows={LANTERN} palette={LANTERN_LIT} scale={3} />
          </div>
          <div className="lantern-sway flex flex-col items-center" style={{ animationDelay: '-1.4s' }}>
            <span className="h-5 w-px bg-[var(--wood)]" />
            <PixelArt rows={LANTERN} palette={LANTERN_LIT} scale={3} />
          </div>
        </div>

        <div className="relative flex flex-col gap-3 px-5 py-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <div className="flex items-baseline gap-3">
              <h1 className="font-display text-4xl leading-none tracking-wide text-ink drop-shadow">KANA</h1>
              <span className="font-display text-sm text-accent">かな · board</span>
            </div>
            <p className="mt-1.5 text-xs text-ink-2">A quiet little Kanban board. Finish tasks, light the town.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-md border border-line bg-surface/85 px-2 py-1.5 sm:flex" role="group" aria-label="Theme">
              {THEME_LIST.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTheme(t.id)}
                  title={`${t.name} — ${t.tagline}`}
                  aria-label={`${t.name} theme`}
                  aria-pressed={t.id === themeId}
                  className={`swatch ${t.id === themeId ? `swatch-active ${themeSquash}` : ''}`}
                  style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }}
                />
              ))}
            </div>

            <div className="flex overflow-hidden rounded-md border border-line bg-surface/85 text-ink-2">
              <button type="button" onClick={() => onCycleBanner(-1)} className="banner-btn" aria-label="Previous banner" title="Previous banner">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={onOpenStudio} className="banner-btn w-auto gap-1.5 border-x border-line px-2.5 text-xs font-semibold" title="Studio: banners, themes, backups">
                <Palette className="h-3.5 w-3.5" />
                Studio
              </button>
              <button type="button" onClick={() => onCycleBanner(1)} className="banner-btn" aria-label="Next banner" title="Next banner">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              className="icon-btn bg-surface/85"
              aria-label={soundEnabled ? 'Mute sounds' : 'Turn sounds on'}
              title={soundEnabled ? 'Mute sounds' : 'Turn sounds on'}
            >
              <span className={`inline-flex ${soundSquash}`}>
                {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </span>
            </button>

            {showGetApp && (
              <button ref={getAppRef} type="button" onClick={onGetApp} className="btn magnetic bg-surface/85" title="Download KANA for desktop">
                <MonitorDown className="h-3.5 w-3.5" />
                Get the app
              </button>
            )}

            <button ref={newTaskRef} type="button" onClick={onNewTask} className="btn-accent magnetic" title="New task (N)">
              <Plus className="h-4 w-4" />
              New task
            </button>
          </div>
        </div>
      </div>
    </header>
  );
});
