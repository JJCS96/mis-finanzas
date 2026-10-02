import { resolveCategoryIcon, resolveCategoryLabel } from '../hooks/useExpenses'
import { toDateStr, todayStr, totalOf } from '../utils/dates'
import { formatMoney } from '../utils/money'
import { CategoryIcon } from './icons'

function weekStart(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`)
  const dow = d.getDay()
  const diff = dow === 0 ? -6 : 1 - dow
  d.setDate(d.getDate() + diff)
  return toDateStr(d)
}

function addDays(dateStr, n) {
  const d = new Date(`${dateStr}T00:00:00`)
  d.setDate(d.getDate() + n)
  return toDateStr(d)
}

function fmtWeek(dateStr) {
  return new Date(`${dateStr}T00:00:00`)
    .toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })
    .toUpperCase()
}

export default function AnalyticsPanel({ expenses = [], customCategories = [], onClose }) {
  const today = todayStr()
  const thisStart = weekStart(today)

  const weeks = []
  for (let i = 0; i < 4; i++) {
    const start = addDays(thisStart, -7 * i)
    const end = addDays(start, 7)
    const items = expenses.filter((e) => e.date >= start && e.date < end)
    weeks.push({ start, total: totalOf(items), items })
  }

  const [thisWeek, lastWeek] = weeks
  const listed = weeks.filter((w) => w.total > 0)

  const byCat = {}
  for (const e of thisWeek.items) {
    byCat[e.category] = (byCat[e.category] || 0) + (Number(e.amount) || 0)
  }
  const topEntry = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0]
  const topTotal = topEntry ? topEntry[1] : 0
  const topPct = thisWeek.total > 0 ? Math.round((topTotal / thisWeek.total) * 100) : 0

  const diffPct =
    lastWeek.total > 0 ? Math.round(((thisWeek.total - lastWeek.total) / lastWeek.total) * 100) : null
  let direction = 'flat'
  if (thisWeek.total > lastWeek.total) direction = 'up'
  else if (thisWeek.total < lastWeek.total) direction = 'down'
  const arrow = direction === 'up' ? '↑' : direction === 'down' ? '↓' : '→'
  const diffLabel =
    diffPct !== null ? `${Math.abs(diffPct)}%` : thisWeek.total > 0 ? '' : '0%'

  const trendWeeks = listed.slice(0, 3).map((w) => w.total)
  let trend = 'flat'
  if (trendWeeks.length >= 3) {
    const [latest, mid, oldest] = trendWeeks
    if (oldest < mid && mid < latest) trend = 'up'
    else if (oldest > mid && mid > latest) trend = 'down'
  }
  const insufficient = trendWeeks.length < 3
  const trendText =
    trend === 'up' ? 'TENDENCIA: ↑ SUBIENDO' : trend === 'down' ? 'TENDENCIA: ↓ BAJANDO' : 'TENDENCIA: → ESTABLE'

  return (
    <div className="analytics-panel">
      <div className="analytics-head">
        <span className="analytics-head-title">ANÁLISIS</span>
        <button type="button" className="history-filters-close" onClick={onClose} aria-label="Cerrar análisis">
          ✕
        </button>
      </div>

      <div className="analytics-block">
        <h3 className="analytics-title">CATEGORÍA CON MÁS GASTO</h3>
        {topEntry ? (
          <>
            <div className="analytics-top">
              <span className="row-cat-icon">
                <CategoryIcon name={resolveCategoryIcon(topEntry[0], customCategories)} size={16} />
              </span>
              <span className="analytics-cat-name">{resolveCategoryLabel(topEntry[0])}</span>
              <span className="analytics-amount">{formatMoney(topTotal)}</span>
            </div>
            <p className="analytics-sub">{topPct}% de tu gasto esta semana</p>
          </>
        ) : (
          <p className="analytics-empty">Sin gastos esta semana.</p>
        )}
      </div>

      <div className="analytics-block">
        <h3 className="analytics-title">COMPARATIVA: ESTA SEMANA VS ANTERIOR</h3>
        <div className="analytics-row">
          <span>Semana anterior</span>
          <span>{formatMoney(lastWeek.total)}</span>
        </div>
        <div className="analytics-row">
          <span>Esta semana</span>
          <span>{formatMoney(thisWeek.total)}</span>
        </div>
        <p className={`analytics-diff analytics-diff-${direction}`}>
          {arrow} {diffLabel} vs la semana anterior
        </p>
      </div>

      <div className="analytics-block">
        <h3 className="analytics-title">TENDENCIA: ÚLTIMAS 4 SEMANAS</h3>
        {listed.length === 0 ? (
          <p className="analytics-empty">Sin gastos en las últimas semanas.</p>
        ) : (
          <>
            {listed.map((w) => (
              <div className="analytics-row" key={w.start}>
                <span>{fmtWeek(w.start)}</span>
                <span>{formatMoney(w.total)}</span>
              </div>
            ))}
            {insufficient ? (
              <p className="analytics-empty">Aún no hay suficiente historial para ver una tendencia.</p>
            ) : (
              <p className={`analytics-trend analytics-trend-${trend}`}>{trendText}</p>
            )}
          </>
        )}
      </div>
    </div>
  )
}