import { apiFetch, guardarToken, obtenerToken, limpiarToken } from '../api'

const MAXIMO_INTENTOS = 5
const DURACION_BLOQUEO = 30_000
const CLAVE_USUARIO = 'practicalima.usuario'
const EVENTO_SESION = 'practicalima:sesion'
let intentosFallidos = 0
let bloqueoHasta = 0

// El token lo emite el API (POST /api/auth/login) y se valida en cada petición.
// Aquí solo se guarda una copia del usuario para pintar la interfaz al recargar.
function almacenDelToken() {
  try {
    if (window.sessionStorage.getItem('practicalima_token')) return window.sessionStorage
  } catch {
    // Sin acceso a sessionStorage.
  }
  return window.localStorage
}

export function obtenerSesionGuardada() {
  if (!obtenerToken()) return null
  try {
    const texto = almacenDelToken().getItem(CLAVE_USUARIO)
    return texto ? JSON.parse(texto) : null
  } catch {
    return null
  }
}

function guardarUsuario(usuario) {
  try {
    almacenDelToken().setItem(CLAVE_USUARIO, JSON.stringify(usuario))
  } catch {
    // Si falla, la sesión sigue en memoria.
  }
  window.dispatchEvent(new Event(EVENTO_SESION))
}

function borrarUsuario() {
  for (const tipo of ['sessionStorage', 'localStorage']) {
    try {
      window[tipo].removeItem(CLAVE_USUARIO)
    } catch {
      // Sin acceso al almacenamiento.
    }
  }
}

export function cerrarSesionGuardada() {
  if (obtenerToken()) apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
  limpiarToken()
  borrarUsuario()
}

export function guardarSesion({ token, usuario }, recordar) {
  borrarUsuario()
  guardarToken(token, recordar)
  guardarUsuario(usuario)
  return usuario
}

// Consulta al API los datos actuales del usuario de la sesión.
export async function refrescarSesion() {
  if (!obtenerToken()) return null
  try {
    const { usuario } = await apiFetch('/api/auth/me')
    if (!usuario) return obtenerSesionGuardada()
    guardarUsuario(usuario)
    return usuario
  } catch (error) {
    if (error.status === 401) {
      limpiarToken()
      borrarUsuario()
      return null
    }
    return obtenerSesionGuardada()
  }
}

export function suscribirCambiosSesion(onCambio) {
  function sincronizar(evento) {
    if (!evento.key || evento.key === CLAVE_USUARIO || evento.key === 'practicalima_token') {
      onCambio(obtenerSesionGuardada())
    }
  }
  function local() {
    onCambio(obtenerSesionGuardada())
  }
  window.addEventListener('storage', sincronizar)
  window.addEventListener(EVENTO_SESION, local)
  return () => {
    window.removeEventListener('storage', sincronizar)
    window.removeEventListener(EVENTO_SESION, local)
  }
}

export function obtenerEstadoAcceso() {
  if (bloqueoHasta && Date.now() >= bloqueoHasta) {
    intentosFallidos = 0
    bloqueoHasta = 0
  }

  return { intentosRestantes: MAXIMO_INTENTOS - intentosFallidos, bloqueoHasta }
}

export async function iniciarSesion({ correo, clave }, signal) {
  const estado = obtenerEstadoAcceso()
  if (estado.bloqueoHasta) return { acceso: false, ...estado }

  try {
    const { token, usuario } = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: { correo: correo.trim().toLowerCase(), clave },
      signal,
    })
    intentosFallidos = 0
    bloqueoHasta = 0
    return { acceso: true, token, usuario, ...obtenerEstadoAcceso() }
  } catch (error) {
    if (error.status !== 401) throw error
  }

  intentosFallidos += 1
  if (intentosFallidos >= MAXIMO_INTENTOS) bloqueoHasta = Date.now() + DURACION_BLOQUEO
  return { acceso: false, ...obtenerEstadoAcceso() }
}
