export function todayStr() {
  return toDateStr(new Date())
}

export function toDateStr(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatDateLabel(iso) {
  const d = new Date(`${iso}T00:00:00`)
  const isToday = iso === todayStr()
  if (isToday) return 'HOY'
  return d
    .toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    .toUpperCase()
}

export function formatDateShort(iso) {
  const d = new Date(`${iso}T00:00:00`)
  return d
    .toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
    .toUpperCase()
}

export function groupByDate(expenses) {
  const groups = {}
  for (const e of expenses) {
    if (!groups[e.date]) groups[e.date] = []
    groups[e.date].push(e)
  }
  return groups
}

export function totalOf(list) {
  return list.reduce((acc, e) => acc + (Number(e.amount) || 0), 0)
}

export function monthKey(iso = todayStr()) {
  return iso.slice(0, 7)
}

export function formatMonthLabel(key) {
  const [y, m] = key.split('-')
  const d = new Date(Number(y), Number(m) - 1, 1)
  return d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase()
}