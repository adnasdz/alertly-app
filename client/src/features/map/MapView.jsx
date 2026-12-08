import { useEffect, useRef } from 'react'
import {
  Circle,
  CircleMarker,
  MapContainer,
  Pane,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet'
import { DEMO_ROUTE } from './demoRoute.js'
import 'leaflet/dist/leaflet.css'

const CARTO_KEY = import.meta.env.VITE_CARTO_BASEMAP_KEY
const CARTO_URL = 'https://{s}.basemaps.cartocdn.com'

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

function RecenterMapButton({ position }) {
  const map = useMap()

  return (
    <button
      type="button"
      className="map-recenter-button"
      onClick={(event) => {
        event.stopPropagation()
        map.panTo(position, { animate: false })
      }}
    >
      Recenter Map
    </button>
  )
}

export default function MapView({
  profiles,
  selectedProfile,
  onSelectProfile,
  demoPosition,
  demoStep,
  alertRadius,
}) {
  const markerRefs = useRef(new Map())

  return (
    <MapContainer
      center={[43.8563, 18.4131]}
      zoom={14}
      style={{ width: '100%' }}
    >

<svg
  width="0"
  height="0"
  aria-hidden="true"
  style={{ position: 'absolute', pointerEvents: 'none' }}
>
  <defs>
    <filter id="alertly-map-tint" colorInterpolationFilters="sRGB">
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0.051 1" />
        <feFuncG type="table" tableValues="0.078 0.8" />
        <feFuncB type="table" tableValues="0.141 0.65" />
      </feComponentTransfer>
    </filter>
  </defs>
</svg>

      <TileLayer
        url={`${CARTO_URL}/dark_nolabels/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`}
        subdomains="abcd"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />

      <Pane
        name="place-labels"
        className="alertly-map-labels"
        style={{ zIndex: 350, pointerEvents: 'none' }}
      >
        <TileLayer
          url={`${CARTO_URL}/dark_only_labels/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`}
          subdomains="abcd"
        />
      </Pane>

<Polyline
  positions={DEMO_ROUTE}
  interactive={false}
  pathOptions={{
    color: '#82afff',
    weight: 3,
    opacity: 0.3,
  }}
/>

{demoStep > 0 && (
  <Polyline
    positions={DEMO_ROUTE.slice(0, demoStep + 1)}
    interactive={false}
    pathOptions={{
      color: '#82afff',
      weight: 4,
      opacity: 0.95,
    }}
  />
)}

      <Circle
        center={demoPosition}
        radius={alertRadius}
        interactive={false}
        pathOptions={{
          color: '#82AFFF',
          fillColor: '#82AFFF',
          fillOpacity: 0.16,
          weight: 2,
        }}
      />

      <CircleMarker
        center={demoPosition}
        radius={7}
        interactive={false}
        pathOptions={{
          color: '#fff',
          fillColor: '#82AFFF',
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
          radius={7}
          pathOptions={{
            color: '#fcf6fb',
            fillColor: '#a4264c',
            fillOpacity: 1,
            weight: 1.5,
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

      <FocusSelectedProfile
        profile={selectedProfile}
        markerRefs={markerRefs}
      />
      <RecenterMapButton position={demoPosition} />
    </MapContainer>
  )
}