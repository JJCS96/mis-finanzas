export default function Toast({ type = 'success', message }) {
  return (
    <div className={`toast toast-${type}`} role="status">
      <span className="toast-mark" aria-hidden="true">
        {type === 'success' ? '✓' : '✗'}
      </span>
      <span className="toast-msg">{message}</span>
    </div>
  )
}