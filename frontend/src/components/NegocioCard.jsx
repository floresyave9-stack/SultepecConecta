
function NegocioCard({ negocio, cambiarPagina }) {
  return (
    <article className="negocio-card">
      <div className="negocio-imagen-contenedor">
        {negocio.imagen ? (
          <img
            src={negocio.imagen}
            alt={negocio.nombre}
            className="negocio-imagen"
          />
        ) : (
          <div className="negocio-sin-imagen">🏪</div>
        )}
      </div>

      <div className="negocio-contenido">
        <span className="negocio-categoria">
          {negocio.categoria}
        </span>

        <h4>{negocio.nombre}</h4>

        <p className="negocio-descripcion">
          {negocio.descripcion}
        </p>

        {negocio.ubicacion && (
          <p>📍 {negocio.ubicacion}</p>
        )}

        {negocio.horario && (
          <p>🕒 {negocio.horario}</p>
        )}

        <button
          type="button"
          className="boton-principal"
          onClick={() => cambiarPagina('detalle', negocio.id)}
        >
          Ver información
        </button>
      </div>
    </article>
  )
}

export default NegocioCard
