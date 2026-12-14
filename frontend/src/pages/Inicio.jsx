
const categorias = [
  {
    nombre: 'Alimentos y bebidas',
    icono: '🍔',
    descripcion: 'Restaurantes, cafeterías y panaderías.',
  },
  {
    nombre: 'Belleza y cuidado personal',
    icono: '💇',
    descripcion: 'Estéticas, barberías y salones de uñas.',
  },
  {
    nombre: 'Salud y farmacias',
    icono: '🏥',
    descripcion: 'Consultorios, dentistas y farmacias.',
  },
  {
    nombre: 'Abarrotes y minisúper',
    icono: '🛒',
    descripcion: 'Tiendas, misceláneas y minisúper.',
  },
  {
    nombre: 'Ropa, calzado y accesorios',
    icono: '👗',
    descripcion: 'Boutiques, zapaterías y accesorios.',
  },
  {
    nombre: 'Papelerías y artículos escolares',
    icono: '📚',
    descripcion: 'Papelerías y centros de copiado.',
  },
  {
    nombre: 'Transporte',
    icono: '🚗',
    descripcion: 'Taxis y transporte de pasajeros.',
  },
  {
    nombre: 'Hospedaje',
    icono: '🏨',
    descripcion: 'Hoteles, cabañas y alojamientos.',
  },
  {
    nombre: 'Construcción y reparaciones',
    icono: '🔧',
    descripcion: 'Plomería, electricidad y construcción.',
  },
  {
    nombre: 'Eventos y entretenimiento',
    icono: '🎉',
    descripcion: 'Salones de fiestas, decoración y sonido.',
  },
  {
    nombre: 'Agricultura y ganadería',
    icono: '🌱',
    descripcion: 'Viveros e insumos agropecuarios.',
  },
  {
    nombre: 'Talleres automotrices',
    icono: '🚘',
    descripcion: 'Mecánica y reparación de vehículos.',
  },
  {
    nombre: 'Tecnología y electrónica',
    icono: '💻',
    descripcion: 'Reparación de celulares y computadoras.',
  },
    {
    nombre: 'Turismo',
    icono: '🏞️',
    descripcion: 'Lugares turísticos, recorridos y atractivos de Sultepec.',
  },
]

function Inicio({ abrirDirectorio }) {
  const irAlDirectorio = () => abrirDirectorio('Todos')

  return (
    <div className="inicio-pagina">
      <section className="inicio-portada">
        <div className="inicio-texto">
          <span className="etiqueta">💜 Directorio comunitario</span>

          <h1>¡Conecta con lo mejor de Sultepec!</h1>

          <p>
            Descubre negocios, conoce los servicios de nuestra comunidad
            y encuentra lo que necesitas sin salir de casa.
          </p>

          <button
            type="button"
            className="boton-principal"
            onClick={irAlDirectorio}
          >
            Explorar directorio →
          </button>

          <span className="inicio-frase">
            Apoyemos juntos el comercio local ✨
          </span>
        </div>

        <div className="inicio-fotografia">
          <img
            src="https://sultepec.gob.mx/contenidos/sultepec/img/banner_2020_2_27_1582831114.4929.jpg"
            alt="Parroquia de San Juan Bautista en Sultepec"
          />
          <span>📍 Sultepec, Estado de México</span>
        </div>
      </section>

      <section className="inicio-bienvenida">
        <p className="etiqueta">Nuestra comunidad</p>
        <h2>Un lugar lleno de historia y tradición 🏡</h2>
        <p>
          Sultepec es conocido por sus calles empedradas, sus construcciones
          tradicionales y su riqueza histórica. En Sultepec Conecta queremos
          acercarte a los negocios y servicios que forman parte de nuestra
          comunidad.
        </p>
      </section>

      <section className="inicio-categorias">
        <div className="inicio-titulo-seccion">
          <div>
            <p className="etiqueta">Encuentra lo que buscas</p>
            <h2>Explora por categorías</h2>
          </div>

          <button
            type="button"
            className="boton-secundario"
            onClick={irAlDirectorio}
          >
            Ver todos →
          </button>
        </div>

        <div className="inicio-grid-categorias">
          {categorias.map((categoria) => (
            <button
              key={categoria.nombre}
              type="button"
              className="inicio-categoria"
              onClick={() => abrirDirectorio(categoria.nombre)}
            >
              <span>{categoria.icono}</span>
              <h3>{categoria.nombre}</h3>
              <p>{categoria.descripcion}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="inicio-invitacion">
        <div>
          <p className="etiqueta">Sultepec Conecta</p>
          <h2>¡Lo local tiene mucho que ofrecer!</h2>
          <p>
            Cada negocio forma parte de nuestra comunidad.
            Descubre, comparte y apoya el talento local.
          </p>
        </div>

        <button
          type="button"
          className="boton-principal"
          onClick={irAlDirectorio}
        >
          Conocer negocios
        </button>
      </section>
    </div>
  )
}

export default Inicio
