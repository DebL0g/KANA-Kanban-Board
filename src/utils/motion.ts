import { useEffect, useRef, useState } from 'react';

/** Small motion helpers that make the UI feel physical. All of them stand down for reduced motion. */

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function hasFinePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

/**
 * Where the last pointer press happened. Dialogs and menus use it to grow out of the
 * spot that opened them (origin-aware motion).
 */
export const lastPointer = { x: 0, y: 0, time: -Infinity };
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointerdown',
    (e) => {
      lastPointer.x = e.clientX;
      lastPointer.y = e.clientY;
      lastPointer.time = performance.now();
    },
    { capture: true, passive: true },
  );
}

/** True if the last press was recent enough to have caused whatever is opening now. */
export function recentPointer(ms = 1000): boolean {
  return performance.now() - lastPointer.time < ms;
}

/**
 * Toggle squash: returns a class that replays a squash-and-stretch animation every time
 * `value` changes (but not on first render). Alternating two class names restarts the animation.
 */
export function useSquash(value: unknown): string {
  const [prev, setPrev] = useState(value);
  const [count, setCount] = useState(0);
  if (prev !== value) {
    // React's supported "adjust state while rendering" pattern: no extra effect, StrictMode-safe.
    setPrev(value);
    setCount(count + 1);
  }
  if (count === 0) return '';
  return count % 2 === 1 ? 'squash-a' : 'squash-b';
}

/**
 * Magnetic button: the element leans toward the cursor when it comes close, then springs back.
 * Writes --mag-x / --mag-y; the .magnetic CSS class turns them into movement.
 */
export function useMagnetic<T extends HTMLElement>(strength = 0.35, max = 7, reach = 36) {
  // A callback ref (stored in state) so it also works for buttons that appear later.
  const [el, setEl] = useState<T | null>(null);

  useEffect(() => {
    if (!el || prefersReducedMotion() || !hasFinePointer()) return;
    let frame = 0;
    let active = false;

    const set = (x: number, y: number) => {
      el.style.setProperty('--mag-x', `${x}px`);
      el.style.setProperty('--mag-y', `${y}px`);
    };

    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const near = Math.abs(dx) < r.width / 2 + reach && Math.abs(dy) < r.height / 2 + reach;
        if (near) {
          active = true;
          set(clamp(dx * strength, max), clamp(dy * strength, max));
        } else if (active) {
          active = false;
          set(0, 0);
        }
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, [el, strength, max, reach]);

  return setEl;
}

/**
 * Velocity tilt: rotates an element by how fast the pointer is moving sideways, like a card
 * swinging as you carry it, then settles back to a resting tilt when the pointer stops.
 */
export function useVelocityTilt<T extends HTMLElement>(rest = 1.5, maxTilt = 12) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.rotate = `${rest}deg`;
    if (prefersReducedMotion()) return;

    let lastX: number | null = null;
    let lastT = 0;
    let target = rest;
    let current = rest;
    let frame = 0;

    const track = (x: number) => {
      const now = performance.now();
      if (lastX !== null) {
        const dt = Math.max(8, now - lastT);
        const vx = (x - lastX) / dt; // px per ms
        target = rest + clamp(vx * 9, maxTilt);
      }
      lastX = x;
      lastT = now;
    };
    const onPointer = (e: PointerEvent) => track(e.clientX);
    const onTouch = (e: TouchEvent) => e.touches[0] && track(e.touches[0].clientX);

    const tick = () => {
      // Ease toward the target, and let the target relax back to rest when the pointer stops.
      target += (rest - target) * 0.08;
      current += (target - current) * 0.22;
      el.style.rotate = `${current.toFixed(2)}deg`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('touchmove', onTouch);
    };
  }, [rest, maxTilt]);

  return ref;
}

/**
 * Keeps something mounted long enough to play an exit animation.
 * Returns whether to render it and whether it is on its way out.
 */
export function usePresence(open: boolean, exitMs = 150) {
  const [mounted, setMounted] = useState(open);
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) setMounted(true);
  }

  useEffect(() => {
    if (open || !mounted) return;
    const ms = prefersReducedMotion() ? 0 : exitMs;
    const timer = window.setTimeout(() => setMounted(false), ms);
    return () => window.clearTimeout(timer);
  }, [open, mounted, exitMs]);

  return { mounted, closing: mounted && !open };
}
