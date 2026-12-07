import { useEffect, useState } from 'react'
import { cerrarSesionGuardada, guardarSesion, obtenerSesionGuardada, refrescarSesion, suscribirCambiosSesion } from '../services/sesionService'

export function useSesion() {
  const [usuario, setUsuario] = useState(obtenerSesionGuardada)

  useEffect(() => suscribirCambiosSesion(setUsuario), [])

  // Valida contra el API el token guardado al abrir la aplicación.
  useEffect(() => {
    refrescarSesion().then(setUsuario)
  }, [])

  function iniciarSesion(resultado, recordar) {
    setUsuario(guardarSesion(resultado, recordar))
  }

  function cerrarSesion() {
    cerrarSesionGuardada()
    setUsuario(null)
  }

  return { usuario, iniciarSesion, cerrarSesion }
}
