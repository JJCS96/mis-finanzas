import { CATEGORIES, resolveCategoryIcon, resolveCategoryLabel } from '../hooks/useExpenses'
import { INCOME_CATEGORIES } from '../hooks/useIncomes'
import { formatMoney } from '../utils/money'
import { CategoryIcon, TrashIcon } from './icons'

export default function DailyMovements({
  movements = [],
  onDelete,
  customExpenseCategories = [],
  customIncomeCategories = [],
}) {
  const total = movements.reduce(
    (acc, m) => acc + (m.type === 'income' ? Number(m.amount) || 0 : -(Number(m.amount) || 0)),
    0,
  )

  const hasMovements = movements.length > 0

  const resolveIcon = (m) =>
    m.type === 'income'
      ? resolveCategoryIcon(m.category, customIncomeCategories, INCOME_CATEGORIES)
      : resolveCategoryIcon(m.category, customExpenseCategories, CATEGORIES)

  const resolveLabel = (m) =>
    m.type === 'income'
      ? resolveCategoryLabel(m.category, INCOME_CATEGORIES)
      : resolveCategoryLabel(m.category, CATEGORIES)

  return (
    <section className="movements">
      {hasMovements ? (
        <ul className="movements-list">
          {movements.map((m) => {
            const isIncome = m.type === 'income'
            const sign = isIncome ? '+' : '-'
            const label = resolveLabel(m)

            return (
              <li key={m.id} className="movement-item">
                <span className={`movement-icon movement-icon-${isIncome ? 'in' : 'out'}`}>
                  <CategoryIcon name={resolveIcon(m) || 'otros'} size={14} />
                </span>
                <span className="movement-label">{label}</span>
                <span className={`movement-amount movement-amount-${isIncome ? 'in' : 'out'}`}>
                  {sign} {formatMoney(Number(m.amount) || 0)}
                </span>
                <button
                  className="movement-delete"
                  onClick={() => onDelete(m.id, m.type)}
                  aria-label={`Eliminar ${isIncome ? 'ingreso' : 'gasto'} ${label}`}
                  title={`Eliminar ${isIncome ? 'ingreso' : 'gasto'} ${label}`}
                >
                  <TrashIcon size={14} />
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="ticket-empty">No hay movimientos registrados hoy.</p>
      )}

      <div className="movements-total">
        <span>NETO DEL DÍA</span>
        <strong>{formatMoney(total)}</strong>
      </div>
    </section>
  )
}
