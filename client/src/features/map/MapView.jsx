import { useEffect, useRef, useState } from 'react'
import { focusPoint } from './mapPadding.js'
import {
  AttributionControl,
  Circle,
  CircleMarker,
  MapContainer,
  Pane,
  Polyline,
  TileLayer,
  useMap,
} from 'react-leaflet'
import { DEMO_START } from './data/demoRoute.js'
import WalkingRouteLayers from './walking-route/WalkingRouteLayers.jsx'
import { AssistanceLayer } from './Assistance.jsx'
import 'leaflet/dist/leaflet.css'

const CARTO_KEY = import.meta.env.VITE_CARTO_BASEMAP_KEY
const CARTO_URL = 'https://{s}.basemaps.cartocdn.com'
const INITIAL_CENTER = DEMO_START
const INITIAL_ZOOM = 15

function SyncMapView({ isVisible, resetViewRequest }) {
  const map = useMap()

  useEffect(() => {
    if (!isVisible) return
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }))
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [isVisible, map])

  useEffect(() => {
    if (!resetViewRequest) return
    const restore = () => map.setView(INITIAL_CENTER, INITIAL_ZOOM, { animate: false })
    map.stop()
    // Leaflet cannot cancel a zoom animation, and its end would override the restored view.
    if (map._animatingZoom) map.once('zoomend', restore)
    else restore()
    return () => map.off('zoomend', restore)
  }, [map, resetViewRequest])

  return null
}

function FocusSelectedProfile({ profile }) {
  const map = useMap()

  useEffect(() => {
    if (profile) focusPoint(map, profile.coordinates)
  }, [map, profile])

  return null
}

export default function MapView({
  mapRef,
  isVisible,
  profiles,
  selectedProfile,
  onSelectProfile,
  demoPosition,
  demoStep,
  demoRoute,
  alertRadius,
  hasProfileWithinRadius,
  theme,
  planner,
  assistance,
  onRouteToPlace,
  showDemo,
  resetViewRequest,
}) {
  const tileErrorSeen = useRef(false)
  const hasLoadedTiles = useRef(false)
  const tileTheme = theme === 'light' ? 'light' : 'dark'
  const radiusColor = hasProfileWithinRadius ? '#A4264C' : '#82AFFF'
  const hasCartoKey = typeof CARTO_KEY === 'string' && CARTO_KEY.trim().length > 0
  const [tileStatus, setTileStatus] = useState(hasCartoKey ? 'loading' : 'error')

  useEffect(() => {
    tileErrorSeen.current = false
    setTileStatus(hasCartoKey ? (hasLoadedTiles.current ? 'loaded' : 'loading') : 'error')
  }, [hasCartoKey, tileTheme])

  function handleTileLoad() {
    hasLoadedTiles.current = true
    if (!tileErrorSeen.current) setTileStatus('loaded')
  }

  function handleTileError() {
    tileErrorSeen.current = true
    setTileStatus('error')
  }

  const tileLayerEvents = {
    loading: () => {
      if (!hasLoadedTiles.current) setTileStatus((status) => status === 'error' ? status : 'loading')
    },
    load: handleTileLoad,
    tileerror: handleTileError,
  }

  return (
    <MapContainer
      ref={mapRef}
      center={INITIAL_CENTER}
      zoom={INITIAL_ZOOM}
      zoomControl={false}
      attributionControl={false}
      style={{ width: '100%' }}
    >
      <AttributionControl
        prefix='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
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
          {demoRoute.length > 1 && <Polyline
            positions={demoRoute}
            interactive={false}
            pathOptions={{ color: '#82afff', weight: 4, opacity: 0.72, lineCap: 'round', lineJoin: 'round' }}
          />}
          {demoStep > 0 && demoRoute.length > 1 && (
            <Polyline
              positions={demoRoute.slice(0, demoStep + 1)}
              interactive={false}
              pathOptions={{ color: '#82afff', weight: 5, opacity: 1, lineCap: 'round', lineJoin: 'round' }}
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
        />
      ))}

      <FocusSelectedProfile profile={selectedProfile} />
      <WalkingRouteLayers planner={planner} />
      {!planner.picking && <AssistanceLayer filters={assistance} onRoute={onRouteToPlace} />}
    </MapContainer>
  )
}
