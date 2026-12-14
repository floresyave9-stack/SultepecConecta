
import { useState } from 'react'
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

function AgregarNegocio({ cambiarPagina }) {
  const [ubicacion, setUbicacion] = useState({
    latitud: 18.8667,
    longitud: -99.9667,
    ubicacion: '',
  })

  const [imagen, setImagen] = useState(null)
  const [errorImagen, setErrorImagen] = useState('')

  function seleccionarImagen(evento) {
    const archivo = evento.target.files?.[0]

    if (!archivo) {
      setImagen(null)
      setErrorImagen('')
      return
    }

    const formatosPermitidos = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!formatosPermitidos.includes(archivo.type)) {
      setImagen(null)
      setErrorImagen('Utiliza una imagen JPG, PNG o WEBP.')
      evento.target.value = ''
      return
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setImagen(null)
      setErrorImagen('La imagen debe pesar máximo 5 MB.')
      evento.target.value = ''
      return
    }

    setImagen(archivo)
    setErrorImagen('')
  }

  async function registrar(evento) {
    evento.preventDefault()

    const formulario = evento.target
    const datos = new FormData(formulario)

    if (imagen) {
      datos.append('imagen', imagen)
    }

    try {
      const respuesta = await apiFetch('/api/negocios', {
        method: 'POST',
        body: datos,
      })

      const resultado = await respuesta.json()

      if (!respuesta.ok) {
        alert(resultado.error || 'No se pudo registrar el negocio.')
        return
      }

      alert('¡Negocio registrado correctamente!')
      cambiarPagina('panel')
    } catch (error) {
      console.error(error)
      alert('No se pudo conectar con el servidor.')
    }
  }

  return (
    <section className="formulario-cuenta">
      <div className="formulario-cuenta-contenido">
        <p className="etiqueta">Nuevo registro</p>
        <h2>Agregar negocio</h2>
        <p>
          Comparte la información de tu negocio con la comunidad.
        </p>

        <form onSubmit={registrar} encType="multipart/form-data">
          <label htmlFor="nombre">Nombre del negocio</label>
          <input
            id="nombre"
            name="nombre"
            required
          />

          <label htmlFor="categoria">Categoría</label>
          <select
            id="categoria"
            name="categoria"
            required
            defaultValue=""
          >
            <option value="" disabled>
              Selecciona una categoría
            </option>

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
            required
          />

          <label htmlFor="horario">Horario</label>
          <input
            id="horario"
            name="horario"
            placeholder="Ej. Lunes a sábado, 9:00 a 18:00"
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
          />

          <label>Ubicación del negocio</label>
          <MapaUbicacion onSeleccionar={setUbicacion} />

          <label htmlFor="ubicacion">Dirección seleccionada</label>
          <input
            id="ubicacion"
            name="ubicacion"
            value={ubicacion.ubicacion}
            onChange={(evento) =>
              setUbicacion({
                ...ubicacion,
                ubicacion: evento.target.value,
              })
            }
            placeholder="Busca y selecciona un lugar en el mapa"
            required
          />

          <input
            type="hidden"
            name="latitud"
            value={ubicacion.latitud}
            readOnly
          />

          <input
            type="hidden"
            name="longitud"
            value={ubicacion.longitud}
            readOnly
          />

          <label htmlFor="imagen">
            Fotografía del negocio (opcional)
          </label>

          <p className="texto-ayuda">
            Selecciona una fotografía en formato JPG, PNG o WEBP.
            El tamaño máximo es de 5 MB.
          </p>

          <input
            id="imagen"
            name="imagen"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={seleccionarImagen}
          />

          {errorImagen && (
            <p className="mensaje-error">
              {errorImagen}
            </p>
          )}

          {imagen && (
            <div className="imagenes-seleccionadas">
              <p>
                <strong>Fotografía seleccionada:</strong>
              </p>
              <span>{imagen.name}</span>
            </div>
          )}

          <button
            type="submit"
            className="boton-principal"
          >
            Guardar negocio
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

export default AgregarNegocio
