
import { useEffect, useState } from 'react'
import MapaUbicacion from '../components/MapaUbicacion.jsx'
import { apiFetch } from '../services/api'

const categorias = [
  'Alimentos y bebidas',
  'Belleza y cuidado personal',
  'Salud y farmacias',
  'Abarrotes y minisúper',
  'Ropa, calzado y accesorios',
  'Papelerías y artículos escolares',
  'Transporte',
  'Hospedaje',
  'Construcción y reparaciones',
  'Eventos y entretenimiento',
  'Agricultura y ganadería',
  'Talleres automotrices',
  'Tecnología y electrónica',
  'Turismo',
]

const formatosPermitidos = [
  'image/jpeg',
  'image/png',
  'image/webp',
]

function EditarNegocio({ negocioId, cambiarPagina }) {
  const [formulario, setFormulario] = useState({
    nombre: '',
    categoria: '',
    descripcion: '',
    horario: '',
    telefono: '',
    ubicacion: '',
    latitud: 18.8667,
    longitud: -99.9667,
  })

  const [imagenActual, setImagenActual] = useState('')
  const [imagenNueva, setImagenNueva] = useState(null)

  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function cargarNegocio() {
      try {
        setCargando(true)
        setError('')

        const respuesta = await apiFetch(`/api/negocios/${negocioId}`)
        const datos = await respuesta.json()

        if (!respuesta.ok) {
          throw new Error(
            datos.error || 'No se pudo cargar el negocio.'
          )
        }

        setFormulario({
          nombre: datos.nombre || '',
          categoria: datos.categoria || '',
          descripcion: datos.descripcion || '',
          horario: datos.horario || '',
          telefono: datos.telefono || '',
          ubicacion: datos.ubicacion || '',
          latitud: datos.latitud ?? 18.8667,
          longitud: datos.longitud ?? -99.9667,
        })

        setImagenActual(datos.imagen || '')
      } catch (error) {
        setError(error.message)
      } finally {
        setCargando(false)
      }
    }

    if (negocioId) {
      cargarNegocio()
    }
  }, [negocioId])

  function cambiarCampo(evento) {
    const { name, value } = evento.target

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }))
  }

  function seleccionarImagen(evento) {
    const archivo = evento.target.files?.[0]

    if (!archivo) {
      setImagenNueva(null)
      return
    }

    if (!formatosPermitidos.includes(archivo.type)) {
      setError('Utiliza una fotografía JPG, PNG o WEBP.')
      setImagenNueva(null)
      evento.target.value = ''
      return
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setError('La fotografía debe pesar máximo 5 MB.')
      setImagenNueva(null)
      evento.target.value = ''
      return
    }

    setImagenNueva(archivo)
    setError('')
  }

  async function guardarCambios(evento) {
    evento.preventDefault()

    setGuardando(true)
    setError('')

    try {
      const datos = new FormData()

      Object.entries(formulario).forEach(([campo, valor]) => {
        datos.append(campo, valor)
      })

      if (imagenNueva) {
        datos.append('imagen', imagenNueva)
      }

      const respuesta = await apiFetch(
        `/api/negocios/${negocioId}`,
        {
          method: 'PUT',
          body: datos,
        }
      )

      const resultado = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(
          resultado.error || 'No se pudieron guardar los cambios.'
        )
      }

      alert('¡Negocio actualizado correctamente!')
      cambiarPagina('panel')
    } catch (error) {
      setError(error.message)
    } finally {
      setGuardando(false)
    }
  }

  if (cargando) {
    return (
      <section className="formulario-cuenta">
        <div className="formulario-cuenta-contenido">
          <p>Cargando información del negocio...</p>
        </div>
      </section>
    )
  }

  if (error && !formulario.nombre) {
    return (
      <section className="formulario-cuenta">
        <div className="formulario-cuenta-contenido">
          <h2>No se pudo cargar el negocio</h2>
          <p>{error}</p>

          <button
            type="button"
            className="boton-regresar"
            onClick={() => cambiarPagina('panel')}
          >
            Regresar a mi panel
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="formulario-cuenta">
      <div className="formulario-cuenta-contenido">
        <p className="etiqueta">Panel de propietario</p>
        <h2>Editar negocio</h2>
        <p>Actualiza la información de tu negocio.</p>

        <form onSubmit={guardarCambios} encType="multipart/form-data">

          <label htmlFor="nombre">Nombre del negocio</label>
          <input
            id="nombre"
            name="nombre"
            value={formulario.nombre}
            onChange={cambiarCampo}
            required
          />

          <label htmlFor="categoria">Categoría</label>
          <select
            id="categoria"
            name="categoria"
            value={formulario.categoria}
            onChange={cambiarCampo}
            required
          >
            <option value="" disabled>
              Selecciona una categoría
            </option>

            {!categorias.includes(formulario.categoria) &&
              formulario.categoria && (
                <option value={formulario.categoria}>
                  {formulario.categoria}
                </option>
              )}

            {categorias.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </select>

          <label htmlFor="descripcion">Descripción</label>
          <textarea
            id="descripcion"
            name="descripcion"
            rows="4"
            value={formulario.descripcion}
            onChange={cambiarCampo}
            required
          />

          <label htmlFor="horario">Horario</label>
          <input
            id="horario"
            name="horario"
            placeholder="Ej. Lunes a sábado, 9:00 a 18:00"
            value={formulario.horario}
            onChange={cambiarCampo}
            required
          />

          <label htmlFor="telefono">Teléfono (opcional)</label>
          <input
            id="telefono"
            name="telefono"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]{10}"
            maxLength={10}
            minLength={10}
            title="Si ingresas un teléfono, debe tener exactamente 10 dígitos."
            placeholder="No es obligatorio"
            value={formulario.telefono}
            onChange={cambiarCampo}
          />

          <label>Ubicación del negocio</label>

          <MapaUbicacion
            onSeleccionar={(nuevaUbicacion) => {
              setFormulario((anterior) => ({
                ...anterior,
                latitud: nuevaUbicacion.latitud,
                longitud: nuevaUbicacion.longitud,
                ubicacion: nuevaUbicacion.ubicacion,
              }))
            }}
            posicionInicial={[
              formulario.latitud,
              formulario.longitud,
            ]}
          />

          <label htmlFor="ubicacion">
            Dirección seleccionada
          </label>

          <input
            id="ubicacion"
            name="ubicacion"
            value={formulario.ubicacion}
            onChange={cambiarCampo}
            placeholder="Busca y selecciona un lugar en el mapa"
            required
          />

          <input
            type="hidden"
            name="latitud"
            value={formulario.latitud}
            readOnly
          />

          <input
            type="hidden"
            name="longitud"
            value={formulario.longitud}
            readOnly
          />

          <div className="seccion-fotografias">
            <h3>Fotografía del negocio</h3>

            <p className="texto-ayuda">
              Puedes tener una fotografía. Debe pesar máximo 5 MB.
            </p>

            {imagenActual && (
              <div className="imagen-actual">
                <p><strong>Fotografía actual:</strong></p>
                <img
                  src={imagenActual}
                  alt="Fotografía actual del negocio"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '200px',
                    objectFit: 'contain',
                    borderRadius: '12px',
                  }}
                />
              </div>
            )}

            <label htmlFor="imagen">
              {imagenActual
                ? 'Seleccionar una nueva fotografía'
                : 'Agregar fotografía'}
            </label>

            <input
              id="imagen"
              name="imagen"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={seleccionarImagen}
            />

            {imagenNueva && (
              <p className="texto-ayuda">
                Nueva fotografía seleccionada: {imagenNueva.name}
              </p>
            )}

            <p className="texto-ayuda">
              Si no seleccionas otra fotografía, se conservará la actual.
            </p>
          </div>

          {error && (
            <p className="mensaje-error">{error}</p>
          )}

          <button
            type="submit"
            className="boton-principal"
            disabled={guardando}
          >
            {guardando
              ? 'Guardando cambios...'
              : 'Guardar cambios'}
          </button>
        </form>

        <button
          type="button"
          className="boton-regresar"
          onClick={() => cambiarPagina('panel')}
        >
          Regresar a mi panel
        </button>
      </div>
    </section>
  )
}

export default EditarNegocio

