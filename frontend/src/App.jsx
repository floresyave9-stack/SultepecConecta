
import { useEffect, useState } from 'react'
import Encabezado from './components/Encabezado.jsx'
import Navegacion from './components/Navegacion.jsx'
import Inicio from './pages/Inicio.jsx'
import Directorio from './pages/Directorio.jsx'
import Registro from './pages/Registro.jsx'
import IniciarSesion from './pages/IniciarSesion.jsx'
import PanelPropietario from './pages/PanelPropietario.jsx'
import AgregarNegocio from './pages/AgregarNegocio.jsx'
import DetalleNegocio from './pages/DetalleNegocio.jsx'
import EditarNegocio from './pages/EditarNegocio.jsx'
import { apiFetch } from './services/api'
import './App.css'

function App() {
  const [pagina, setPagina] = useState('inicio')
  const [usuario, setUsuario] = useState(null)
  const [cargandoSesion, setCargandoSesion] = useState(true)
  const [negocioSeleccionado, setNegocioSeleccionado] = useState(null)
  const [origenDetalle, setOrigenDetalle] = useState('directorio')
  const [categoriaInicial, setCategoriaInicial] = useState('Todos')

  function cambiarPagina(nuevaPagina, negocioId = null) {
    if (nuevaPagina === 'detalle') {
      setOrigenDetalle(pagina === 'panel' ? 'panel' : 'directorio')
    }

    if (nuevaPagina === 'directorio') {
      setCategoriaInicial('Todos')
    }

    setPagina(nuevaPagina)

    if (negocioId !== null) {
      setNegocioSeleccionado(negocioId)
    }
  }

  function abrirDirectorio(categoria = 'Todos') {
    setCategoriaInicial(categoria)
    setPagina('directorio')
  }

  useEffect(() => {
    async function consultarSesion() {
      try {
        const respuesta = await apiFetch('/api/usuarios/sesion')
        const datos = await respuesta.json()

        if (datos.autenticado) {
          setUsuario(datos.usuario)
        }
      } catch (error) {
        console.error('No se pudo consultar la sesión:', error)
      } finally {
        setCargandoSesion(false)
      }
    }

    consultarSesion()
  }, [])

  async function cerrarSesion() {
    try {
      const respuesta = await apiFetch('/api/usuarios/logout', {
        method: 'POST',
      })

      if (!respuesta.ok) {
        alert('No se pudo cerrar la sesión.')
        return
      }

      setUsuario(null)
      setPagina('inicio')
    } catch (error) {
      console.error(error)
      alert('No se pudo conectar con el servidor.')
    }
  }

  return (
    <>
      <Encabezado
        usuario={usuario}
        cambiarPagina={cambiarPagina}
        cerrarSesion={cerrarSesion}
      />

      <Navegacion
        cambiarPagina={cambiarPagina}
        paginaActual={pagina}
      />

      <main className="contenido">
        {pagina === 'inicio' && (
          <Inicio
            cambiarPagina={cambiarPagina}
            abrirDirectorio={abrirDirectorio}
          />
        )}

        {pagina === 'directorio' && (
          <Directorio
            cambiarPagina={cambiarPagina}
            categoriaInicial={categoriaInicial}
          />
        )}

        {pagina === 'detalle' && (
          <DetalleNegocio
            negocioId={negocioSeleccionado}
            cambiarPagina={cambiarPagina}
            origen={origenDetalle}
          />
        )}

        {pagina === 'acerca' && (
          <section className="hero">
            <p className="etiqueta">Conócenos</p>
            <h2>Acerca de Sultepec Conecta</h2>
            <p className="descripcion">
              Somos un directorio digital que busca conectar a la comunidad
              con los negocios y servicios locales de Sultepec.
            </p>
          </section>
        )}

        {pagina === 'registro' && (
          <Registro cambiarPagina={cambiarPagina} />
        )}

        {pagina === 'login' && (
          <IniciarSesion
            cambiarPagina={cambiarPagina}
            alIniciarSesion={(datosUsuario) => setUsuario(datosUsuario)}
          />
        )}

        {pagina === 'panel' && (
          cargandoSesion ? (
            <p>Comprobando tu sesión...</p>
          ) : usuario ? (
            <PanelPropietario
              usuario={usuario}
              cambiarPagina={cambiarPagina}
            />
          ) : (
            <section className="hero">
              <h2>Necesitas iniciar sesión</h2>
              <button
                className="boton-principal"
                onClick={() => cambiarPagina('login')}
              >
                Iniciar sesión
              </button>
            </section>
          )
        )}

        {pagina === 'agregar-negocio' && usuario && (
          <AgregarNegocio cambiarPagina={cambiarPagina} />
        )}

        {pagina === 'editar-negocio' && usuario && (
          <EditarNegocio
            negocioId={negocioSeleccionado}
            cambiarPagina={cambiarPagina}
          />
        )}
      </main>

      <footer className="pie">
        <p>Sultepec Conecta | Conectando a nuestra comunidad</p>
      </footer>
    </>
  )
}

export default App

