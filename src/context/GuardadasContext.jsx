import { useCallback, useEffect, useState } from 'react'
import { GuardadasContext } from './guardadasContexto'
import { apiFetch } from '../api'
import { fechaDeHoy } from '../utils/catalogoUtils'

// Convocatorias guardadas del estudiante, persistidas en el API:
//   GET/POST /api/estudiantes/:id/guardadas · DELETE /api/estudiantes/:id/guardadas/:convocatoriaId
export const GuardadasProvider = ({ children, usuario }) => {
  const estudianteId = usuario?.rol === 'estudiante' ? usuario.id : null
  const [guardadas, setGuardadas] = useState([])
  const [error, setError] = useState('')

  const ruta = useCallback((sufijo = '') => `/api/estudiantes/${encodeURIComponent(estudianteId)}/guardadas${sufijo}`, [estudianteId])

  useEffect(() => {
    if (!estudianteId) return undefined
    const controlador = new AbortController()
    apiFetch(ruta(), { signal: controlador.signal })
      .then((lista) => setGuardadas(lista))
      .catch((fallo) => { if (!controlador.signal.aborted) setError(fallo.message) })
    return () => controlador.abort()
  }, [estudianteId, ruta])

  const estaGuardada = (convocatoriaId) => guardadas.some((g) => g.convocatoriaId === convocatoriaId)

  const guardar = (convocatoriaId) => {
    if (!estudianteId) return
    const anteriores = guardadas
    setGuardadas((prev) => [{ convocatoriaId, fechaGuardado: fechaDeHoy() }, ...prev])
    apiFetch(ruta(), { method: 'POST', body: { convocatoriaId } })
      .then(setGuardadas)
      .catch((fallo) => {
        setGuardadas(anteriores)
        setError(fallo.message)
      })
  }

  const quitar = (convocatoriaId) => {
    if (!estudianteId) return
    const anteriores = guardadas
    setGuardadas((prev) => prev.filter((g) => g.convocatoriaId !== convocatoriaId))
    apiFetch(ruta(`/${encodeURIComponent(convocatoriaId)}`), { method: 'DELETE' })
      .then(setGuardadas)
      .catch((fallo) => {
        setGuardadas(anteriores)
        setError(fallo.message)
      })
  }

  return (
    <GuardadasContext.Provider value={{ guardadas, estaGuardada, guardar, quitar, error }}>
      {children}
    </GuardadasContext.Provider>
  )
}
