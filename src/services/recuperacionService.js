import { apiFetch } from '../api'
import { validarCorreoRecuperacion, validarNuevaClave } from '../utils/validarRecuperacion.js'

// POST /api/auth/recuperacion (simulación: el API no envía correos).
export async function solicitarRecuperacion(correo, signal) {
  if (validarCorreoRecuperacion(correo)) throw new Error('Correo inválido')
  await apiFetch('/api/auth/recuperacion', { method: 'POST', body: { correo: correo.trim() }, signal })
}

// Sin enlaces de recuperación reales: solo se valida la nueva contraseña.
export async function guardarNuevaClave(datos, signal) {
  if (Object.keys(validarNuevaClave(datos)).length) throw new Error('Contraseña inválida')
  signal?.throwIfAborted()
}
