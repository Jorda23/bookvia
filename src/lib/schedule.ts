import type { BusinessHour } from './supabase';

export const DAY_NAMES = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

export const MONTH_NAMES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

export function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return `${DAY_NAMES[d.getDay()]} ${d.getDate()} de ${MONTH_NAMES[d.getMonth()]}, ${String(
    d.getHours()
  ).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatTimeOnly(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function parseTime(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Returns the available slot start times (Date) for a given day, based on
 * business hours, service duration, and existing appointments. Interval is 30 min.
 */
export function computeSlots(
  day: Date,
  serviceDurationMinutes: number,
  hours: BusinessHour | undefined,
  appointments: { starts_at: string; ends_at: string; status: string }[],
  now = new Date()
): Date[] {
  if (!hours || hours.closed) return [];

  const openMin = parseTime(hours.open_time);
  const closeMin = parseTime(hours.close_time);
  const interval = 30;
  const slots: Date[] = [];

  for (let start = openMin; start + serviceDurationMinutes <= closeMin; start += interval) {
    const slotStart = new Date(day);
    slotStart.setHours(Math.floor(start / 60), start % 60, 0, 0);
    const slotEnd = new Date(slotStart.getTime() + serviceDurationMinutes * 60000);

    if (slotStart <= now) continue;

    const overlaps = appointments.some((a) => {
      if (a.status !== 'pending' && a.status !== 'confirmed') return false;
      const aStart = new Date(a.starts_at);
      const aEnd = new Date(a.ends_at);
      return slotStart < aEnd && slotEnd > aStart;
    });
    if (!overlaps) slots.push(slotStart);
  }

  return slots;
}

/** Local calendar grid (6 weeks) for the given month view. */
export function monthGrid(view: Date): Date[] {
  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const start = new Date(first);
  start.setDate(1 - first.getDay());
  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    days.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }
  return days;
}
