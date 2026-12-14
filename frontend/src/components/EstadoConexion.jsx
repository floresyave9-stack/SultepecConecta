
function EstadoConexion({ cargando, error, datos }) {
  if (cargando) {
    return (
      <section className="estado cargando">
        <h3>Estado de conexión</h3>
        <p>Conectando con el servidor...</p>
        <span>Por favor, espera un momento.</span>
      </section>
    )
  }

  if (error) {
    return (
      <section className="estado error">
        <h3>Estado de conexión</h3>
        <p>No se pudo conectar con el servidor.</p>
        <span>{error}</span>
      </section>
    )
  }

  return (
    <section className="estado exito">
      <h3>Estado de conexión</h3>
      <p>
        {datos?.mensaje || 'Servidor conectado correctamente.'}
      </p>
      <span>
        Estado: {datos?.estado || 'Conectado'}
      </span>
    </section>
  )
}

export default EstadoConexion
