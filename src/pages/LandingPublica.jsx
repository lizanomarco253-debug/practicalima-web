import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import HeroPublico from '../components/HeroPublico'
import ConvocatoriasDestacadas from '../components/ConvocatoriasDestacadas'
import ComoFunciona from '../components/ComoFunciona'
import { apiFetch } from '../api'
import { estaVigente } from '../utils/catalogoUtils'
import { PASOS_LANDING as pasos } from '../constants/catalogos'
import '../styles/LandingPublica.css'

function LandingPublica() {
  const [filtros, setFiltros] = useState({ puesto: '', carrera: '' })
  const [convocatorias, setConvocatorias] = useState([])

  // GET /api/convocatorias: solo se destacan las vigentes
  useEffect(() => {
    const controlador = new AbortController()
    apiFetch('/api/convocatorias', { signal: controlador.signal })
      .then((data) => {
        if (Array.isArray(data)) setConvocatorias(data.filter(estaVigente))
      })
      .catch(() => {})
    return () => controlador.abort()
  }, [])

  const estadisticas = {
    vigentes: convocatorias.length,
    empresas: new Set(convocatorias.map((convocatoria) => convocatoria.empresaId)).size,
    carreras: new Set(convocatorias.flatMap((convocatoria) => convocatoria.carreras)).size,
  }

  const convocatoriasVisibles = convocatorias.filter((convocatoria) => {
    const coincidePuesto = convocatoria.puesto
      .toLocaleLowerCase('es')
      .includes(filtros.puesto.toLocaleLowerCase('es'))
    const coincideCarrera = !filtros.carrera || convocatoria.carreras.includes(filtros.carrera)

    return coincidePuesto && coincideCarrera
  }).slice(0, 4)

  return (
    <>
      <HeroPublico onSearch={setFiltros} estadisticas={estadisticas} />
      <section id="convocatorias" aria-labelledby="convocatorias-titulo">
        <div className="head">
          <h2 id="convocatorias-titulo">Convocatorias destacadas</h2>
          <a href="#convocatorias">Ver todas las convocatorias →</a>
        </div>

        <ConvocatoriasDestacadas convocatorias={convocatoriasVisibles} />
        <ComoFunciona pasos={pasos} />

        <div className="publicar">
          <div>
            <h3>¿Buscas practicantes de la Universidad de Lima?</h3>
            <p>Publica tu convocatoria y recibe postulaciones filtradas por carrera y ciclo.</p>
          </div>
          <Link to="/publicar">Publicar convocatoria</Link>
        </div>
      </section>
    </>
  )
}

export default LandingPublica
