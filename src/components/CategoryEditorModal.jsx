import { useState } from 'react'
import { CATEGORIES } from '../hooks/useExpenses'
import { CUSTOM_ICONS, CategoryIcon, PencilIcon, TrashIcon } from './icons'

export default function CategoryEditorModal({
  category,
  customCategories = [],
  fixedCategories = CATEGORIES,
  expenseCount = 0,
  itemLabel = 'gasto',
  onClose,
  onSave,
  onDelete,
}) {
  const [step, setStep] = useState('edit')
  const [name, setName] = useState(category.name)
  const [selectedIcon, setSelectedIcon] = useState(
    CUSTOM_ICONS.includes(category.icon) ? category.icon : 'otros',
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const finalName = name.trim()
  const isDuplicate =
    finalName.toLowerCase() !== category.name.toLowerCase() &&
    (fixedCategories.some((c) => c.id.toLowerCase() === finalName.toLowerCase()) ||
      customCategories.some(
        (c) => c.id !== category.id && c.name.toLowerCase() === finalName.toLowerCase(),
      ))

  const handleSave = async () => {
    if (finalName === '' || isDuplicate || saving) return
    setSaving(true)
    setError(null)
    try {
      await onSave(finalName, selectedIcon)
    } catch (err) {
      console.error(err)
      setError('No se pudo guardar. Revisa tu conexión o los permisos.')
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (saving) return
    setSaving(true)
    setError(null)
    try {
      await onDelete()
    } catch (err) {
      console.error(err)
      setError('No se pudo eliminar. Revisa tu conexión o los permisos.')
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <span className="cat-icon">
            {step === 'delete' ? (
              <TrashIcon size={20} />
            ) : (
              <PencilIcon size={20} />
            )}
          </span>
          <span className="modal-title">
            {step === 'delete' ? 'ELIMINAR CATEGORÍA' : 'EDITAR CATEGORÍA'}
          </span>
        </div>

        <div className="modal-scroll">
          {step === 'edit' ? (
            <div className="create-fields">
              <label className="custom-field">
                <span className="date-label">NOMBRE</span>
                <input
                  type="text"
                  value={name}
                  maxLength={24}
                  autoFocus
                  onChange={(e) => setName(e.target.value)}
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
              {error && <p className="modal-error">{error}</p>}
            </div>
          ) : (
            <div className="delete-warning">
              {expenseCount > 0 ? (
                <>
                  <p>
                    Esta categoría tiene <strong>{expenseCount}</strong>{' '}
                    {expenseCount === 1 ? itemLabel : `${itemLabel}s`} registrado
                    {expenseCount === 1 ? '' : 's'}.
                  </p>
                  <p>
                    Se eliminará solo como opción para nuevos gastos. Los gastos existentes se
                    conservan tal cual en tu historial.
                  </p>
                </>
              ) : (
                <p>No hay gastos registrados con esta categoría.</p>
              )}
              {error && <p className="modal-error">{error}</p>}
            </div>
          )}
        </div>

        {step === 'edit' ? (
          <>
            <div className="editor-divider" />
            <button type="button" className="btn btn-danger editor-delete-btn" onClick={() => setStep('delete')}>
              Eliminar categoría
            </button>
            <div className="modal-actions">
              <button className="btn btn-cancel" onClick={onClose}>
                Cancelar
              </button>
              <button
                className="btn btn-confirm"
                onClick={handleSave}
                disabled={finalName === '' || isDuplicate || saving}
              >
                {saving ? 'Guardando…' : 'Guardar cambios'}
              </button>
            </div>
          </>
        ) : (
          <div className="modal-actions">
            <button className="btn btn-cancel" onClick={() => setStep('edit')}>
              Volver
            </button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>
              {saving ? 'Eliminando…' : 'Eliminar categoría'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}