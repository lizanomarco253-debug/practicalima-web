import { estaVigente, fechaDeHoy, formatearFecha } from './catalogoUtils'
import { ESTADOS_POSTULACION } from '../constants/catalogos'

const mostrarFecha = (fecha) => (fecha && /^\d{4}-\d{2}-\d{2}/.test(fecha) ? formatearFecha(fecha.slice(0, 10)) : fecha || '')

// Convierte la postulación que devuelve el API al formato que usan las vistas.
export function adaptarPostulacion(dto) {
  const fechaActualizacion = dto.fechaActualizacion || dto.fechaPostulacion
  return {
    ...dto,
    fechaCierreIso: dto.fechaCierre || null,
    fechaCierre: mostrarFecha(dto.fechaCierre),
    fechaPostulacion: mostrarFecha(dto.fechaPostulacion),
    fechaActualizacion: mostrarFecha(fechaActualizacion),
    estadoTexto: ESTADOS_POSTULACION[dto.estado],
    trazabilidad: dto.trazabilidad?.length ? dto.trazabilidad : [{
      estado: dto.estado,
      titulo: ESTADOS_POSTULACION[dto.estado],
      fecha: mostrarFecha(fechaActualizacion),
      descripcion: 'Estado registrado en la plataforma.',
    }],
  }
}

export function buscarPostulacion(postulaciones, id) {
  return postulaciones.find((item) => item.id === id)
}

function convocatoriaVigente(postulacion) {
  if (!postulacion.fechaCierreIso) return false
  return estaVigente({ estado: postulacion.convocatoriaEstado, fechaCierre: postulacion.fechaCierreIso.slice(0, 10) })
}

export function resumirConvocatoria(convocatoria) {
  const empresa = convocatoria.empresa || {}
  return {
    convocatoriaId: convocatoria.id,
    puesto: convocatoria.puesto,
    empresa: empresa.nombreComercial || '',
    empresaSiglas: empresa.iniciales || '',
    rubro: empresa.sector || '',
    modalidad: convocatoria.modalidad,
    jornada: convocatoria.jornada,
    distrito: convocatoria.distrito,
    subvencion: convocatoria.subvencion,
    fechaCierre: convocatoria.fechaCierre ? formatearFecha(convocatoria.fechaCierre) : '',
  }
}

export function puedeRetirarPostulacion(postulacion) {
  return ['recibida', 'en_revision'].includes(postulacion.estado) && convocatoriaVigente(postulacion)
}

export function rutaConvocatoria(postulacion) {
  return postulacion.convocatoriaId && postulacion.convocatoriaEstado !== 'borrador'
    ? `/convocatorias/${postulacion.convocatoriaId}`
    : null
}

export function rutaSimilares(postulacion) {
  const carrera = postulacion.perfilResumen?.carrera
  return carrera ? `/convocatorias?carrera=${encodeURIComponent(carrera)}` : '/convocatorias'
}

export function validarMensaje(mensaje) {
  return mensaje.length > 500 ? 'El mensaje no puede superar los 500 caracteres.' : ''
}

export function resumirPerfil(perfil) {
  return {
    estudiante: `${perfil.nombres} ${perfil.apellidos}`,
    carrera: perfil.carrera,
    ciclo: `${perfil.ciclo} ciclo`,
    habilidadesCount: perfil.habilidades.length,
    experienciasCount: perfil.experiencias.length,
    enlacesCount: perfil.enlaces.length,
  }
}

// Recomienda hasta tres convocatorias vigentes de la carrera, recibidas del API.
export function obtenerRecomendaciones(postulacion, postulaciones, convocatorias = []) {
  const carrera = postulacion.perfilResumen?.carrera
  return convocatorias.filter((item) => estaVigente(item) && item.id !== postulacion.convocatoriaId &&
    (!carrera || item.carreras.includes(carrera)) &&
    !postulaciones.some((post) => post.convocatoriaId === item.id)).slice(0, 3)
}

const fechaOrdenable = (fecha) => fecha.split('/').reverse().join('')

export function ultimaFechaActualizacion(postulaciones) {
  const fechas = postulaciones.map((item) => item.fechaActualizacion).filter(Boolean)
  fechas.sort((a, b) => fechaOrdenable(a).localeCompare(fechaOrdenable(b)))
  return fechas.at(-1)
}

export { fechaDeHoy }
