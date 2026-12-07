// Empresa y sus convocatorias contra el API REST.
import { apiFetch } from '../api'

export function obtenerEmpresa(id, signal) {
  return apiFetch(`/api/empresas/${encodeURIComponent(id)}`, { signal })
}

export function actualizarEmpresa(id, datos) {
  return apiFetch(`/api/empresas/${encodeURIComponent(id)}`, { method: 'PUT', body: datos })
}

export function listarConvocatoriasEmpresa(id, signal) {
  return apiFetch(`/api/empresas/${encodeURIComponent(id)}/convocatorias`, { signal })
}

export function crearConvocatoria(datos) {
  return apiFetch('/api/convocatorias', { method: 'POST', body: datos })
}

export function actualizarConvocatoria(id, datos, signal) {
  return apiFetch(`/api/convocatorias/${encodeURIComponent(id)}`, { method: 'PUT', body: datos, signal })
}

export function cambiarEstadoConvocatoria(id, estado, signal) {
  return apiFetch(`/api/convocatorias/${encodeURIComponent(id)}/estado`, { method: 'PATCH', body: { estado }, signal })
}
