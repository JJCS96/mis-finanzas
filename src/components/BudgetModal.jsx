import { useState } from 'react'
import { CATEGORIES } from '../hooks/useExpenses'
import { CategoryIcon, PencilIcon } from './icons'

function AmountRow({ icon, label, value, onChange }) {
  return (
    <label className="budget-cat-row">
      <span className="row-cat-icon">
        <CategoryIcon name={icon} size={15} />
      </span>
      <span className="row-cat">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        min="0"
        step="0.01"
        placeholder="$0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

export default function BudgetModal({ budget, customCategories = [], onClose, onSave }) {
  const [mode, setMode] = useState(budget?.mode || 'general')
  const [general, setGeneral] = useState(
    budget?.general != null ? String(budget.general) : '',
  )
  const [amounts, setAmounts] = useState(() => {
    const init = {}
    for (const c of CATEGORIES) {
      init[c.id] = budget?.categories?.[c.id] != null ? String(budget.categories[c.id]) : ''
    }
    for (const c of customCategories) {
      init[c.name] =
        budget?.categories?.[c.name] != null ? String(budget.categories[c.name]) : ''
    }
    return init
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const setAmount = (key) => (value) => setAmounts((prev) => ({ ...prev, [key]: value }))

  const handleSave = async () => {
    if (saving) return
    const generalNum = parseFloat(general) || 0
    const cats = {}
    for (const [k, v] of Object.entries(amounts)) {
      const n = parseFloat(v) || 0
      if (n > 0) cats[k] = n
    }
    if (mode === 'general' && generalNum <= 0) {
      setError('Ingresa un monto máximo para el mes.')
      return
    }
    if (mode === 'category' && Object.keys(cats).length === 0) {
      setError('Define al menos un monto para alguna categoría.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await onSave({ mode, general: generalNum, categories: cats })
    } catch (err) {
      console.error(err)
      setError('No se pudo guardar. Revisa tu conexión o los permisos.')
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <span className="cat-icon">
            <PencilIcon size={20} />
          </span>
          <span className="modal-title">PRESUPUESTO DEL MES</span>
        </div>

        <div className="modal-scroll">
          <div className="budget-modes">
            <button
              type="button"
              className={`budget-mode-btn${mode === 'general' ? ' budget-mode-btn-active' : ''}`}
              onClick={() => setMode('general')}
            >
              GENERAL
            </button>
            <button
              type="button"
              className={`budget-mode-btn${mode === 'category' ? ' budget-mode-btn-active' : ''}`}
              onClick={() => setMode('category')}
            >
              POR CATEGORÍA
            </button>
          </div>

          {mode === 'general' ? (
            <label className="custom-field">
              <span className="date-label">MONTO MÁXIMO</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder="0.00"
                autoFocus
                value={general}
                onChange={(e) => setGeneral(e.target.value)}
              />
            </label>
          ) : (
            <div className="budget-cats">
              {CATEGORIES.map((c) => (
                <AmountRow
                  key={c.id}
                  icon={c.id}
                  label={c.label}
                  value={amounts[c.id] || ''}
                  onChange={setAmount(c.id)}
                />
              ))}
              {customCategories.map((c) => (
                <AmountRow
                  key={c.id}
                  icon={c.icon}
                  label={c.name}
                  value={amounts[c.name] || ''}
                  onChange={setAmount(c.name)}
                />
              ))}
            </div>
          )}

          <p className="budget-hint">
            El monto configurado se mantiene mes a mes; el gasto del mes se recalcula solo.
          </p>

          {error && <p className="modal-error">{error}</p>}
        </div>

        <div className="modal-actions">
          <button className="btn btn-cancel" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-confirm" onClick={handleSave} disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}