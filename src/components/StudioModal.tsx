import { useRef, useState } from 'react';
import { Check, Download, RotateCcw, Upload } from 'lucide-react';
import { ART_LIST } from '../data/art';
import { COLUMNS, THEME_LIST } from '../data/board';
import type { ArtId, ColumnId, ThemeId } from '../types';
import { Modal } from './Modal';

interface StudioModalProps {
  themeId: ThemeId;
  headerBannerId: ArtId;
  columnBanners: Record<ColumnId, ArtId>;
  onClose: () => void;
  onSelectTheme: (id: ThemeId) => void;
  onSelectHeaderBanner: (id: ArtId) => void;
  onSelectColumnBanner: (column: ColumnId, id: ArtId) => void;
  onExport: () => void;
  onImport: (json: string) => void;
  onReset: () => void;
}

type Tab = 'header' | ColumnId;

const REPO_CREDITS = 'https://github.com/DebL0g/KANA-Kanban-Board#credits--artwork-disclaimer';

export function StudioModal(props: StudioModalProps) {
  const [tab, setTab] = useState<Tab>('header');
  const fileRef = useRef<HTMLInputElement | null>(null);
  const selected = tab === 'header' ? props.headerBannerId : props.columnBanners[tab];

  function pick(id: ArtId) {
    if (tab === 'header') props.onSelectHeaderBanner(id);
    else props.onSelectColumnBanner(tab, id);
  }

  return (
    <Modal title="Studio" subtitle="Banners, themes and backups" onClose={props.onClose} wide>
      <div className="space-y-6">
        <section>
          <h3 className="mb-2 font-pixel text-[10px] uppercase tracking-wider text-muted">Theme</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {THEME_LIST.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={t.id === props.themeId}
                onClick={() => props.onSelectTheme(t.id)}
                className={`flex items-center gap-2.5 rounded-md border bg-surface-2 p-2.5 text-left ${
                  t.id === props.themeId ? 'border-line-strong' : 'border-line'
                }`}
              >
                <span className="h-8 w-8 shrink-0" style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }} />
                <span className="min-w-0">
                  <span className="block font-display text-sm">{t.name}</span>
                  <span className="block truncate text-[10px] text-muted">{t.tagline}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-muted">Switching theme also swaps in its matching header banner.</p>
        </section>

        <section>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-pixel text-[10px] uppercase tracking-wider text-muted">Banner art</h3>
            <div className="seg" role="tablist" aria-label="Which banner to change">
              {(['header', ...COLUMNS.map((c) => c.id)] as Tab[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={`seg-btn ${tab === t ? 'seg-btn-active' : ''}`}
                >
                  {t === 'header' ? 'Header' : COLUMNS.find((c) => c.id === t)?.title}
                </button>
              ))}
            </div>
          </div>
          <div className="grid max-h-[340px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-5">
            {ART_LIST.map((art) => {
              const active = art.id === selected;
              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => pick(art.id)}
                  aria-pressed={active}
                  className={`relative h-24 overflow-hidden rounded border-2 text-left ${active ? 'border-accent' : 'border-transparent hover:border-line-strong'}`}
                >
                  <img src={art.thumb} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" style={{ objectPosition: art.focalPoint }} />
                  <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent px-2 pb-1.5 pt-4 text-[11px] font-semibold text-white">
                    {art.name}
                  </span>
                  {active && (
                    <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center bg-accent text-accent-ink">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-muted">
            Artwork belongs to its original artists (found on Pinterest and X).{' '}
            <a href={REPO_CREDITS} target="_blank" rel="noreferrer" className="text-accent underline-offset-2 hover:underline">
              Credits & disclaimer
            </a>
          </p>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-surface-2 px-4 py-3">
          <div>
            <h3 className="font-display text-sm">Your data</h3>
            <p className="text-[11px] text-muted">Saved only in this browser. Export a backup to move it elsewhere.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={props.onExport} className="btn">
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            <button type="button" onClick={() => fileRef.current?.click()} className="btn">
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) file.text().then(props.onImport).catch(() => props.onImport(''));
              }}
            />
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset the board to the starter tasks? This deletes all your tasks.')) props.onReset();
              }}
              className="btn hover:border-[#f0566b] hover:text-[#f0566b]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </section>
      </div>
    </Modal>
  );
}
