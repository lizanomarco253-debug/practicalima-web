// Postulaciones del estudiante contra el API REST:
//   GET   /api/estudiantes/:id/postulaciones
//   POST  /api/estudiantes/:id/postulaciones
//   PATCH /api/postulaciones/:id/retirar
import { apiFetch } from '../api'
import { adaptarPostulacion, validarMensaje } from '../utils/postulacionesUtils'

const ruta = (estudianteId) => `/api/estudiantes/${encodeURIComponent(estudianteId)}/postulaciones`

export async function obtenerPostulaciones(estudianteId, signal) {
  const lista = await apiFetch(ruta(estudianteId), { signal })
  return lista.map(adaptarPostulacion)
}

export async function crearPostulacion({ convocatoriaId, mensaje = '' }, estudianteId, signal) {
  const error = validarMensaje(mensaje)
  if (error) throw new Error(error)
  const nueva = await apiFetch(ruta(estudianteId), {
    method: 'POST',
    body: { convocatoriaId, mensaje: mensaje.trim() },
    signal,
  })
  return adaptarPostulacion(nueva)
}

export async function retirarPostulacion(id, estudianteId, signal) {
  const actualizada = await apiFetch(`/api/postulaciones/${encodeURIComponent(id)}/retirar`, { method: 'PATCH', signal })
  return adaptarPostulacion(actualizada)
}
