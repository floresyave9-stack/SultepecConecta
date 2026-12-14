
import { apiFetch } from '../services/api'

function IniciarSesion({ cambiarPagina, alIniciarSesion }) {
  async function iniciar(evento) {
    evento.preventDefault()

    const formulario = evento.target
    const usuario = formulario.usuario.value.trim()
    const contrasena = formulario.contrasena.value

    try {
      const respuesta = await apiFetch('/api/usuarios/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          usuario,
          contrasena,
        }),
      })

      const datos = await respuesta.json()

      if (!respuesta.ok) {
        alert(datos.error || 'No se pudo iniciar sesión.')
        return
      }

      alIniciarSesion(datos.usuario)
      alert('¡Bienvenido! Has iniciado sesión correctamente.')
      cambiarPagina('panel')
    } catch (error) {
      alert('No se pudo conectar con el servidor.')
      console.error(error)
    }
  }

  return (
    <section className="formulario-cuenta">
      <div className="formulario-cuenta-contenido">
        <p className="etiqueta">Qué bueno tenerte de vuelta</p>
        <h2>Iniciar sesión</h2>

        <p>
          Ingresa a tu cuenta para administrar tus negocios.
        </p>

        <form onSubmit={iniciar}>
          <label htmlFor="usuario">Nombre de usuario</label>
          <input
            id="usuario"
            name="usuario"
            type="text"
            placeholder="Escribe tu usuario"
            required
          />

          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            name="contrasena"
            type="password"
            placeholder="Escribe tu contraseña"
            required
          />

          <button type="submit" className="boton-principal">
            Iniciar sesión
          </button>
        </form>

        <p className="texto-cuenta">
          ¿Todavía no tienes cuenta?
          <button
            type="button"
            onClick={() => cambiarPagina('registro')}
          >
            Crear cuenta
          </button>
        </p>

        <button
          type="button"
          className="boton-regresar"
          onClick={() => cambiarPagina('inicio')}
        >
          Regresar al inicio
        </button>
      </div>
    </section>
  )
}

export default IniciarSesion