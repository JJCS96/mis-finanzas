import { useEffect, useState } from 'react'
import { todayStr } from '../utils/dates'

/**
 * Fecha de hoy (YYYY-MM-DD) que se actualiza sola al pasar la medianoche o al volver
 * a la app, para que los totales del día y los recurrentes no se queden en el día anterior.
 */
export function useToday() {
  const [today, setToday] = useState(todayStr)

  useEffect(() => {
    const refresh = () => setToday(todayStr())
    const timer = setInterval(refresh, 60 * 1000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return today
}
