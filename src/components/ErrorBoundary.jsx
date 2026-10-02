import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  handleRetry = () => {
    this.setState({ error: null })
  }

  render() {
    if (this.state.error) {
      const message = this.state.error?.message || 'Error desconocido'
      return (
        <div className="error-boundary">
          <div className="error-boundary-receipt">
            <span className="error-boundary-code">// ERROR</span>
            <h1 className="error-boundary-title">Algo salió mal</h1>
            <p className="error-boundary-msg">{message}</p>
            <button className="btn btn-confirm" onClick={this.handleRetry}>
              Reintentar
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}