import { monthKey } from './dates'

// Tope de meses atrasados que se generan de una vez (por si la app no se abre en mucho tiempo).
const MAX_PENDING_MONTHS = 12

function nextMonth(key) {
  const [y, m] = key.split('-').map(Number)
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`
}

function daysInMonth(key) {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

/**
 * Meses que le faltan por generar a un movimiento recurrente hasta `today`.
 *
 * Empieza en el mes siguiente a `lastGenerated` (el mes de creación ya lo registra
 * el propio formulario) y llega hasta el mes actual, que solo se incluye si ya llegó
 * el día del cobro. Si el día no existe en el mes (p. ej. 31 en febrero), usa el último.
 *
 * @returns {Array<{ month: string, date: string }>} p. ej. [{ month: '2026-09', date: '2026-09-15' }]
 */
export function pendingRecurringMonths(recurring, today) {
  const current = monthKey(today)
  const todayDay = Number(today.slice(8, 10))
  let month = recurring.lastGenerated ? nextMonth(recurring.lastGenerated) : current

  const pending = []
  while (month <= current && pending.length < MAX_PENDING_MONTHS) {
    const day = Math.min(recurring.dayOfMonth || 1, daysInMonth(month))
    if (month === current && todayDay < day) break
    pending.push({ month, date: `${month}-${String(day).padStart(2, '0')}` })
    month = nextMonth(month)
  }
  return pending
}

/** Id fijo del movimiento generado: evita duplicados si dos dispositivos lo generan a la vez. */
export function recurringMovementId(recurringId, month) {
  return `rec-${recurringId}-${month}`
}
