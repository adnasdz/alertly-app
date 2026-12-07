import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

export default function MapView() {
  return (
    <MapContainer
      center={[43.8563, 18.4131]}
      zoom={13}
      style={{ height: '60vh', width: '100%' }}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
<CircleMarker
  center={[43.8563, 18.4131]}
  radius={8}
  pathOptions={{
    color: '#991b1b',
    fillColor: '#ef4444',
    fillOpacity: 0.9,
  }}
>
  <Popup>
    <strong>ALT-001</strong>
    <br />
    Age: 21
    <br />
    Fictional profile · Demo location
  </Popup>
</CircleMarker>
    </MapContainer>
  )
}