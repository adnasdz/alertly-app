import { useEffect, useRef, useState } from 'react'
import { focusPoint } from './mapPadding.js'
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
import { DEMO_ROUTE } from './data/demoRoute.js'
import WalkingRouteLayers from './walking-route/WalkingRouteLayers.jsx'
import 'leaflet/dist/leaflet.css'

const CARTO_KEY = import.meta.env.VITE_CARTO_BASEMAP_KEY
const CARTO_URL = 'https://{s}.basemaps.cartocdn.com'
const INITIAL_CENTER = [43.8563, 18.4131]
const INITIAL_ZOOM = 14

function SyncMapView({ isVisible, resetViewRequest }) {
  const map = useMap()

  useEffect(() => {
    if (!isVisible) return
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }))
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [isVisible, map])

  useEffect(() => {
    if (resetViewRequest) map.setView(INITIAL_CENTER, INITIAL_ZOOM, { animate: false })
  }, [map, resetViewRequest])

  return null
}

function FocusSelectedProfile({ profile, markerRefs }) {
  const map = useMap()

  useEffect(() => {
    if (!profile) {
      map.closePopup()
      return
    }

    const marker = markerRefs.current.get(profile.id)
    marker?.openPopup()
    focusPoint(map, profile.coordinates, marker?.getPopup()?.getElement()?.offsetHeight)
  }, [map, profile, markerRefs])

  return null
}

export default function MapView({
  mobile,
  mapRef,
  isVisible,
  profiles,
  selectedProfile,
  onSelectProfile,
  demoPosition,
  demoStep,
  alertRadius,
  hasProfileWithinRadius,
  theme,
  planner,
  showDemo,
  resetViewRequest,
}) {
  const markerRefs = useRef(new Map())
  const tileErrorSeen = useRef(false)
  const tileTheme = theme === 'light' ? 'light' : 'dark'
  const radiusColor = hasProfileWithinRadius ? '#A4264C' : '#82AFFF'
  const hasCartoKey = typeof CARTO_KEY === 'string' && CARTO_KEY.trim().length > 0
  const [tileStatus, setTileStatus] = useState(hasCartoKey ? 'loading' : 'error')

  useEffect(() => {
    tileErrorSeen.current = false
    setTileStatus(hasCartoKey ? 'loading' : 'error')
  }, [hasCartoKey, tileTheme])

  function handleTileLoad() {
    if (!tileErrorSeen.current) setTileStatus('loaded')
  }

  function handleTileError() {
    tileErrorSeen.current = true
    setTileStatus('error')
  }

  const tileLayerEvents = {
    loading: () => setTileStatus((status) => status === 'error' ? status : 'loading'),
    load: handleTileLoad,
    tileerror: handleTileError,
  }

  return (
    <MapContainer
      ref={mapRef}
      center={INITIAL_CENTER}
      zoom={INITIAL_ZOOM}
      zoomControl={false}
      style={{ width: '100%' }}
    >
      <SyncMapView isVisible={isVisible} resetViewRequest={resetViewRequest} />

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

      {hasCartoKey && <>
        <TileLayer
          url={`${CARTO_URL}/${tileTheme}_nolabels/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`}
          subdomains="abcd"
          eventHandlers={tileLayerEvents}
        />

        <Pane
          name="place-labels"
          className="alertly-map-labels"
          style={{ zIndex: 350, pointerEvents: 'none' }}
        >
          <TileLayer
            url={`${CARTO_URL}/${tileTheme}_only_labels/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`}
            subdomains="abcd"
            eventHandlers={tileLayerEvents}
          />
        </Pane>
      </>}

      {tileStatus !== 'loaded' && (
        <div className={`map-tile-status map-tile-status--${tileStatus}`} role={tileStatus === 'error' ? 'alert' : 'status'}>
          {tileStatus === 'loading'
            ? 'Loading map tiles…'
            : hasCartoKey
              ? 'Map tiles could not load. Check your connection and CARTO API key.'
              : 'Map tiles need a CARTO API key. Add VITE_CARTO_BASEMAP_KEY to client/.env.local, then restart Vite.'}
        </div>
      )}


      {showDemo && (
        <>
          <Polyline
            positions={DEMO_ROUTE}
            interactive={false}
            pathOptions={{ color: '#82afff', weight: 3, opacity: 0.3 }}
          />
          {demoStep > 0 && (
            <Polyline
              positions={DEMO_ROUTE.slice(0, demoStep + 1)}
              interactive={false}
              pathOptions={{ color: '#82afff', weight: 4, opacity: 0.95 }}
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
            pathOptions={{ className: 'demo-location-marker', color: '#fff', fillColor: '#82AFFF', fillOpacity: 1, weight: 2 }}
          />
        </>
      )}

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
            click: () => {
              if (!planner.open) onSelectProfile(profile.id)
            },
          }}
        >
          {!mobile && (
            <Popup>
              <strong>{profile.id}</strong>
              <br />
              Age: {profile.age}
              <br />
              Fictional profile · Demo location
            </Popup>
          )}
        </CircleMarker>
      ))}

      <FocusSelectedProfile
        profile={selectedProfile}
        markerRefs={markerRefs}
      />
      <WalkingRouteLayers planner={planner} />
    </MapContainer>
  )
}
