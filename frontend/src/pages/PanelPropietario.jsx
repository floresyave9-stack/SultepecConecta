
import { useEffect, useState } from 'react'
import { apiFetch } from '../services/api'

function PanelPropietario({ usuario, cambiarPagina }) {
  const [negocios, setNegocios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [eliminando, setEliminando] = useState(null)

  async function cargarNegocios() {
    try {
      const respuesta = await apiFetch('/api/mis-negocios')
      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(datos.error || 'No se pudieron cargar tus negocios.')
      }

      setNegocios(datos)
      setError('')
    } catch (error) {
      setError(error.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarNegocios()
  }, [])

  async function eliminarNegocio(negocio) {
    const confirmar = window.confirm(
      `¿Estás segura de que deseas eliminar "${negocio.nombre}"? Esta acción no se puede deshacer.`
    )

    if (!confirmar) return

    setEliminando(negocio.id)
    setError('')

    try {
      const respuesta = await apiFetch(`/api/negocios/${negocio.id}`, {
        method: 'DELETE',
      })

      const resultado = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(
          resultado.error || 'No se pudo eliminar el negocio.'
        )
      }

      setNegocios((anteriores) =>
        anteriores.filter((elemento) => elemento.id !== negocio.id)
      )

      alert('El negocio se eliminó correctamente.')
    } catch (error) {
      setError(error.message)
    } finally {
      setEliminando(null)
    }
  }

  return (
    <section className="panel-propietario">
      <div className="panel-encabezado">
        <div>
          <p className="etiqueta">Panel de propietario</p>
          <h2>¡Hola, {usuario?.usuario}!</h2>
          <p>Administra los negocios que tienes registrados.</p>
        </div>

        <button
          type="button"
          className="boton-principal"
          onClick={() => cambiarPagina('agregar-negocio')}
        >
          + Agregar negocio
        </button>
      </div>

      <div className="panel-contenido">
        <h3>Mis negocios</h3>

        {cargando && <p>Cargando tus negocios...</p>}

        {error && <p className="mensaje-error">{error}</p>}

        {!cargando && negocios.length === 0 && (
          <div className="panel-vacio">
            <h3>Aún no tienes negocios registrados</h3>
            <p>Agrega tu primer negocio para que aparezca en el directorio.</p>

            <button
              type="button"
              className="boton-principal"
              onClick={() => cambiarPagina('agregar-negocio')}
            >
              Registrar mi primer negocio
            </button>
          </div>
        )}

        {!cargando && negocios.length > 0 && (
          <div className="mis-negocios-lista">
            {negocios.map((negocio) => (
              <article className="mi-negocio" key={negocio.id}>
                <div>
                  {negocio.imagen && (
                    <img
                      src={negocio.imagen}
                      alt={negocio.nombre}
                      className="negocio-imagen"
                    />
                  )}

                  <h3>{negocio.nombre}</h3>
                  <p>{negocio.categoria}</p>
                  <p>{negocio.ubicacion}</p>
                </div>

                <div className="acciones-negocio">
                  <button
                    type="button"
                    className="boton-secundario"
                    onClick={() => cambiarPagina('detalle', negocio.id)}
                  >
                    Ver información
                  </button>

                  <button
                    type="button"
                    className="boton-principal"
                    onClick={() =>
                      cambiarPagina('editar-negocio', negocio.id)
                    }
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    className="boton-eliminar"
                    disabled={eliminando === negocio.id}
                    onClick={() => eliminarNegocio(negocio)}
                  >
                    {eliminando === negocio.id
                      ? 'Eliminando...'
                      : 'Eliminar'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default PanelPropietario
