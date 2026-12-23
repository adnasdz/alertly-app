// Measure only visible overlays. On phones the usable map is below the panel.
export function mapPadding(map) {
  const layout = map.getContainer().parentElement
  const rail = layout.querySelector('.map-view-controls')
  const panels = layout.querySelector('.map-panels')
  const profile = layout.querySelector('.map-profile-overlay')
  const legend = layout.querySelector('.demo-legend')
  const toolbar = layout.querySelector('.demo-toolbar')
  const { clientWidth: width, clientHeight: height } = layout
  let left = rail.offsetLeft + rail.offsetWidth
  let top = rail.offsetTop
  let right = 0

  if (window.matchMedia('(width < 700px)').matches) {
    top += Math.max(panels.offsetHeight, profile?.offsetHeight ?? 0)
  } else {
    if (panels.offsetHeight) left = panels.offsetLeft + panels.offsetWidth
    if (profile?.offsetHeight) right = width - profile.offsetLeft
  }

  return {
    paddingTopLeft: [left + 20, top + 44],
    paddingBottomRight: [right + 20, height - Math.min(legend.offsetTop, toolbar.offsetTop) + 16],
  }
}

export function focusPoint(map, coordinates, popupHeight = 0) {
  const { paddingTopLeft: [left, top], paddingBottomRight: [right, bottom] } = mapPadding(map)
  // Leaflet anchors the popup above the point. Shift down only when it needs room.
  const available = map.getSize().y - top - bottom
  const shift = Math.min(available / 2, Math.max(0, popupHeight + 20 - 44 - available / 2))
  const center = map.project(coordinates).add([(right - left) / 2, (bottom - top) / 2 - shift])
  map.panTo(map.unproject(center), { animate: false })
}
