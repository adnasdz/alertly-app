import { useEffect } from 'react'
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { CARTO_KEY, CARTO_URL, MAP_ATTRIBUTION } from '../map/basemap.js'
import { DEMO_START } from '../map/data/demoRoute.js'
import 'leaflet/dist/leaflet.css'

function ClickHandler({ onPick }) {
  useMapEvents({
    click: ({ latlng }) => {
      const { lat, lng } = latlng.wrap()
      onPick(lat.toFixed(6), lng.toFixed(6))
    },
  })
  return null
}

function ShowPosition({ latitude, longitude }) {
  const map = useMap()

  useEffect(() => {
    if (latitude === null) return
    const position = [latitude, longitude]
    if (!map.getBounds().contains(position)) map.setView(position)
  }, [map, latitude, longitude])

  return null
}

function toCoordinate(value, limit) {
  const number = Number(value)
  return String(value).trim() !== '' && Math.abs(number) <= limit ? number : null
}

/** Click the map to fill in the coordinates. The number fields stay available for the keyboard. */
export default function CoordinatePicker({ latitude, longitude, onPick }) {
  const lat = toCoordinate(latitude, 90)
  const lng = toCoordinate(longitude, 180)
  const position = lat !== null && lng !== null ? [lat, lng] : null

  if (!CARTO_KEY) {
    return <p className="admin-map-help">The map needs a CARTO key in client/.env.local. You can still type the coordinates.</p>
  }

  return (
    <div className="admin-map">
      <p className="admin-map-help">Click the map to set the coordinates, or type them above.</p>
      <MapContainer center={position ?? DEMO_START} zoom={14} scrollWheelZoom={false}>
        <TileLayer
          url={`${CARTO_URL}/dark_all/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`}
          subdomains="abcd"
          attribution={MAP_ATTRIBUTION}
        />
        <ClickHandler onPick={onPick} />
        <ShowPosition latitude={position && lat} longitude={position && lng} />
        {position && (
          <CircleMarker center={position} radius={9} pathOptions={{ color: '#8ddbc4', fillOpacity: 0.7 }} interactive={false} />
        )}
      </MapContainer>
    </div>
  )
}
