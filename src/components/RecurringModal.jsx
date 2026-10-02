import { useState } from 'react'
import { CATEGORIES, resolveCategoryIcon, resolveCategoryLabel } from '../hooks/useExpenses'
import { INCOME_CATEGORIES } from '../hooks/useIncomes'
import { formatMoney } from '../utils/money'
import { CategoryIcon, PencilIcon, RepeatIcon, TrashIcon } from './icons'

function optionsFor(kind, custom) {
  const fixed = kind === 'ingreso' ? INCOME_CATEGORIES : CATEGORIES
  return [...fixed.map((c) => ({ id: c.id, label: c.label })), ...custom.map((c) => ({ id: c.name, label: c.name }))]
}

function labelFor(kind, category, custom) {
  return resolveCategoryLabel(category, kind === 'ingreso' ? INCOME_CATEGORIES : CATEGORIES)
}

function iconFor(kind, category, custom) {
  const fixed = kind === 'ingreso' ? INCOME_CATEGORIES : CATEGORIES
  return resolveCategoryIcon(category, custom, fixed) || 'otros'
}

export default function RecurringModal({
  items = [],
  expenseCustom = [],
  incomeCustom = [],
  onClose,
  onEdit,
  onDelete,
}) {
  const [editingId, setEditingId] = useState(null)
  const [editAmount, setEditAmount] = useState('')
  const [editCategory, setEditCategory] = useState('')
  const [editDay, setEditDay] = useState('')

  const startEdit = (item) => {
    setEditingId(item.id)
    setEditAmount(String(item.amount ?? ''))
    setEditCategory(item.category || '')
    setEditDay(String(item.dayOfMonth ?? ''))
  }

  const cancelEdit = () => setEditingId(null)

  const saveEdit = async (item) => {
    const amount = Number(editAmount)
    const day = Number(editDay)
    if (!amount || amount <= 0 || editCategory === '' || !day || day < 1 || day > 31) return
    await onEdit(item.id, { amount, category: editCategory, dayOfMonth: day })
    setEditingId(null)
  }

  const sorted = [...items].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'gasto' ? -1 : 1
    return (a.dayOfMonth || 0) - (b.dayOfMonth || 0)
  })

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <span className="cat-icon">
            <RepeatIcon size={18} />
          </span>
          <span className="modal-title">RECURRENTES</span>
        </div>

        <div className="modal-scroll">
          <p className="recurring-hint">
            Se generan automáticamente cada mes el día indicado. Para crear uno, marca «Repetir cada mes»
            al registrar un gasto o ingreso.
          </p>

          {sorted.length === 0 ? (
            <p className="ticket-empty">No tienes recurrencias todavía.</p>
          ) : (
            <ul className="recurring-list">
              {sorted.map((item) => {
                const isIngreso = item.kind === 'ingreso'
                const custom = isIngreso ? incomeCustom : expenseCustom
                const isEditing = item.id === editingId
                return (
                  <li key={item.id} className="recurring-item">
                    {isEditing ? (
                      <div className="recurring-edit">
                        <label className="custom-field">
                          <span className="date-label">CATEGORÍA</span>
                          <select
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                          >
                            {optionsFor(item.kind, custom).map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <div className="recurring-edit-grid">
                          <label className="custom-field">
                            <span className="date-label">MONTO</span>
                            <input
                              type="number"
                              inputMode="decimal"
                              min="0"
                              step="0.01"
                              value={editAmount}
                              onChange={(e) => setEditAmount(e.target.value)}
                            />
                          </label>
                          <label className="custom-field">
                            <span className="date-label">DÍA</span>
                            <input
                              type="number"
                              inputMode="numeric"
                              min="1"
                              max="31"
                              value={editDay}
                              onChange={(e) => setEditDay(e.target.value)}
                            />
                          </label>
                        </div>
                        <div className="recurring-edit-actions">
                          <button className="btn btn-cancel" onClick={cancelEdit}>
                            Cancelar
                          </button>
                          <button
                            className="btn btn-confirm"
                            onClick={() => saveEdit(item)}
                            disabled={!editAmount || Number(editAmount) <= 0 || editCategory === '' || !editDay || Number(editDay) < 1 || Number(editDay) > 31}
                          >
                            Guardar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <span className={`row-cat-icon recurring-kind${isIngreso ? ' recurring-kind-ingreso' : ''}`}>
                          <CategoryIcon name={iconFor(item.kind, item.category, custom)} size={15} />
                        </span>
                        <div className="recurring-meta">
                          <span className="row-cat">{labelFor(item.kind, item.category, custom)}</span>
                          <span className="recurring-day">
                            Día {item.dayOfMonth || '—'} · {isIngreso ? 'Ingreso' : 'Gasto'}
                          </span>
                        </div>
                        <span className={`recurring-amount recurring-amount-${item.kind}`}>
                          {formatMoney(Number(item.amount) || 0)}
                        </span>
                        <button
                          className="row-delete"
                          onClick={() => startEdit(item)}
                          aria-label={`Editar ${labelFor(item.kind, item.category, custom)}`}
                        >
                          <PencilIcon size={15} />
                        </button>
                        <button
                          className="row-delete"
                          onClick={() => onDelete(item.id)}
                          aria-label={`Eliminar ${labelFor(item.kind, item.category, custom)}`}
                        >
                          <TrashIcon size={15} />
                        </button>
                      </>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="modal-actions">
          <button className="btn btn-confirm" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}