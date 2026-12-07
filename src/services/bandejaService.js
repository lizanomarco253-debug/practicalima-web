// Bandeja de postulantes de la empresa contra el API REST:
//   GET   /api/convocatorias/:id/postulantes
//   PATCH /api/convocatorias/:id/postulaciones/estado
//   PUT   /api/convocatorias/:id/postulaciones/:postulacionId/nota
//   GET   /api/convocatorias/:id/postulaciones/:postulacionId/perfil
import { apiFetch } from '../api'
import { actualizarConvocatoria, cambiarEstadoConvocatoria } from './empresaService'
import { validarEdicionBandeja, validarNotaBandeja } from '../utils/bandejaUtils'

const CICLO_NUMERO = { sexto: 6, septimo: 7, séptimo: 7, octavo: 8, noveno: 9, decimo: 10, décimo: 10 }

function numeroCiclo(ciclo) {
  if (typeof ciclo === 'number') return ciclo
  const texto = String(ciclo || '').toLowerCase().replace(/ ciclo$/, '').trim()
  return CICLO_NUMERO[texto] || Number.parseInt(texto, 10) || 0
}

const ruta = (convocatoriaId, sufijo = '') => `/api/convocatorias/${encodeURIComponent(convocatoriaId)}${sufijo}`

function adaptarPostulante(item) {
  return {
    ...item,
    nombre: item.nombre || item.perfilResumen?.estudiante || 'Postulante',
    carrera: item.carrera || item.perfilResumen?.carrera || '',
    ciclo: numeroCiclo(item.ciclo || item.perfilResumen?.ciclo),
    fechaPostulacion: String(item.fechaPostulacion || '').slice(0, 10),
    nota: item.nota || '',
  }
}

export async function obtenerBandeja(empresaId, convocatoriaId, signal) {
  const { convocatoria, postulantes } = await apiFetch(ruta(convocatoriaId, '/postulantes'), { signal })
  return { convocatoria, postulantes: postulantes.map(adaptarPostulante) }
}

export async function cambiarEstados(empresaId, convocatoriaId, ids, estado, signal) {
  if (!['en_revision', 'aceptada', 'descartada'].includes(estado)) throw new Error('Estado no permitido.')
  return apiFetch(ruta(convocatoriaId, '/postulaciones/estado'), { method: 'PATCH', body: { ids, estado }, signal })
}

export async function guardarNota(empresaId, convocatoriaId, id, texto, signal) {
  const error = validarNotaBandeja(texto)
  if (error) throw new Error(error)
  const respuesta = await apiFetch(ruta(convocatoriaId, `/postulaciones/${encodeURIComponent(id)}/nota`), {
    method: 'PUT',
    body: { texto: texto.trim() },
    signal,
  })
  return respuesta.texto
}

export async function modificarConvocatoria(empresaId, convocatoriaId, datos, signal) {
  const editada = {
    puesto: datos.puesto.trim(),
    descripcion: datos.descripcion.trim(),
    fechaPublicacion: datos.fechaPublicacion,
    fechaCierre: datos.fechaCierre,
    vacantes: Number(datos.vacantes),
  }
  const errores = validarEdicionBandeja(editada)
  if (Object.keys(errores).length) throw new Error(Object.values(errores)[0])
  const { fechaPublicacion, ...cambios } = editada
  return actualizarConvocatoria(convocatoriaId, { ...cambios, ...(fechaPublicacion ? { fechaPublicacion } : {}) }, signal)
}

export async function cerrarConvocatoria(empresaId, convocatoriaId, signal) {
  return cambiarEstadoConvocatoria(convocatoriaId, 'cerrada', signal)
}

export async function obtenerPerfilPostulante(postulante, signal) {
  return apiFetch(ruta(postulante.convocatoriaId, `/postulaciones/${encodeURIComponent(postulante.id)}/perfil`), { signal })
}
