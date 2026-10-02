import { CATEGORIES } from '../hooks/useExpenses'
import { FilterIcon } from './icons'

export const EMPTY_FILTERS = {
  search: '',
  type: '',
  category: '',
  dateFrom: '',
  dateTo: '',
  amountMin: '',
  amountMax: '',
}

export default function HistoryFilters({ filters, onChange, onClear, hasFilters, onClose, customCategories = [], fixedCategories = CATEGORIES, incomeCustom = [], incomeFixed = [] }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value })

  return (
    <div className="history-filters">
      <div className="history-filters-head">
        <span className="history-filters-title">
          <FilterIcon size={13} />
          FILTRAR
        </span>
        <div className="history-filters-actions">
          {hasFilters && (
            <button type="button" className="history-filters-clear" onClick={onClear}>
              LIMPIAR
            </button>
          )}
          {onClose && (
            <button type="button" className="history-filters-close" onClick={onClose} aria-label="Cerrar filtros">
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="history-filters-grid">
        <label className="hf-field hf-field-full">
          <span className="hf-label">BUSCAR</span>
          <input
            type="text"
            placeholder="Nombre de categoría…"
            value={filters.search}
            onChange={set('search')}
          />
        </label>

        <label className="hf-field">
          <span className="hf-label">TIPO</span>
          <select value={filters.type} onChange={set('type')}>
            <option value="">Todos</option>
            <option value="expense">Gastos</option>
            <option value="income">Ingresos</option>
          </select>
        </label>

        <label className="hf-field hf-field-full">
          <span className="hf-label">CATEGORÍA</span>
          <select value={filters.category} onChange={set('category')}>
            <option value="">Todas</option>
            {fixedCategories.map((c) => (
              <option key={`fx-${c.id}`} value={c.id}>
                {c.label}
              </option>
            ))}
            {customCategories.map((c) => (
              <option key={`cu-${c.id}`} value={c.name}>
                {c.name}
              </option>
            ))}
            {incomeFixed.map((c) => (
              <option key={`ifx-${c.id}`} value={c.id}>
                {c.label}
              </option>
            ))}
            {incomeCustom.map((c) => (
              <option key={`icu-${c.id}`} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="hf-field">
          <span className="hf-label">DESDE</span>
          <input type="date" value={filters.dateFrom} onChange={set('dateFrom')} />
        </label>
        <label className="hf-field">
          <span className="hf-label">HASTA</span>
          <input type="date" value={filters.dateTo} onChange={set('dateTo')} />
        </label>

        <label className="hf-field">
          <span className="hf-label">MONTO MÍN</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={filters.amountMin}
            onChange={set('amountMin')}
          />
        </label>
        <label className="hf-field">
          <span className="hf-label">MONTO MÁX</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={filters.amountMax}
            onChange={set('amountMax')}
          />
        </label>
      </div>
    </div>
  )
}