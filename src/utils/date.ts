const DAY_MS = 86_400_000;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function toISODateLocal(date: Date): string {
  return `${String(date.getFullYear()).padStart(4, '0')}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO(): string {
  return toISODateLocal(new Date());
}

export function parseISODateLocal(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Data inválida.');
  const [year, month, day] = value.split('-').map(Number) as [number, number, number];
  if (year < 1 || year > 9999) throw new Error('Data inválida.');
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(12, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new Error('Data inválida.');
  }
  return date;
}

export function addDaysISO(value: string, days: number): string {
  if (!Number.isSafeInteger(days)) throw new Error('Intervalo inválido.');
  const date = parseISODateLocal(value);
  date.setDate(date.getDate() + days);
  const result = toISODateLocal(date);
  parseISODateLocal(result);
  return result;
}

export function formatDateBR(value: string): string {
  const [year, month, day] = value.split('-');
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

export function parseDateBR(value: string): string | null {
  const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  try {
    parseISODateLocal(iso);
    return iso;
  } catch {
    return null;
  }
}

export function maskDateBR(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function utcCalendarMs(value: string): number {
  const local = parseISODateLocal(value);
  const utc = new Date(0);
  utc.setUTCFullYear(local.getFullYear(), local.getMonth(), local.getDate());
  utc.setUTCHours(0, 0, 0, 0);
  return utc.getTime();
}

export function daysBetween(startISO: string, endISO: string): number {
  return Math.round((utcCalendarMs(endISO) - utcCalendarMs(startISO)) / DAY_MS);
}

export function hatchingProgress(startDate: string, expectedDate: string): {
  elapsed: number;
  remaining: number;
  percentage: number;
  dueToday: boolean;
  overdue: boolean;
} {
  const today = todayISO();
  const elapsed = Math.max(0, Math.min(21, daysBetween(startDate, today)));
  const rawRemaining = daysBetween(today, expectedDate);
  return {
    elapsed,
    remaining: Math.max(0, rawRemaining),
    percentage: Math.min(100, Math.max(0, Math.round((elapsed / 21) * 100))),
    dueToday: rawRemaining === 0,
    overdue: rawRemaining < 0,
  };
}

export function notificationTimesForDate(expectedDate: string): Date[] {
  const base = parseISODateLocal(expectedDate);
  const times: Date[] = [];
  for (let hour = 0; hour < 24; hour += 2) {
    times.push(new Date(base.getFullYear(), base.getMonth(), base.getDate(), hour, 0, 0, 0));
  }
  return times;
}
