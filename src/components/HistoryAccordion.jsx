import { useState } from 'react'
import { CATEGORIES } from '../hooks/useExpenses'
import { formatDateShort, groupByDate, totalOf } from '../utils/dates'
import { formatMoney } from '../utils/money'
import DailyTicket from './DailyTicket'
import { ChevronIcon } from './icons'

function groupByType(movements) {
  const byType = { expense: [], income: [] }
  for (const m of movements) {
    if (m.type && byType[m.type]) byType[m.type].push(m)
    else if (!m.type) byType.expense.push(m) // fallback legacy
  }
  return byType
}

export default function HistoryAccordion({
  movements,
  groups,
  onDelete,
  customCategories = [],
  fixedCategories = CATEGORIES,
  emptyText = 'Aún no hay gastos anteriores.',
  noMatchText = 'Ningún gasto coincide con los filtros.',
  ticketEmptyText = 'Sin gastos registrados.',
  tone = 'gasto',
  filters,
  forceOpen = false,
}) {
  const [open, setOpen] = useState(false)

  const expanded = forceOpen || open

  let all, filtered

  if (movements && movements.length > 0) {
    const byType = groupByType(movements)
    all = [...byType.expense, ...byType.income]
  } else {
    all = groups ? Object.values(groups).flat() : []
  }

  const hasFilters = Object.values(filters).some((v) => v !== '')
  const search = filters.search.trim().toLowerCase()
  const typeFilter = filters.type
  const categoryFilter = filters.category

  filtered = hasFilters
    ? all.filter((e) => {
        const matchesType = typeFilter ? e.type === typeFilter || typeFilter === 'all' : true
        if (!matchesType) return false
        const catMatch = categoryFilter ? e.category === categoryFilter : true
        if (!catMatch) return false
        if (search && !e.category.toLowerCase().includes(search)) return false
        if (filters.dateFrom && e.date < filters.dateFrom) return false
        if (filters.dateTo && e.date > filters.dateTo) return false
        const amt = Number(e.amount) || 0
        if (filters.amountMin !== '' && amt < Number(filters.amountMin)) return false
        if (filters.amountMax !== '' && amt > Number(filters.amountMax)) return false
        return true
      })
    : all

  const filteredGroups = groupByDate(filtered)
  const filteredDates = Object.keys(filteredGroups).sort((a, b) => (a < b ? 1 : -1))
  const filteredTotal = totalOf(filtered)

  const totalAll = filteredGroups ? totalOf(Object.values(filteredGroups).flat()) : 0

  return (
    <section className="history">
      {!forceOpen && (
        <button className="history-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <span className="history-label">
            VER HISTORIAL COMPLETO
            <span className="history-meta">
              {all.length} {all.length === 1 ? 'día' : 'días'} · {formatMoney(totalAll)}
            </span>
          </span>
          <ChevronIcon size={18} open={open} />
        </button>
      )}

      {expanded && (
        <div className="history-body">
          {all.length === 0 ? (
            <p className="ticket-empty">{emptyText}</p>
          ) : filteredDates.length === 0 ? (
            <p className="ticket-empty">{noMatchText}</p>
          ) : (
            <>
              {hasFilters && (
                <p className="history-count">
                  {filtered.length} resultado{filtered.length === 1 ? '' : 's'} ·{' '}
                  {formatMoney(filteredTotal)}
                </p>
              )}
              {filteredDates.map((d) => (
                <DailyTicket
                  key={d}
                  date={formatDateShort(d)}
                  expenses={filteredGroups[d]}
                  onDelete={onDelete}
                  customCategories={customCategories}
                  fixedCategories={fixedCategories}
                  emptyText={ticketEmptyText}
                  tone={tone}
                />
              ))}
            </>
          )}
        </div>
      )}
    </section>
  )
}