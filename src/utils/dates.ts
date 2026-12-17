const DAY_MS = 86_400_000;

export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isDateKey(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parseDateKey(value).getTime());
}

export function addDays(d: Date, days: number): Date {
  const next = new Date(d);
  next.setDate(next.getDate() + days);
  return next;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Monday 00:00 of the week containing `d`. */
export function startOfWeek(d: Date): Date {
  const day = startOfDay(d);
  const offset = (day.getDay() + 6) % 7;
  return addDays(day, -offset);
}

/** Whole days from today until `key` (negative = in the past). */
export function daysUntil(key: string, now = new Date()): number {
  return Math.round((parseDateKey(key).getTime() - startOfDay(now).getTime()) / DAY_MS);
}

export type DueStatus = 'overdue' | 'today' | 'soon' | 'later';

export function dueStatus(key: string, now = new Date()): DueStatus {
  const diff = daysUntil(key, now);
  if (diff < 0) return 'overdue';
  if (diff === 0) return 'today';
  if (diff <= 2) return 'soon';
  return 'later';
}

export function formatDue(key: string, now = new Date()): string {
  const diff = daysUntil(key, now);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff < 0) return `${-diff}d overdue`;
  if (diff < 7) return parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short' });
  return parseDateKey(key).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
