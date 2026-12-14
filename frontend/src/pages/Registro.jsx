
import { apiFetch } from '../services/api'

function Registro({ cambiarPagina }) {
  async function registrar(evento) {
    evento.preventDefault()

    const formulario = evento.target
    const usuario = formulario.usuario.value.trim()
    const contrasena = formulario.contrasena.value
    const confirmar = formulario.confirmar.value

    if (contrasena !== confirmar) {
      alert('Las contraseñas no coinciden.')
      return
    }

    try {
      const respuesta = await apiFetch('/api/usuarios/registro', {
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
        alert(datos.error || 'No se pudo crear la cuenta.')
        return
      }

      alert('¡Cuenta creada correctamente! Ahora puedes iniciar sesión.')

      cambiarPagina('login')
    } catch (error) {
      alert('No se pudo conectar con el servidor.')
      console.error(error)
    }
  }

  return (
    <section className="formulario-cuenta">
      <div className="formulario-cuenta-contenido">
        <p className="etiqueta">Únete a nuestra comunidad</p>
        <h2>Crear cuenta de propietario</h2>

        <p>
          Registra tu cuenta para publicar y administrar tus negocios
          en Sultepec Conecta.
        </p>

        <form onSubmit={registrar}>
          <label htmlFor="usuario">Nombre de usuario</label>
          <input
            id="usuario"
            name="usuario"
            type="text"
            placeholder="Escribe tu usuario"
            minLength="3"
            required
          />

          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            name="contrasena"
            type="password"
            placeholder="Mínimo 8 caracteres"
            minLength="8"
            required
          />

          <label htmlFor="confirmar">Confirmar contraseña</label>
          <input
            id="confirmar"
            name="confirmar"
            type="password"
            placeholder="Repite tu contraseña"
            minLength="8"
            required
          />

          <button type="submit" className="boton-principal">
            Crear cuenta
          </button>
        </form>

        <p className="texto-cuenta">
          ¿Ya tienes una cuenta?
          <button
            type="button"
            onClick={() => cambiarPagina('login')}
          >
            Iniciar sesión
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

export default Registro
