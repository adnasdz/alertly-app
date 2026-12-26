import { useState } from 'react'
import { createPortal } from 'react-dom'
import { divIcon } from 'leaflet'
import { Marker, Popup, useMap } from 'react-leaflet'
import { Button } from '../../components/ui/Button.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { mapPadding } from './mapPadding.js'
import places from './data/assistance.json'

const categories = {
  police: { label: 'Police station', icon: 'shield' },
  hospital: { label: 'Hospital', icon: 'hospital' },
  pharmacy: { label: 'Pharmacy', icon: 'pharmacy' },
}

function SymbolIcon({ category }) {
  return <span className={`assistance-symbol ${category}`}><Icon name={categories[category].icon} size={18} /></span>
}

function PlaceMarker({ place, onRoute }) {
  const map = useMap()
  const [icon] = useState(() => divIcon({
    html: document.createElement('span'),
    className: 'assistance-marker',
    iconSize: [32, 32],
    popupAnchor: [0, -16],
  }))
  const label = categories[place.category].label
  const { paddingTopLeft, paddingBottomRight } = mapPadding(map)
  return (
    <Marker position={place.coordinates} icon={icon} title={`${label} · ${place.name}`}>
      {createPortal(<SymbolIcon category={place.category} />, icon.options.html)}
      <Popup autoPanPaddingTopLeft={paddingTopLeft} autoPanPaddingBottomRight={paddingBottomRight}>
        <div className="assistance-popup">
          <strong>{place.name}</strong>
          <span>{label}</span>
          <a href={place.source} target="_blank" rel="noreferrer">OpenStreetMap source</a>
          <Button onClick={() => {
            map.closePopup()
            onRoute(place)
          }}>Find a Route</Button>
        </div>
      </Popup>
    </Marker>
  )
}

export function AssistanceLayer({ filters, onRoute }) {
  return places.filter(place => filters.includes(place.category)).map(place => (
    <PlaceMarker key={place.source} place={place} onRoute={onRoute} />
  ))
}

export function AssistanceLegend({ filters }) {
  return filters.map(category => (
    <span key={category} className="demo-legend__label">
      <SymbolIcon category={category} /> {categories[category].label}
    </span>
  ))
}

export function AssistanceDialog({ dialog, filters, setFilters, mapRef }) {
  const enabled = filters.length > 0
  return (
    <dialog ref={dialog} className="map-dialog" aria-labelledby="assistance-title">
      <h2 id="assistance-title">Points of Assistance</h2>
      <p>Selected Sarajevo locations from OpenStreetMap. Opening hours and availability may vary. Map points may represent building centres.</p>
      <label>
        <input type="checkbox" checked={enabled}
          onChange={() => setFilters(enabled ? [] : Object.keys(categories))} />
        Show points of assistance
      </label>
      {Object.entries(categories).map(([category, { label }]) => (
        <label key={category}>
          <input type="checkbox" checked={filters.includes(category)}
            onChange={event => setFilters(event.target.checked
              ? [...filters, category] : filters.filter(item => item !== category))} />
          <SymbolIcon category={category} /> {label}
        </label>
      ))}
      <div className="map-options">
        <Button disabled={!enabled} onClick={() => {
          dialog.current.close()
          const points = places.filter(place => filters.includes(place.category))
          mapRef.current.fitBounds(points.map(place => place.coordinates), mapPadding(mapRef.current))
        }}>View locations</Button>
        <Button onClick={() => dialog.current.close()}>Close</Button>
      </div>
    </dialog>
  )
}
