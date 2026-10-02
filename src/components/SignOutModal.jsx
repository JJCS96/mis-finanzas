export default function SignOutModal({ onClose, onConfirm }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <span className="modal-title">CERRAR SESIÓN</span>
        </div>

        <p className="modal-confirm-text">¿Seguro que quieres cerrar sesión?</p>

        <div className="modal-actions">
          <button className="btn btn-cancel" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-danger" onClick={onConfirm}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  )
}
