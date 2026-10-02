import { ReceiptIcon } from './icons'

export default function LoadingOverlay({ message = 'GUARDANDO GASTO' }) {
  return (
    <div className="loading-overlay" role="status" aria-live="polite">
      <div className="loading-ticket">
        <div className="loading-edge" aria-hidden="true" />
        <div className="loading-icon">
          <ReceiptIcon size={40} />
        </div>
        <p className="loading-text">
          {message}
          <span className="loading-cursor" aria-hidden="true" />
        </p>
      </div>
    </div>
  )
}