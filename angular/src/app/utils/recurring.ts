import type { Recurring } from '../models';
import { monthKey } from './dates';

// Tope de meses atrasados que se generan de una vez
const MAX_PENDING_MONTHS = 12;

function nextMonth(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
}

function daysInMonth(key: string): number {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

export interface PendingMonth {
  month: string; // YYYY-MM
  date: string; // YYYY-MM-DD
}

/**
 * Meses que le faltan por generar a un recurrente hasta `today`. Empieza en el mes
 * siguiente a `lastGenerated` y el mes actual solo cuenta si ya llegó el día del cobro.
 * Si el día no existe en el mes (31 en febrero), usa el último día.
 */
export function pendingRecurringMonths(recurring: Recurring, today: string): PendingMonth[] {
  const current = monthKey(today);
  const todayDay = Number(today.slice(8, 10));
  let month = recurring.lastGenerated ? nextMonth(recurring.lastGenerated) : current;

  const pending: PendingMonth[] = [];
  while (month <= current && pending.length < MAX_PENDING_MONTHS) {
    const day = Math.min(recurring.dayOfMonth || 1, daysInMonth(month));
    if (month === current && todayDay < day) break;
    pending.push({ month, date: `${month}-${String(day).padStart(2, '0')}` });
    month = nextMonth(month);
  }
  return pending;
}

/** Id fijo del movimiento generado: evita duplicados si dos dispositivos lo generan a la vez. */
export function recurringMovementId(recurringId: string, month: string): string {
  return `rec-${recurringId}-${month}`;
}
