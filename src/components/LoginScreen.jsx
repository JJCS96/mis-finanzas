import { useState } from 'react'
import { signInWithGoogle } from '../firebase'
import { GoogleIcon, ReceiptIcon } from './icons'

export default function LoginScreen() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleLogin = async () => {
    setLoading(true)
    setError(null)
    try {
      await signInWithGoogle()
    } catch (err) {
      console.error(err)
      setError('No se pudo iniciar sesión. Intenta de nuevo.')
      setLoading(false)
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-brand">
          <span className="login-brand-icon">
            <ReceiptIcon size={34} />
          </span>
          <h1>MIS FINANZAS</h1>
          <p>Recibo térmico de tu día a día.</p>
        </div>

        <div className="login-sep" />

        <button className="btn-google" onClick={handleLogin} disabled={loading}>
          <GoogleIcon size={20} />
          {loading ? 'Abriendo sesión…' : 'Iniciar sesión con Google'}
        </button>

        {error && <p className="login-error">{error}</p>}

        <p className="login-note">
          Tus datos se guardan en tu cuenta y se sincronizan en todos tus dispositivos.
        </p>
      </div>
    </div>
  )
}