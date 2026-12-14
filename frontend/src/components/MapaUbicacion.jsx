
import { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const CENTRO_SULTEPEC = [18.8667, -99.9667]

const marcador = new L.Icon({
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

function MoverMapa({ posicion }) {
  const mapa = useMap()

  useEffect(() => {
    mapa.setView(posicion, mapa.getZoom())
  }, [mapa, posicion])

  return null
}

function SeleccionarMarcador({ posicion, cambiarPosicion }) {
  useMapEvents({
    click(evento) {
      cambiarPosicion([
        evento.latlng.lat,
        evento.latlng.lng,
      ])
    },
  })

  return (
    <Marker
      position={posicion}
      icon={marcador}
      draggable={true}
      eventHandlers={{
        dragend(evento) {
          const punto = evento.target.getLatLng()

          cambiarPosicion([
            punto.lat,
            punto.lng,
          ])
        },
      }}
    />
  )
}

function MapaUbicacion({
  onSeleccionar,
  posicionInicial,
}) {
  const [posicion, setPosicion] = useState(
    posicionInicial || CENTRO_SULTEPEC
  )

  const [obteniendoDireccion, setObteniendoDireccion] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (
      posicionInicial &&
      Number.isFinite(Number(posicionInicial[0])) &&
      Number.isFinite(Number(posicionInicial[1]))
    ) {
      const nuevaPosicion = [
        Number(posicionInicial[0]),
        Number(posicionInicial[1]),
      ]

      setPosicion(nuevaPosicion)
    }
  }, [posicionInicial?.[0], posicionInicial?.[1]])

  async function actualizarPosicion(nuevaPosicion) {
    setPosicion(nuevaPosicion)
    setError('')
    setObteniendoDireccion(true)

    try {
      const parametros = new URLSearchParams({
        lat: String(nuevaPosicion[0]),
        lon: String(nuevaPosicion[1]),
        format: 'jsonv2',
      })

      const respuesta = await fetch(
        `https://nominatim.openstreetmap.org/reverse?${parametros}`
      )

      if (!respuesta.ok) {
        throw new Error('No se pudo obtener la dirección.')
      }

      const datos = await respuesta.json()
      const direccion = datos.display_name || ''

      onSeleccionar?.({
        latitud: nuevaPosicion[0],
        longitud: nuevaPosicion[1],
        ubicacion: direccion,
      })

      if (!direccion) {
        setError(
          'No se encontró una dirección para este punto. Puedes escribirla manualmente.'
        )
      }
    } catch (error) {
      console.error(error)

      onSeleccionar?.({
        latitud: nuevaPosicion[0],
        longitud: nuevaPosicion[1],
        ubicacion: '',
      })

      setError(
        'No se pudo obtener la dirección. Puedes escribirla manualmente.'
      )
    } finally {
      setObteniendoDireccion(false)
    }
  }

  return (
    <div className="selector-mapa">
      <MapContainer
        center={posicion}
        zoom={15}
        scrollWheelZoom={true}
        style={{
          height: '350px',
          width: '100%',
          borderRadius: '14px',
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MoverMapa posicion={posicion} />

        <SeleccionarMarcador
          posicion={posicion}
          cambiarPosicion={actualizarPosicion}
        />
      </MapContainer>

      {obteniendoDireccion && (
        <p>Obteniendo dirección...</p>
      )}

      {error && (
        <p className="mensaje-error">{error}</p>
      )}

      <p className="coordenadas-mapa">
        Latitud: {posicion[0].toFixed(6)} | Longitud:{' '}
        {posicion[1].toFixed(6)}
      </p>
    </div>
  )
}

export default MapaUbicacion


