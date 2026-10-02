import { CATEGORIES } from '../hooks/useExpenses'
import { formatMoney } from '../utils/money'
import { formatMonthLabel, monthKey, todayStr } from '../utils/dates'
import { CategoryIcon, PencilIcon } from './icons'

const WARN_PCT = 90

function pct(spent, limit) {
  if (!limit || limit <= 0) return 0
  return Math.round((spent / limit) * 100)
}

function Bar({ percent }) {
  const level = percent >= 100 ? 'over' : percent >= WARN_PCT ? 'warn' : 'ok'
  return (
    <div className="budget-bar">
      <div
        className="budget-bar-fill"
        style={{ width: `${Math.min(percent, 100)}%` }}
        data-level={level}
      />
    </div>
  )
}

export default function BudgetSummary({ monthTotal, spentByCategory, budget, customCategories = [], onConfig }) {
  const key = monthKey(todayStr())

  const generalLimit = budget?.mode === 'general' ? Number(budget.general) || 0 : 0
  const generalPct = pct(monthTotal, generalLimit)

  const catRows =
    budget?.mode === 'category'
      ? [
          ...CATEGORIES.map((c) => ({ k: c.id, icon: c.id, label: c.label, limit: Number(budget.categories?.[c.id]) || 0, spendKey: c.id })),
          ...customCategories.map((c) => ({ k: c.id, icon: c.icon, label: c.name, limit: Number(budget.categories?.[c.name]) || 0, spendKey: c.name })),
        ]
          .filter((r) => r.limit > 0)
          .map((r) => {
            const spent = Number(spentByCategory[r.spendKey]) || 0
            return { ...r, spent, percent: pct(spent, r.limit) }
          })
      : []

  return (
    <section className="ticket budget">
      <div className="ticket-edge" aria-hidden="true" />
      <header className="ticket-head">
        <span className="ticket-label">PRESUPUESTO</span>
        <span className="budget-head-right">
          <span className="ticket-date">{formatMonthLabel(key)}</span>
          <button className="budget-edit" onClick={onConfig} aria-label="Configurar presupuesto">
            <PencilIcon size={13} />
            EDITAR
          </button>
        </span>
      </header>
      <div className="ticket-rule" />

      <div className="budget-total-row">
        <span className="row-cat">GASTADO ESTE MES</span>
        <span className="budget-total-amount">{formatMoney(monthTotal)}</span>
      </div>

      {!budget ? (
        <p className="budget-empty">Sin presupuesto configurado. Toca EDITAR para definir uno.</p>
      ) : generalLimit > 0 ? (
        <div className="budget-body">
          <div className="budget-bar-label">
            <span>
              {formatMoney(monthTotal)} de {formatMoney(generalLimit)}
            </span>
            <span>{generalPct}%</span>
          </div>
          <Bar percent={generalPct} />
          {generalPct >= 100 ? (
            <p className="budget-alert budget-alert-over">
              Excediste tu presupuesto del mes ({generalPct}%).
            </p>
          ) : generalPct >= WARN_PCT ? (
            <p className="budget-alert budget-alert-warn">
              Ya gastaste el {generalPct}% de tu presupuesto del mes.
            </p>
          ) : null}
        </div>
      ) : catRows.length > 0 ? (
        <div className="budget-body">
          <div className="budget-cats">
            {catRows.map((r) => (
              <div key={r.k} className="budget-cat">
                <div className="budget-cat-head">
                  <span className="budget-cat-name">
                    <span className="row-cat-icon">
                      <CategoryIcon name={r.icon} size={13} />
                    </span>
                    <span className="row-cat">{r.label}</span>
                  </span>
                  <span className="budget-cat-amount">
                    {formatMoney(r.spent)} / {formatMoney(r.limit)} · {r.percent}%
                  </span>
                </div>
                <Bar percent={r.percent} />
                {r.percent >= 100 ? (
                  <p className="budget-alert budget-alert-over">
                    Excediste tu presupuesto en {r.label}.
                  </p>
                ) : r.percent >= WARN_PCT ? (
                  <p className="budget-alert budget-alert-warn">
                    Ya gastaste el {r.percent}% de tu presupuesto en {r.label}.
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="budget-empty">Define montos por categoría para ver su progreso.</p>
      )}
    </section>
  )
}