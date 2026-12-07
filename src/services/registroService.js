import { apiFetch } from '../api'
import { validarRegistroEstudiante } from '../utils/validarRegistroEstudiante.js'
import { validarRegistroEmpresa } from '../utils/validarRegistroEmpresa.js'

// POST /api/auth/registro/estudiante
export async function registrarEstudiante(datos, signal) {
  if (Object.keys(validarRegistroEstudiante(datos)).length) throw new Error('Datos de registro inválidos')
  const { nombres, apellidos, correo, clave, confirmacion, carrera, ciclo } = datos
  const { usuario } = await apiFetch('/api/auth/registro/estudiante', {
    method: 'POST',
    body: { nombres, apellidos, correo, clave, confirmacion, carrera, ciclo },
    signal,
  })
  return { correo: usuario?.correo || correo.trim().toLowerCase() }
}

// POST /api/auth/registro/empresa
export async function registrarEmpresa(datos, signal) {
  if (Object.keys(validarRegistroEmpresa(datos)).length) throw new Error('Datos de registro inválidos')
  const { razonSocial, nombreComercial, ruc, correo, clave, confirmacion, sector, tamano, telefono } = datos
  const { usuario } = await apiFetch('/api/auth/registro/empresa', {
    method: 'POST',
    body: { razonSocial, nombreComercial, ruc, correo, clave, confirmacion, sector, tamano, telefono },
    signal,
  })
  return { razonSocial: usuario?.razonSocial || razonSocial.trim(), correo: usuario?.correo || correo.trim().toLowerCase() }
}

// El envío de correos no forma parte del alcance: se confirma la solicitud al API.
export async function reenviarVerificacion(correo, signal) {
  if (!correo) throw new Error('Falta el correo de verificación')
  await apiFetch('/api/auth/recuperacion', { method: 'POST', body: { correo }, signal })
  return { correo }
}
