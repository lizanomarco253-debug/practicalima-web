// Capa de acceso a datos del perfil del estudiante (HU-2).
// Todas las operaciones se resuelven contra el API REST:
//   GET/PUT  /api/estudiantes/:id/perfil
//   POST/PUT/DELETE /api/estudiantes/:id/{habilidades|experiencias|enlaces}
// Los componentes no cambian: cada función devuelve el perfil actualizado.
import { apiFetch } from '../api'
import { obtenerSesionGuardada } from './sesionService'
import { MAX_ENLACES } from '../utils/enlaces'
import { MAX_HABILIDADES, NIVELES, normalizar } from '../utils/habilidades'

// Última versión recibida del API; se usa para validar antes de enviar.
let perfil = null

function estudianteId() {
  const usuario = obtenerSesionGuardada()
  if (usuario?.rol !== 'estudiante') throw new Error('Necesitas una sesión de estudiante.')
  return usuario.id
}

const ruta = (sufijo = '') => `/api/estudiantes/${encodeURIComponent(estudianteId())}${sufijo}`

function recibir(datos) {
  perfil = datos
  return structuredClone(datos)
}

async function perfilActual() {
  if (!perfil || perfil.id !== estudianteId()) await obtenerPerfil()
  return perfil
}

export async function obtenerPerfil() {
  return recibir(await apiFetch(ruta('/perfil')))
}

export async function actualizarDatosPersonales(datos) {
  return recibir(await apiFetch(ruta(), { method: 'PUT', body: datos }))
}

export async function agregarHabilidad({ nombre, nivel }) {
  const actual = await perfilActual()
  const limpio = nombre.trim()
  if (!NIVELES.includes(nivel)) throw new Error('NIVEL_INVALIDO')
  if (actual.habilidades.length >= MAX_HABILIDADES) throw new Error('LIMITE')
  if (actual.habilidades.some((h) => normalizar(h.nombre) === normalizar(limpio))) throw new Error('DUPLICADA')
  try {
    return recibir(await apiFetch(ruta('/habilidades'), { method: 'POST', body: { nombre: limpio, nivel } }))
  } catch (error) {
    if (error.status === 409) throw new Error('DUPLICADA', { cause: error })
    throw error
  }
}

export async function cambiarNivelHabilidad(id, nivel) {
  if (!NIVELES.includes(nivel)) throw new Error('NIVEL_INVALIDO')
  return recibir(await apiFetch(ruta(`/habilidades/${encodeURIComponent(id)}`), { method: 'PUT', body: { nivel } }))
}

export async function eliminarHabilidad(id) {
  return recibir(await apiFetch(ruta(`/habilidades/${encodeURIComponent(id)}`), { method: 'DELETE' }))
}

const limpiarExperiencia = (datos) => ({ ...datos, hasta: datos.actual ? null : datos.hasta })

export async function agregarExperiencia(datos) {
  return recibir(await apiFetch(ruta('/experiencias'), { method: 'POST', body: limpiarExperiencia(datos) }))
}

export async function actualizarExperiencia(id, datos) {
  return recibir(await apiFetch(ruta(`/experiencias/${encodeURIComponent(id)}`), { method: 'PUT', body: limpiarExperiencia(datos) }))
}

export async function eliminarExperiencia(id) {
  return recibir(await apiFetch(ruta(`/experiencias/${encodeURIComponent(id)}`), { method: 'DELETE' }))
}

export async function agregarEnlace({ tipo, url }) {
  const actual = await perfilActual()
  if (actual.enlaces.length >= MAX_ENLACES) throw new Error('LIMITE_ENLACES')
  return recibir(await apiFetch(ruta('/enlaces'), { method: 'POST', body: { tipo, url: url.trim() } }))
}

export async function actualizarEnlace(id, { tipo, url }) {
  return recibir(await apiFetch(ruta(`/enlaces/${encodeURIComponent(id)}`), { method: 'PUT', body: { tipo, url: url.trim() } }))
}

export async function eliminarEnlace(id) {
  return recibir(await apiFetch(ruta(`/enlaces/${encodeURIComponent(id)}`), { method: 'DELETE' }))
}

// Perfil que ve la empresa al revisar a un postulante.
export async function obtenerPerfilPublico(idEstudiante) {
  try {
    return await apiFetch(`/api/estudiantes/${encodeURIComponent(idEstudiante)}/perfil-publico`)
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}
