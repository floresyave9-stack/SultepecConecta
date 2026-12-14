
import { useEffect, useState } from 'react'
import { apiFetch } from '../services/api'

function DetalleNegocio({
  negocioId,
  cambiarPagina,
  origen = 'directorio',
}) {
  const [negocio, setNegocio] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const paginaRegreso = origen === 'panel' ? 'panel' : 'directorio'

  const textoRegreso =
    origen === 'panel'
      ? '← Volver a mi panel'
      : '← Volver al directorio'

  useEffect(() => {
    async function cargarNegocio() {
      try {
        setCargando(true)
        setError('')

        const respuesta = await apiFetch(`/api/negocios/${negocioId}`)
        const datos = await respuesta.json()

        if (!respuesta.ok) {
          throw new Error(
            datos.error || 'No se encontró el negocio.'
          )
        }

        setNegocio(datos)
      } catch (error) {
        setError(error.message)
      } finally {
        setCargando(false)
      }
    }

    if (negocioId) cargarNegocio()
  }, [negocioId])

  if (cargando) {
    return <p>Cargando información del negocio...</p>
  }

  if (error || !negocio) {
    return (
      <section className="hero">
        <h2>No se pudo cargar el negocio</h2>
        <p>{error}</p>

        <button
          type="button"
          className="boton-principal"
          onClick={() => cambiarPagina(paginaRegreso)}
        >
          {textoRegreso}
        </button>
      </section>
    )
  }

  const enlaceMapa =
    negocio.latitud != null && negocio.longitud != null
      ? `https://www.google.com/maps?q=${negocio.latitud},${negocio.longitud}`
      : null

  const enlaceWhatsApp = negocio.telefono
    ? `https://wa.me/52${negocio.telefono.replace(/\D/g, '')}`
    : null

  return (
    <section className="detalle-negocio">

      <button
        type="button"
        className="boton-secundario"
        onClick={() => cambiarPagina(paginaRegreso)}
      >
        {textoRegreso}
      </button>

      {/* FOTOGRAFÍA DEL NEGOCIO */}
      {negocio.imagen ? (
        <div className="galeria-detalle">
          <div className="galeria-imagen-principal">
            <img
              src={negocio.imagen}
              alt={`Fotografía de ${negocio.nombre}`}
              className="detalle-imagen"
            />
          </div>
        </div>
      ) : (
        <div className="detalle-sin-imagen">
          <span>📷</span>
          <p>Este negocio todavía no tiene fotografía.</p>
        </div>
      )}

      {/* INFORMACIÓN DEL NEGOCIO */}
      <div className="detalle-encabezado">
        <h2>{negocio.nombre}</h2>

        {negocio.categoria && (
          <span className="negocio-categoria">
            {negocio.categoria}
          </span>
        )}
      </div>

      {negocio.descripcion && (
        <p>{negocio.descripcion}</p>
      )}

      <h3>Información del negocio</h3>

      {negocio.horario && (
        <p>🕒 {negocio.horario}</p>
      )}

      {negocio.telefono && (
        <p>
          📞{' '}
          <a href={`tel:${negocio.telefono}`}>
            {negocio.telefono}
          </a>
        </p>
      )}

      {negocio.ubicacion && (
        <p>📍 {negocio.ubicacion}</p>
      )}

      {enlaceMapa && (
        <p>
          <a
            href={enlaceMapa}
            target="_blank"
            rel="noreferrer"
          >
            Ver ubicación en Google Maps
          </a>
        </p>
      )}

      {enlaceWhatsApp && (
        <a
          href={enlaceWhatsApp}
          target="_blank"
          rel="noreferrer"
          className="boton-principal"
        >
          Contactar por WhatsApp
        </a>
      )}

    </section>
  )
}

export default DetalleNegocio

