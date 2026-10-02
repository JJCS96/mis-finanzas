import { CATEGORIES, resolveCategoryIcon, resolveCategoryLabel } from '../hooks/useExpenses'
import { formatMoney } from '../utils/money'
import { CategoryIcon, RepeatIcon, TrashIcon } from './icons'

function getTone(type) {
  return type === 'income' ? 'ingreso' : 'gasto'
}

function getAmountSign(amount, type) {
  const isIncome = type === 'income'
  return isIncome ? `+ ${formatMoney(Number(amount) || 0)}` : `- ${formatMoney(Number(amount) || 0)}`
}

export function ExpenseRow({ expense, onDelete, customCategories = [], fixedCategories = CATEGORIES, tone: rowTone = 'gasto' }) {
  const icon = resolveCategoryIcon(expense.category, customCategories, fixedCategories) || 'otros'
  const tone = expense.type === 'income' ? 'ingreso' : 'gasto'
  return (
    <li className="expense-row">
      <span className="row-cat-icon">
        <CategoryIcon name={icon} size={15} />
      </span>
      <span className="row-cat">{resolveCategoryLabel(expense.category, fixedCategories)}</span>
      {expense.recurringId && (
        <span className="row-recurring" title="Recurrente">
          <RepeatIcon size={13} />
        </span>
      )}
      <span className="row-leader" aria-hidden="true" />
      <span className={`row-amount row-amount-${tone}`}>{getAmountSign(expense.amount, expense.type)}</span>
      <button
        className="row-delete"
        onClick={() => onDelete(expense.id, expense.type)}
        aria-label={`Eliminar ${tone === 'ingreso' ? 'ingreso' : 'gasto'} ${resolveCategoryLabel(expense.category, fixedCategories)}`}
      >
        <TrashIcon size={16} />
      </button>
    </li>
  )
}

export default function DailyTicket({
  date,
  expenses,
  onDelete,
  customCategories = [],
  fixedCategories = CATEGORIES,
  emptyText = 'Sin gastos registrados hoy.',
  tone: defaultTone = 'gasto',
}) {
  const total = expenses.reduce(
    (acc, e) => acc + (e.type === 'income' ? Number(e.amount) || 0 : -(Number(e.amount) || 0)),
    0,
  )

  const ticketTone = total > 0 ? 'ingreso' : total < 0 ? 'gasto' : defaultTone

  return (
    <section className="ticket">
      <div className="ticket-edge" aria-hidden="true" />
      <header className="ticket-head">
        <span className="ticket-label">TICKET</span>
        <span className="ticket-date">{date}</span>
      </header>
      <div className="ticket-rule" />

      {expenses.length === 0 ? (
        <p className="ticket-empty">{emptyText}</p>
      ) : (
        <ul className="ticket-list">
          {expenses.map((e) => (
            <ExpenseRow
              key={e.id}
              expense={e}
              onDelete={onDelete}
              customCategories={customCategories}
              fixedCategories={fixedCategories}
            />
          ))}
        </ul>
      )}

      <div className="ticket-total">
        <span>TOTAL</span>
        <span className={`ticket-total-amount ticket-total-${ticketTone}`}>
          {formatMoney(total)}
        </span>
      </div>
    </section>
  )
}
