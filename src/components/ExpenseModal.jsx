import { useState } from 'react'
import { todayStr } from '../utils/dates'
import { CATEGORIES, resolveCategoryLabel } from '../hooks/useExpenses'
import { CUSTOM_ICONS, CategoryIcon, PlusIcon } from './icons'
import LoadingOverlay from './LoadingOverlay'

const CREATE_SENTINEL = '__custom__'

function NumPad({ value, onKey }) {
  const keys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['.', '0', 'back'],
  ]
  return (
    <div className="numpad">
      {keys.flat().map((k) => (
        <button
          key={k}
          type="button"
          className={`numpad-key${k === 'back' ? ' numpad-back' : ''}`}
          onClick={() => onKey(k)}
        >
          {k === 'back' ? '⌫' : k}
        </button>
      ))}
    </div>
  )
}

export default function ExpenseModal({
  category,
  customCategories = [],
  fixedCategories = CATEGORIES,
  itemKind = 'gasto',
  onClose,
  onToast,
  addItem,
  addCategoryWithItem,
  onRecurring,
}) {
  const [value, setValue] = useState('0')
  const [date, setDate] = useState(todayStr())
  const [recurring, setRecurring] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [customName, setCustomName] = useState('')
  const [selectedIcon, setSelectedIcon] = useState('otros')

  const isCreate = category === CREATE_SENTINEL
  const amount = parseFloat(value) || 0
  const finalCategory = isCreate ? customName.trim() : category
  const isDuplicate =
    isCreate && customCategories.some((c) => c.name.toLowerCase() === finalCategory.toLowerCase())
  const headerIcon = isCreate
    ? selectedIcon
    : customCategories.find((c) => c.name === category)?.icon || category

  const handleKey = (k) => {
    setValue((prev) => {
      let v = prev
      if (k === 'back') {
        if (v.length <= 1) return '0'
        return v.slice(0, -1)
      }
      if (k === '.') {
        if (v.includes('.')) return v
        return v === '' ? '0.' : v + '.'
      }
      if (v.includes('.')) {
        const dec = v.split('.')[1] || ''
        if (dec.length >= 2) return v
        return v + k
      }
      if (v === '0') return k
      if (v.length >= 5) return v
      return v + k
    })
  }

  const handleSubmit = async () => {
    if (amount <= 0 || finalCategory === '' || isDuplicate || saving) return
    setSaving(true)
    setError(null)

    let failed = false
    const write = (
      isCreate
        ? addCategoryWithItem({ amount, date, name: finalCategory, icon: selectedIcon })
        : addItem({ amount, category: finalCategory, date })
    ).catch((err) => {
      failed = true
      console.error(err)
    })
    // El ack de Firestore puede tardar unos segundos (latencia de red normal).
    // Se mantiene un timeout de seguridad amplio para no quedar colgado jamás.
    await Promise.race([write, new Promise((r) => setTimeout(r, 15000))])
    setSaving(false)

    if (failed) {
      setError('No se pudo guardar. Revisa tu conexión o los permisos.')
      return
    }

    if (recurring && onRecurring) {
      try {
        await onRecurring({ kind: itemKind, category: finalCategory, amount, date })
      } catch (err) {
        console.error(err)
      }
    }

    onClose()
    onToast('success', isCreate ? 'Categoría creada ✓' : `${itemKind === 'ingreso' ? 'Ingreso' : 'Gasto'} guardado ✓`)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <span className="cat-icon">
            {isCreate ? <PlusIcon size={20} /> : <CategoryIcon name={headerIcon} size={20} />}
          </span>
          <span className="modal-title">
            {isCreate ? 'NUEVA CATEGORÍA' : resolveCategoryLabel(category, fixedCategories)}
          </span>
        </div>

        <div className="modal-scroll">
          {isCreate && (
            <div className="create-fields">
              <label className="custom-field">
                <span className="date-label">NOMBRE</span>
                <input
                  type="text"
                  value={customName}
                  maxLength={24}
                  placeholder="¿En qué lo gastaste?"
                  autoFocus
                  onChange={(e) => setCustomName(e.target.value)}
                />
              </label>

              <div className="icon-picker">
                <span className="date-label">ÍCONO</span>
                <div className="icon-picker-grid">
                  {CUSTOM_ICONS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      className={`icon-option${ic === selectedIcon ? ' icon-option-selected' : ''}`}
                      onClick={() => setSelectedIcon(ic)}
                      aria-label={`Ícono ${ic}`}
                      aria-pressed={ic === selectedIcon}
                    >
                      <CategoryIcon name={ic} size={22} />
                    </button>
                  ))}
                </div>
              </div>

              {isDuplicate && <p className="modal-error">Esa categoría ya existe.</p>}
            </div>
          )}

          <div className="amount-display">
            <span className="amount-currency">$</span>
            <span className="amount-value">{value || '0'}</span>
          </div>

          <NumPad value={value} onKey={handleKey} />

          <label className="date-field">
            <span className="date-label">FECHA</span>
            <input
              type="date"
              value={date}
              max={todayStr()}
              onChange={(e) => setDate(e.target.value || todayStr())}
            />
          </label>

          <label className="recurring-field">
            <input
              type="checkbox"
              checked={recurring}
              onChange={(e) => setRecurring(e.target.checked)}
            />
            <span className="recurring-label">Repetir cada mes</span>
          </label>

          {error && <p className="modal-error">{error}</p>}
        </div>

        <div className="modal-actions">
          <button className="btn btn-cancel" onClick={onClose}>
            Cancelar
          </button>
          <button
            className="btn btn-confirm"
            onClick={handleSubmit}
            disabled={amount <= 0 || finalCategory === '' || isDuplicate || saving}
          >
            {saving ? 'Guardando…' : isCreate ? 'Crear y registrar' : 'Registrar'}
          </button>
        </div>
      </div>

      {saving && <LoadingOverlay />}
    </div>
  )
}