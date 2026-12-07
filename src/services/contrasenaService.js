import { apiFetch } from '../api'
import { validarCambioContrasena } from '../utils/validarCambioContrasena'

// PUT /api/auth/password: el API verifica la contraseña actual y guarda la nueva.
export async function cambiarContrasena(correo, datos, signal) {
  if (Object.keys(validarCambioContrasena(datos)).length) throw new Error('Datos inválidos')
  try {
    await apiFetch('/api/auth/password', {
      method: 'PUT',
      body: { claveActual: datos.claveActual, clave: datos.clave },
      signal,
    })
    return { claveActualValida: true }
  } catch (error) {
    if (error.status === 403) return { claveActualValida: false }
    throw error
  }
}
