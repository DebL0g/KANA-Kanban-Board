import { memo } from 'react';

export interface Toast {
  id: number;
  text: string;
  subtext?: string;
  tone: 'info' | 'done' | 'delete';
  action?: { label: string; run: () => void };
}

const TONE_BORDER: Record<Toast['tone'], string> = {
  info: 'var(--border-strong)',
  done: '#6fd08c',
  delete: '#f0566b',
};

export const Toasts = memo(function Toasts({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-2" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast-in pointer-events-auto flex items-center gap-3 rounded-md border-l-4 border border-line bg-surface-2 px-3.5 py-2.5 shadow-lg"
          style={{ borderLeftColor: TONE_BORDER[t.tone] }}
        >
          <div className="min-w-0">
            <p className="text-xs font-bold">{t.text}</p>
            {t.subtext && <p className="max-w-[220px] truncate text-[11px] text-muted">{t.subtext}</p>}
          </div>
          {t.action && (
            <button
              type="button"
              onClick={() => {
                t.action?.run();
                onDismiss(t.id);
              }}
              className="rounded px-2 py-1 font-pixel text-[10px] uppercase text-accent hover:bg-accent-soft"
            >
              {t.action.label}
            </button>
          )}
        </div>
      ))}
    </div>
  );
});
