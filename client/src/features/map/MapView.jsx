import { useEffect, useRef } from 'react'
import {
  Circle,
  CircleMarker,
  MapContainer,
  Pane,
  Polyline,
  Popup,
  Polygon,
  TileLayer,
  useMap,
} from 'react-leaflet'
import { DEMO_ROUTE } from './data/demoRoute.js'
import { demoZones } from './data/demoZones.js'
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
    <div className="map-view-controls" onClick={(event) => event.stopPropagation()}>
      <button
        type="button"
        className="map-recenter-button"
        onClick={() =>
          map.fitBounds(DEMO_ROUTE, {
            paddingTopLeft: [32, 120],
            paddingBottomRight: [32, 130],
            animate: false,
          })
        }
      >
        Show Full Route
      </button>

      <button
        type="button"
        className="map-recenter-button"
        onClick={() => map.panTo(position, { animate: false })}
      >
        Recenter Map
      </button>
    </div>
  )
}

export default function MapView({
  profiles,
  selectedProfile,
  onSelectProfile,
  demoPosition,
  demoStep,
  alertRadius,
  hasProfileWithinRadius,
  showDemoZones,
  theme,
}) {
  const markerRefs = useRef(new Map())
  const tileTheme = theme === 'light' ? 'light' : 'dark'
  const radiusColor = hasProfileWithinRadius ? '#A4264C' : '#82AFFF'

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
       url={`${CARTO_URL}/${tileTheme}_nolabels/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`}
        subdomains="abcd"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />

      <Pane
        name="place-labels"
        className="alertly-map-labels"
        style={{ zIndex: 350, pointerEvents: 'none' }}
      >
        <TileLayer
          url={`${CARTO_URL}/${tileTheme}_only_labels/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`}
          subdomains="abcd"
        />
      </Pane>

{showDemoZones &&
  demoZones.map((zone) => (
    <Polygon
      key={zone.id}
      positions={zone.coordinates}
      pathOptions={{
        color: '#b99aff',
        fillColor: '#b99aff',
        fillOpacity: 0.14,
        dashArray: '6 6',
        weight: 2,
      }}
    >
      <Popup>
        <strong>{zone.name}</strong>
        <br />
        Fictional area for the student demo.
      </Popup>
    </Polygon>
  ))}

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
    color: radiusColor,
    fillColor: radiusColor,
    fillOpacity: hasProfileWithinRadius ? 0.24 : 0.16,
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