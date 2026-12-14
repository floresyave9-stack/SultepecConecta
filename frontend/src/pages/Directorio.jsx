
import { useEffect, useState } from 'react'
import { listarNegocios } from '../services/negocios'
import NegocioCard from '../components/NegocioCard.jsx'

const categoriasBase = [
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
]

function Directorio({ cambiarPagina, categoriaInicial = 'Todos' }) {
  const [negocios, setNegocios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState(categoriaInicial)

  useEffect(() => {
    setCategoria(categoriaInicial)
  }, [categoriaInicial])

  useEffect(() => {
    async function cargarNegocios() {
      try {
        const datos = await listarNegocios()
        setNegocios(datos)
      } catch (error) {
        setError(error.message)
      } finally {
        setCargando(false)
      }
    }

    cargarNegocios()
  }, [])

  const categorias = [
    'Todos',
    ...new Set([
      ...categoriasBase,
      ...negocios.map((negocio) => negocio.categoria).filter(Boolean),
    ]),
  ]

  const negociosFiltrados = negocios.filter((negocio) => {
    const coincideBusqueda = [
      negocio.nombre,
      negocio.categoria,
      negocio.descripcion,
      negocio.ubicacion,
    ]
      .filter(Boolean)
      .some((dato) =>
        dato.toLowerCase().includes(busqueda.toLowerCase())
      )

    const coincideCategoria =
      categoria === 'Todos' || negocio.categoria === categoria

    return coincideBusqueda && coincideCategoria
  })

  return (
    <main className="directorio">
      <section className="directorio-intro">
        <p className="etiqueta">Explora Sultepec</p>
        <h2>Directorio de negocios y servicios</h2>
        <p>
          Encuentra comercios, servicios y productores de nuestra comunidad.
        </p>
      </section>

      <section className="directorio-busqueda">
        <input
          type="text"
          placeholder="Buscar negocios o servicios..."
          aria-label="Buscar negocios o servicios"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </section>

      <section className="categorias">
        <h3>Categorías</h3>

        <div className="categorias-lista">
          {categorias.map((nombre) => (
            <button
              key={nombre}
              type="button"
              className={categoria === nombre ? 'categoria-activa' : ''}
              onClick={() => setCategoria(nombre)}
            >
              {nombre}
            </button>
          ))}
        </div>
      </section>

      <section className="lista-negocios">
        <h3>
          {categoria === 'Todos'
            ? 'Todos los negocios'
            : `Negocios de ${categoria}`}
        </h3>

        {cargando && <p>Cargando negocios...</p>}

        {error && <p className="mensaje-error">{error}</p>}

        {!cargando && !error && negociosFiltrados.length === 0 && (
          <p>No se encontraron negocios en esta categoría.</p>
        )}

        {!cargando && !error && negociosFiltrados.length > 0 && (
          <div className="negocios-grid">
            {negociosFiltrados.map((negocio) => (
              <NegocioCard
                key={negocio.id}
                negocio={negocio}
                cambiarPagina={cambiarPagina}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Directorio
