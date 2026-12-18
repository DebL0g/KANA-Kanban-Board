import { useEffect, useState } from 'react';
import { Download, ExternalLink, Globe, ShieldAlert } from 'lucide-react';
import { useMagnetic } from '../utils/motion';
import { Modal } from './Modal';
import { PixelArt } from './pixel/Sprite';
import { LANTERN, LANTERN_LIT } from './pixel/sprites';

export const REPO = 'DebL0g/KANA-Kanban-Board';
const RELEASES_URL = `https://github.com/${REPO}/releases/latest`;

type OS = 'windows' | 'linux' | 'mac' | 'mobile';

interface Asset {
  name: string;
  browser_download_url: string;
  size: number;
}

interface DownloadOption {
  os: 'windows' | 'linux';
  label: string;
  detail: string;
  match: (name: string) => boolean;
}

const OPTIONS: DownloadOption[] = [
  { os: 'windows', label: 'Windows installer', detail: '.exe · Windows 10 / 11', match: (n) => n.endsWith('-setup.exe') },
  { os: 'windows', label: 'Windows (MSI)', detail: '.msi · for managed PCs', match: (n) => n.endsWith('.msi') },
  { os: 'linux', label: 'Linux AppImage', detail: 'any distro · chmod +x and run', match: (n) => n.endsWith('.AppImage') },
  { os: 'linux', label: 'Debian / Ubuntu', detail: '.deb package', match: (n) => n.endsWith('.deb') },
  { os: 'linux', label: 'Fedora / openSUSE', detail: '.rpm package', match: (n) => n.endsWith('.rpm') },
];

function detectOS(): OS {
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod/i.test(ua)) return 'mobile';
  if (/Windows/i.test(ua)) return 'windows';
  if (/Mac OS X|Macintosh/i.test(ua)) return 'mac';
  return 'linux';
}

function formatSize(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

interface GetAppModalProps {
  canInstallWeb: boolean;
  onInstallWeb: () => void;
  onClose: () => void;
}

export function GetAppModal({ canInstallWeb, onInstallWeb, onClose }: GetAppModalProps) {
  const [os] = useState(detectOS);
  const [state, setState] = useState<{ status: 'loading' | 'ready' | 'none'; version?: string; assets: Asset[] }>({
    status: 'loading',
    assets: [],
  });

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { signal: ctrl.signal, headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { tag_name?: string; assets?: Asset[] }) =>
        setState({ status: data.assets?.length ? 'ready' : 'none', version: data.tag_name, assets: data.assets ?? [] }),
      )
      .catch((err: unknown) => {
        if ((err as Error).name !== 'AbortError') setState({ status: 'none', assets: [] });
      });
    return () => ctrl.abort();
  }, []);

  const available = OPTIONS.map((o) => ({ ...o, asset: state.assets.find((a) => o.match(a.name)) })).filter((o) => o.asset);
  const primary = available.find((o) => o.os === os);
  const others = available.filter((o) => o !== primary);
  const downloadRef = useMagnetic<HTMLAnchorElement>(0.2, 5);
  // Each row that replaces the skeleton arrives a beat after the one before (handoff stagger).
  const stagger = (i: number) => ({ animationDelay: `${i * 70}ms` });

  return (
    <Modal title="Get KANA" subtitle="Free and open source · your tasks stay on your device" onClose={onClose}>
      <div className="space-y-5">
        <div className="flex items-center gap-4 rounded-md border border-line bg-surface-2 p-4">
          <PixelArt rows={LANTERN} palette={LANTERN_LIT} scale={5} />
          <div>
            <p className="font-display text-base">KANA for desktop</p>
            <p className="text-xs text-ink-2">
              Its own window and taskbar icon, no browser bar, works offline. Built for Windows and Linux.
            </p>
          </div>
        </div>

        {state.status === 'loading' && (
          // Skeleton shaped like the real download buttons, so the content hands off in place.
          <div className="space-y-3" aria-busy="true" aria-label="Finding the latest version">
            <div className="skeleton h-11 rounded-md" />
            <div className="grid gap-1.5 sm:grid-cols-2">
              <div className="skeleton h-12 rounded-md" />
              <div className="skeleton h-12 rounded-md" />
            </div>
            <div className="skeleton h-3 w-48 rounded-sm" />
          </div>
        )}

        {state.status === 'ready' && (
          <div className="space-y-3">
            {primary?.asset ? (
              <a
                ref={downloadRef}
                href={primary.asset.browser_download_url}
                className="btn-accent magnetic handoff-in w-full justify-center py-2.5 text-base"
                style={stagger(0)}
              >
                <Download className="h-5 w-5" />
                Download for {primary.os === 'windows' ? 'Windows' : 'Linux'}
                <span className="font-pixel text-[10px] opacity-80">{formatSize(primary.asset.size)}</span>
              </a>
            ) : (
              os !== 'windows' &&
              os !== 'linux' && (
                <p className="text-xs text-ink-2">
                  There's no desktop build for {os === 'mac' ? 'macOS' : 'phones'} yet. Use the browser install below instead.
                </p>
              )
            )}

            <div className="grid gap-1.5 sm:grid-cols-2">
              {others.map((o, i) => (
                <a
                  key={o.label}
                  href={o.asset!.browser_download_url}
                  className="handoff-in flex items-center gap-2.5 rounded-md border border-line bg-surface-2 px-3 py-2 hover:border-line-strong"
                  style={stagger(i + 1)}
                >
                  <Download className="h-4 w-4 shrink-0 text-muted" />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold">{o.label}</span>
                    <span className="block truncate text-[10px] text-muted">
                      {o.detail} · {formatSize(o.asset!.size)}
                    </span>
                  </span>
                </a>
              ))}
            </div>

            <p className="handoff-in text-[11px] text-muted" style={stagger(others.length + 1)}>
              Version {state.version} ·{' '}
              <a href={RELEASES_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
                all downloads & release notes <ExternalLink className="h-3 w-3" />
              </a>
            </p>

            {(primary?.os === 'windows' || os === 'windows') && (
              <p className="handoff-in flex gap-2 rounded-md border border-line bg-surface-2 p-2.5 text-[11px] text-ink-2" style={stagger(others.length + 2)}>
                <ShieldAlert className="h-4 w-4 shrink-0 text-accent" />
                KANA is a free hobby project, so the installer isn't code-signed. If Windows shows "Windows protected your PC", click
                <b className="font-semibold">More info → Run anyway</b>.
              </p>
            )}
          </div>
        )}

        {state.status === 'none' && (
          <p className="handoff-in text-xs text-ink-2">
            The desktop builds aren't published yet. Check{' '}
            <a href={RELEASES_URL} target="_blank" rel="noreferrer" className="text-accent hover:underline">
              the releases page
            </a>{' '}
            soon, or install it from your browser below.
          </p>
        )}

        <div className="border-t border-line pt-4">
          <p className="mb-2 flex items-center gap-1.5 font-display text-sm">
            <Globe className="h-4 w-4 text-muted" />
            Or install from your browser
          </p>
          {canInstallWeb ? (
            <button type="button" onClick={onInstallWeb} className="btn">
              Install in one click (no download)
            </button>
          ) : (
            <p className="text-[11px] text-muted">
              In Chrome or Edge, use the install icon at the right end of the address bar. On iPhone, tap Share → Add to Home Screen. On
              Android, open the menu → Install app.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
