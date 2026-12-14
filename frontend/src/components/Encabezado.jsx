
import { useState } from 'react'

function Encabezado({ usuario, cambiarPagina, cerrarSesion }) {
  const [menuAbierto, setMenuAbierto] = useState(false)

  function seleccionarPagina(nombre) {
    cambiarPagina(nombre)
    setMenuAbierto(false)
  }

  return (
    <header className="encabezado">
      <div className="encabezado-contenido">
        <div className="encabezado-marca">
          <div>
            <h1>Sultepec Conecta</h1>
            <p>Directorio digital de servicios locales</p>
          </div>

          <div className="menu-cuenta">
            <button
              type="button"
              className="boton-menu"
              onClick={() => setMenuAbierto(!menuAbierto)}
              aria-label="Abrir menú de cuenta"
              aria-expanded={menuAbierto}
            >
              ⋮
            </button>

            {menuAbierto && (
              <div className="menu-desplegable">
                {usuario ? (
                  <>
                    <p className="menu-usuario">
                      Hola, {usuario.usuario}
                    </p>

                    <button
                      type="button"
                      onClick={() => seleccionarPagina('panel')}
                    >
                      Mi panel
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuAbierto(false)
                        cerrarSesion()
                      }}
                    >
                      Cerrar sesión
                    </button>
                  </>
                ) : (
                  <>
                    <p className="menu-usuario">Cuenta de propietario</p>

                    <button
                      type="button"
                      onClick={() => seleccionarPagina('registro')}
                    >
                      Crear cuenta
                    </button>

                    <button
                      type="button"
                      onClick={() => seleccionarPagina('login')}
                    >
                      Iniciar sesión
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Encabezado

