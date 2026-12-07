// URL del API desplegado. En Vercel se puede sobrescribir con la variable
// de entorno VITE_API_URL; en desarrollo se usa el backend local.
const URL_PRODUCCION = 'https://proyecto-pw-pearl.vercel.app'
const URL_LOCAL = 'http://localhost:3005'

export const BASE_URL = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? URL_PRODUCCION : URL_LOCAL)).replace(/\/$/, '')

const TOKEN_KEY = 'practicalima_token'

function almacenes() {
  return [window.sessionStorage, window.localStorage]
}

export function guardarToken(token, recordar = false) {
  limpiarToken()
  const almacen = recordar ? window.localStorage : window.sessionStorage
  almacen.setItem(TOKEN_KEY, token)
}

export function obtenerToken() {
  for (const almacen of almacenes()) {
    try {
      const token = almacen.getItem(TOKEN_KEY)
      if (token) return token
    } catch {
      // Almacenamiento bloqueado: se intenta con el otro.
    }
  }
  return null
}

export function limpiarToken() {
  for (const almacen of almacenes()) {
    try {
      almacen.removeItem(TOKEN_KEY)
    } catch {
      // Sin acceso al almacenamiento.
    }
  }
}

export class ApiError extends Error {
  constructor(status, mensaje, detalles) {
    super(mensaje)
    this.status = status
    this.detalles = detalles
  }
}

export async function apiFetch(endpoint, options = {}) {
  const { headers = {}, body, ...resto } = options
  const token = obtenerToken()

  let res
  try {
    res = await fetch(`${BASE_URL}${endpoint}`, {
      ...resto,
      body: body !== undefined && typeof body !== 'string' ? JSON.stringify(body) : body,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    })
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new ApiError(0, 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo nuevamente.')
  }

  if (!res.ok) {
    let mensaje = `Error HTTP ${res.status}`
    let detalles
    try {
      const cuerpo = await res.json()
      mensaje = cuerpo.error || mensaje
      detalles = cuerpo.details
    } catch {
      // La respuesta no era JSON; se conserva el mensaje genérico.
    }
    throw new ApiError(res.status, mensaje, detalles)
  }

  if (res.status === 204) return null
  return res.json()
}
