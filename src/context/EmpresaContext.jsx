import { useCallback, useEffect, useState } from 'react';
import { actualizarEmpresa, obtenerEmpresa } from '../services/empresaService';
import { EmpresaContext } from './empresaContexto';

const EMPRESA_VACIA = { id: '', nombreComercial: '', razonSocial: '', ruc: '', sector: '', tamano: '', distrito: '', descripcion: '', sitioWeb: '', direccion: '', correo: '', telefono: '', iniciales: '' };

// Perfil de la empresa con sesión iniciada: GET/PUT /api/empresas/:id
export default function EmpresaProvider({ children, usuario }) {
  const empresaId = usuario?.rol === 'empresa' ? usuario.id : null;
  const [empresa, setEmpresa] = useState(EMPRESA_VACIA);
  const [cargando, setCargando] = useState(Boolean(empresaId));
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!empresaId) return undefined;
    const controlador = new AbortController();
    obtenerEmpresa(empresaId, controlador.signal)
      .then((datos) => setEmpresa({ ...EMPRESA_VACIA, ...datos }))
      .catch((fallo) => { if (!controlador.signal.aborted) setError(fallo.message); })
      .finally(() => { if (!controlador.signal.aborted) setCargando(false); });
    return () => controlador.abort();
  }, [empresaId, intento]);

  const guardarEmpresa = useCallback(async (datos) => {
    const actualizada = await actualizarEmpresa(empresaId, datos);
    setEmpresa({ ...EMPRESA_VACIA, ...actualizada });
    return actualizada;
  }, [empresaId]);

  const reintentar = () => {
    setError('');
    setCargando(true);
    setIntento((anterior) => anterior + 1);
  };

  return (
    <EmpresaContext.Provider value={{ empresa, cargando, guardarEmpresa, error, reintentar }}>
      {children}
    </EmpresaContext.Provider>
  );
}
