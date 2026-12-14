function Navegacion({ cambiarPagina, paginaActual }) {
  const opciones = [
    { id: 'inicio', nombre: 'Inicio' },
    { id: 'directorio', nombre: 'Directorio' },
    { id: 'acerca', nombre: 'Acerca de' },
  ]

  return (
    <nav className="navegacion">
      <div className="navegacion-contenido">
        {opciones.map((opcion) => (
          <button
            key={opcion.id}
            className={
              paginaActual === opcion.id
                ? 'boton-nav activo'
                : 'boton-nav'
            }
            onClick={() => cambiarPagina(opcion.id)}
          >
            {opcion.nombre}
          </button>
        ))}
      </div>
    </nav>
  )
}

export default Navegacion