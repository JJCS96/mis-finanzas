import { CATEGORIES } from '../hooks/useExpenses'
import { CategoryIcon, PencilIcon, PlusIcon } from './icons'

export default function CategoryGrid({
  fixedCategories = CATEGORIES,
  customCategories = [],
  onSelect,
  onCustom,
  onEdit,
}) {
  return (
    <div className="cat-grid">
      {fixedCategories.map((c) => (
        <button
          key={c.id}
          className="cat-cell"
          onClick={() => onSelect(c.id)}
          aria-label={`Registrar gasto de ${c.label}`}
        >
          <span className="cat-icon">
            <CategoryIcon name={c.id} size={24} />
          </span>
          <span className="cat-label">{c.label}</span>
        </button>
      ))}
      {customCategories.map((c) => (
        <div key={c.id} className="cat-cell-wrap">
          <button
            className="cat-cell cat-custom"
            onClick={() => onSelect(c.name)}
            aria-label={`Registrar gasto de ${c.name}`}
          >
            <span className="cat-icon">
              <CategoryIcon name={c.icon} size={24} />
            </span>
            <span className="cat-label">{c.name}</span>
          </button>
          {onEdit && (
            <button
              type="button"
              className="cat-edit"
              onClick={(e) => {
                e.stopPropagation()
                onEdit(c)
              }}
              aria-label={`Editar ${c.name}`}
            >
              <PencilIcon size={13} />
            </button>
          )}
        </div>
      ))}
      <button
        className="cat-cell cat-add"
        onClick={onCustom}
        aria-label="Crear categoría personalizada"
      >
        <span className="cat-icon">
          <PlusIcon size={24} />
        </span>
        <span className="cat-label">Nueva</span>
      </button>
    </div>
  )
}