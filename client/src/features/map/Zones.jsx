import { Polygon, Tooltip } from 'react-leaflet'

const ZONE_COLORS = { low: 'var(--blue)', medium: 'var(--walking-crossing)', high: 'var(--accent)' }

export function ZonesLayer({ zones }) {
  return zones.map((zone) => (
    <Polygon
      key={zone.id}
      positions={zone.points}
      pathOptions={{ color: ZONE_COLORS[zone.risk_level], weight: 2, fillOpacity: 0.12, dashArray: '6 5' }}
    >
      <Tooltip sticky>{zone.name} · fictional {zone.risk_level} level</Tooltip>
    </Polygon>
  ))
}

export function ZonesOption({ shown, onChange, error }) {
  return (
    <>
      <h3>Demo zones</h3>
      <p>Invented areas with invented levels. They say nothing about the real neighbourhoods.</p>
      <label>
        <input type="checkbox" checked={shown} onChange={(event) => onChange(event.target.checked)} />
        Show fictional demo zones
      </label>
      {error && <p role="alert">{error}</p>}
    </>
  )
}
