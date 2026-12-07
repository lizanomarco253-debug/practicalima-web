import { useCallback, useEffect, useState } from 'react';
import { cambiarEstadoConvocatoria, crearConvocatoria, listarConvocatoriasEmpresa } from '../services/empresaService';
import { estaVigente, formatearFecha } from '../utils/catalogoUtils';
import { ConvocatoriasContext } from './convocatoriasContexto';

// Convierte la convocatoria del API al formato de la tabla "Mis convocatorias".
function adaptar(convocatoria) {
  const estado = convocatoria.estado === 'borrador'
    ? 'Borrador'
    : estaVigente(convocatoria) ? 'Vigente' : 'Cerrada';
  return {
    ...convocatoria,
    carreras: convocatoria.carreras.join(', ') || '—',
    listaCarreras: convocatoria.carreras,
    publicacion: convocatoria.fechaPublicacion ? formatearFecha(convocatoria.fechaPublicacion) : '—',
    cierre: convocatoria.fechaCierre ? formatearFecha(convocatoria.fechaCierre) : '—',
    postulantes: convocatoria.postulantes || 0,
    estado,
    estadoApi: convocatoria.estado,
  };
}

// Convocatorias de la empresa con sesión: GET /api/empresas/:id/convocatorias
export default function ConvocatoriasProvider({ children, usuario }) {
  const empresaId = usuario?.rol === 'empresa' ? usuario.id : null;
  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(Boolean(empresaId));
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!empresaId) return undefined;
    const controlador = new AbortController();
    listarConvocatoriasEmpresa(empresaId, controlador.signal)
      .then((datos) => setLista(datos.map(adaptar)))
      .catch((fallo) => { if (!controlador.signal.aborted) setError(fallo.message); })
      .finally(() => { if (!controlador.signal.aborted) setCargando(false); });
    return () => controlador.abort();
  }, [empresaId, intento]);

  const recargar = useCallback(() => setIntento((anterior) => anterior + 1), []);

  const cerrarConvocatoria = async (id) => {
    const actualizada = await cambiarEstadoConvocatoria(id, 'cerrada');
    setLista((anteriores) => anteriores.map((c) => (c.id === id ? adaptar({ ...actualizada, postulantes: c.postulantes }) : c)));
  };

  const agregarConvocatoria = async (datos) => {
    const nueva = await crearConvocatoria(datos);
    setLista((anteriores) => [adaptar({ ...nueva, postulantes: 0 }), ...anteriores]);
    return nueva;
  };

  const reintentar = () => {
    setError('');
    setCargando(true);
    recargar();
  };

  return (
    <ConvocatoriasContext.Provider
      value={{ lista, cargando, cerrarConvocatoria, agregarConvocatoria, recargar, error, reintentar }}
    >
      {children}
    </ConvocatoriasContext.Provider>
  );
}
