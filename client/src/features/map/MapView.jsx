import { useEffect, useRef } from 'react'
import {
  Circle,
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

function FocusSelectedProfile({ profile, markerRefs }) {
  const map = useMap()

  useEffect(() => {
    if (!profile) {
      map.closePopup()
      return
    }

    map.setView(profile.coordinates, map.getZoom(), { animate: false })
    markerRefs.current.get(profile.id)?.openPopup()
  }, [map, profile, markerRefs])

  return null
}

export default function MapView({
  profiles,
  selectedProfile,
  onSelectProfile,
  demoPosition,
  alertRadius,
}) {
  const markerRefs = useRef(new Map())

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

      <Circle
        center={demoPosition}
        radius={alertRadius}
        interactive={false}
        pathOptions={{
          color: '#2563eb',
          fillOpacity: 0.12,
          weight: 2,
        }}
      />

      <CircleMarker
        center={demoPosition}
        radius={7}
        interactive={false}
        pathOptions={{
          color: '#fff',
          fillColor: '#2563eb',
          fillOpacity: 1,
          weight: 2,
        }}
      />

      {profiles.map((profile) => (
        <CircleMarker
          key={profile.id}
          ref={(marker) => {
            if (marker) {
              markerRefs.current.set(profile.id, marker)
            } else {
              markerRefs.current.delete(profile.id)
            }
          }}
          center={profile.coordinates}
          radius={8}
          pathOptions={{
            color: '#991b1b',
            fillColor: '#ef4444',
            fillOpacity: 0.9,
          }}
          eventHandlers={{
            click: () => onSelectProfile(profile.id),
          }}
        >
          <Popup>
            <strong>{profile.id}</strong>
            <br />
            Age: {profile.age}
            <br />
            Fictional profile · Demo location
          </Popup>
        </CircleMarker>
      ))}

      <FocusSelectedProfile profile={selectedProfile} markerRefs={markerRefs} />
    </MapContainer>
  )
}