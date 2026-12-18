import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useSquash } from '../../utils/motion';

export interface SegOption<T extends string> {
  id: T;
  label: ReactNode;
}

interface SegmentedProps<T extends string> {
  options: SegOption<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  /** "tabs" gives tab semantics (Studio); default is a toggle-button group. */
  kind?: 'group' | 'tabs';
  className?: string;
  buttonClassName?: string;
}

/**
 * Segmented control whose highlight pill glides to the tapped option and squashes a little
 * on arrival, instead of jumping.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  kind = 'group',
  className = '',
  buttonClassName = '',
}: SegmentedProps<T>) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const [ready, setReady] = useState(false);
  const squash = useSquash(value);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const measure = () => {
      const btn = wrap.querySelector<HTMLElement>(`[data-seg="${value}"]`);
      if (btn) setPill({ x: btn.offsetLeft, w: btn.offsetWidth });
    };
    measure();
    // Re-measure when the control resizes (window resize, fonts finishing loading…).
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [value, options.length]);

  // Only animate after the first placement, so the pill doesn't fly in on page load.
  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div ref={wrapRef} className={`seg relative ${className}`} role={kind === 'tabs' ? 'tablist' : 'group'} aria-label={ariaLabel}>
      {pill && (
        <span
          aria-hidden="true"
          className={`seg-pill ${ready ? 'seg-pill-glide' : ''} ${squash}`}
          style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
        />
      )}
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            data-seg={o.id}
            role={kind === 'tabs' ? 'tab' : undefined}
            aria-selected={kind === 'tabs' ? active : undefined}
            aria-pressed={kind === 'group' ? active : undefined}
            onClick={() => onChange(o.id)}
            className={`seg-btn ${active ? 'seg-btn-on' : ''} ${buttonClassName}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
