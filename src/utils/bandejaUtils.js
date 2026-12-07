import { normalizar } from './catalogoUtils'

export const ESTADOS_BANDEJA = {
  recibida: 'Recibidas',
  en_revision: 'En revisión',
  aceptada: 'Aceptadas',
  descartada: 'Descartadas',
  retirada: 'Retiradas',
}

export const POR_PAGINA_BANDEJA = 12

export function filtrosDesdeParametros(parametros) {
  return {
    texto: parametros.get('q') || '',
    estado: Object.hasOwn(ESTADOS_BANDEJA, parametros.get('estado')) ? parametros.get('estado') : '',
    ciclo: ['6', '7', '8', '9', '10'].includes(parametros.get('ciclo')) ? parametros.get('ciclo') : '',
    orden: ['antiguas', 'nombre'].includes(parametros.get('orden')) ? parametros.get('orden') : 'recientes',
  }
}

export function filtrarPostulantes(lista, { texto, estado, ciclo, orden }) {
  const busqueda = normalizar(texto.trim())
  const filtrados = lista.filter((item) =>
    normalizar(item.nombre).includes(busqueda) &&
    (!estado || item.estado === estado) && (!ciclo || item.ciclo === Number(ciclo)))
  return filtrados.sort((a, b) => {
    if (orden === 'nombre') return a.nombre.localeCompare(b.nombre, 'es')
    const diferencia = a.fechaPostulacion.localeCompare(b.fechaPostulacion)
    return orden === 'antiguas' ? diferencia : -diferencia
  })
}

export function contarEstados(lista) {
  return Object.fromEntries(Object.keys(ESTADOS_BANDEJA).map((estado) => [estado, lista.filter((item) => item.estado === estado).length]))
}

export function validarEdicionBandeja(datos) {
  const errores = {}
  if (!datos.puesto.trim()) errores.puesto = 'Escribe el título del puesto.'
  if (!datos.descripcion.trim()) errores.descripcion = 'Escribe una descripción.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fechaCierre) || datos.fechaCierre < datos.fechaPublicacion) errores.fechaCierre = 'El cierre debe ser igual o posterior a la publicación.'
  if (!Number.isInteger(Number(datos.vacantes)) || Number(datos.vacantes) < 1) errores.vacantes = 'Indica al menos una vacante.'
  return errores
}

export function validarNotaBandeja(nota) {
  return nota.length > 2000 ? 'La nota no puede superar los 2000 caracteres.' : ''
}
