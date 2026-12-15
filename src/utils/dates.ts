const dayFormatter = new Intl.DateTimeFormat('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' });
const timeFormatter = new Intl.DateTimeFormat('en-ZA', { hour: '2-digit', minute: '2-digit', hour12: false });

export const REMINDER_HOURS = [9, 12, 15, 18, 20] as const;

export function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function endOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function isSameDay(left: Date, right: Date) {
  return left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth() && left.getDate() === right.getDate();
}

export function formatDayLabel(date: Date) {
  const today = startOfDay(new Date());
  if (isSameDay(date, today)) return 'Today';
  if (isSameDay(date, addDays(today, 1))) return 'Tomorrow';
  return dayFormatter.format(date);
}

export function formatTimeLabel(date: Date) {
  return timeFormatter.format(date);
}

export function formatDateTimeLabel(date: Date) {
  return `${formatDayLabel(date)} · ${formatTimeLabel(date)}`;
}

export function dateOnDay(day: Date, hour: number, minute = 0) {
  const next = new Date(day);
  next.setHours(hour, minute, 0, 0);
  return next;
}

/** The next reminder slot that has not passed yet, starting at 09:00. */
export function nextReminderSlot(day: Date, now = new Date()) {
  for (const hour of REMINDER_HOURS) {
    const candidate = dateOnDay(day, hour);
    if (candidate.getTime() > now.getTime()) return candidate;
  }
  return null;
}

export function isPast(value: string | Date, now = new Date()) {
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.getTime() < now.getTime();
}

export function parseAmount(input: string) {
  const cleaned = input.replace(/[^\d.,]/g, '');
  if (!cleaned) return 0;
  const hasComma = cleaned.includes(',');
  const hasDot = cleaned.includes('.');
  let normalized = cleaned;
  if (hasComma && hasDot) {
    normalized = cleaned.replace(/,/g, '');
  } else if (hasComma) {
    normalized = cleaned.replace(/,/g, '.');
  }
  const lastDot = normalized.lastIndexOf('.');
  if (lastDot !== -1) {
    normalized = `${normalized.slice(0, lastDot).replace(/\./g, '')}.${normalized.slice(lastDot + 1)}`;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : 0;
}
