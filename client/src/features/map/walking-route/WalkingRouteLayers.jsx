import { useEffect } from 'react'
import { Circle, CircleMarker, Polyline, Tooltip, useMap, useMapEvents } from 'react-leaflet'

const endpointStyle = { color: 'var(--bg)', fillColor: 'var(--mint)', fillOpacity: 1, weight: 3 }

export default function WalkingRouteLayers({ planner }) {
  const map = useMap()
  const { start, destination, picking, result, selectPoint } = planner

  useMapEvents({
    click({ latlng }) {
      if (picking) selectPoint(picking, { name: 'Point on the map', coordinates: [latlng.lat, latlng.lng] })
    },
  })

  useEffect(() => {
    if (!result || !start || !destination) return
    const width = map.getSize().x
    const panelWidth = window.matchMedia('(width > 1000px)').matches ? Math.min(368, width * 0.33) : 0
    map.fitBounds([...result.coordinates, start.coordinates, destination.coordinates], {
      paddingTopLeft: [32, panelWidth ? 128 : 76],
      paddingBottomRight: [panelWidth + 32, panelWidth ? 176 : 32],
      maxZoom: 17,
    })
  }, [map, result, start, destination])

  useEffect(() => {
    map.getContainer().classList.toggle('map-picking-point', Boolean(picking))
    return () => map.getContainer().classList.remove('map-picking-point')
  }, [map, picking])

  if (!planner.open) return null

  return (
    <>
      {result && (
        <>
          {result.areas.map(({ id, coordinates }) => (
            <Circle
              key={id}
              center={coordinates}
              radius={result.radius}
              interactive={false}
              pathOptions={{ color: 'var(--walking-crossing)', fillOpacity: 0.12, weight: 2 }}
            />
          ))}
          <Polyline
            positions={result.coordinates}
            interactive={false}
            pathOptions={{ className: 'walking-route-line', color: 'var(--mint)', weight: 6, opacity: 1 }}
          />
          {result.crossings.length > 0 && (
            <Polyline
              positions={result.crossings}
              interactive={false}
              pathOptions={{ className: 'walking-route-crossings', color: 'var(--walking-crossing)', weight: 7, dashArray: '4 5' }}
            />
          )}
        </>
      )}
      {start && (
        <CircleMarker center={start.coordinates} radius={9} interactive={false} pathOptions={endpointStyle}>
          <Tooltip permanent direction="top" offset={[0, -9]}>Start</Tooltip>
        </CircleMarker>
      )}
      {destination && (
        <CircleMarker center={destination.coordinates} radius={9} interactive={false} pathOptions={endpointStyle}>
          <Tooltip permanent direction="top" offset={[0, -9]}>Destination</Tooltip>
        </CircleMarker>
      )}
    </>
  )
}
