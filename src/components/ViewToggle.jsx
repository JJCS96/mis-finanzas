export default function ViewToggle({ view, onChange }) {
  return (
    <div className="view-toggle">
      <button
        type="button"
        className={`budget-mode-btn${view === 'gastos' ? ' budget-mode-btn-active' : ''}`}
        onClick={() => onChange('gastos')}
      >
        GASTOS
      </button>
      <button
        type="button"
        className={`budget-mode-btn${view === 'ingresos' ? ' budget-mode-btn-active' : ''}`}
        onClick={() => onChange('ingresos')}
      >
        INGRESOS
      </button>
    </div>
  )
}