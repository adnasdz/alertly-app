const OVERLAY_SELECTORS = [
  '.map-view-controls',
  '.map-panels',
  '.map-profile-overlay',
  '.demo-legend',
  '.demo-toolbar',
  '.map-thumb-actions',
]

function visibleRect(element, mapRect) {
  if (!element || element.hidden || !element.getClientRects().length) return null

  const rect = element.getBoundingClientRect()
  if (
    rect.width <= 0 ||
    rect.height <= 0 ||
    rect.right <= mapRect.left ||
    rect.left >= mapRect.right ||
    rect.bottom <= mapRect.top ||
    rect.top >= mapRect.bottom
  ) return null

  return rect
}

// Keep fitted routes and recentered markers inside the map space left by its overlays.
export function mapPadding(map) {
  const container = map.getContainer()
  const layout = container.parentElement
  const mapRect = container.getBoundingClientRect()
  const centerX = mapRect.left + mapRect.width / 2
  const centerY = mapRect.top + mapRect.height / 2
  const padding = { top: 16, right: 16, bottom: 16, left: 16 }

  for (const selector of OVERLAY_SELECTORS) {
    const rect = visibleRect(layout.querySelector(selector), mapRect)
    if (!rect) continue

    if (rect.right <= centerX) {
      padding.left = Math.max(padding.left, rect.right - mapRect.left + 16)
    } else if (rect.left >= centerX) {
      padding.right = Math.max(padding.right, mapRect.right - rect.left + 16)
    }

    if (rect.bottom <= centerY) {
      padding.top = Math.max(padding.top, rect.bottom - mapRect.top + 16)
    } else if (rect.top >= centerY) {
      padding.bottom = Math.max(padding.bottom, mapRect.bottom - rect.top + 16)
    } else if (rect.top <= mapRect.top + mapRect.height * 0.15) {
      padding.top = Math.max(padding.top, rect.bottom - mapRect.top + 16)
    } else if (rect.bottom >= mapRect.bottom - mapRect.height * 0.15) {
      padding.bottom = Math.max(padding.bottom, mapRect.bottom - rect.top + 16)
    }
  }

  padding.left = Math.min(padding.left, mapRect.width * 0.42)
  padding.right = Math.min(padding.right, mapRect.width * 0.42)
  padding.top = Math.min(padding.top, mapRect.height * 0.42)
  padding.bottom = Math.min(padding.bottom, mapRect.height * 0.42)

  return {
    paddingTopLeft: [padding.left, padding.top],
    paddingBottomRight: [padding.right, padding.bottom],
  }
}

export function focusPoint(map, coordinates, popupHeight = 0) {
  map.invalidateSize({ pan: false })
  const { paddingTopLeft: [left, top], paddingBottomRight: [right, bottom] } = mapPadding(map)
  // Leaflet anchors the popup above the point. Shift down only when it needs room.
  const available = map.getSize().y - top - bottom
  const shift = Math.min(available / 2, Math.max(0, popupHeight + 20 - 44 - available / 2))
  const center = map.project(coordinates).add([(right - left) / 2, (bottom - top) / 2 - shift])
  map.panTo(map.unproject(center), { animate: false })
}
