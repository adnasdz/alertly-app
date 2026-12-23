// Measure visible overlays so routes and selected markers stay in the usable map.
export function mapPadding(map) {
  const layout = map.getContainer().parentElement
  const rail = layout.querySelector('.map-view-controls')
  const panels = layout.querySelector('.map-panels')
  const profile = layout.querySelector('.map-profile-overlay')
  const legend = layout.querySelector('.demo-legend')
  const toolbar = layout.querySelector('.demo-toolbar')
  const { clientWidth: width, clientHeight: height } = layout
  const actions = layout.querySelector('.map-thumb-actions')
  if (actions) {
    const bottom = Math.min(...[actions, panels, profile, toolbar]
      .filter((element) => element?.offsetHeight)
      .map((element) => element.offsetTop))
    const top = legend.offsetTop + legend.offsetHeight
    return {
      paddingTopLeft: [16, top + Math.min(40, (bottom - top) / 3)],
      paddingBottomRight: [width - rail.offsetLeft + 12, height - bottom + 12],
    }
  }

  const left = panels.offsetHeight ? panels.offsetLeft + panels.offsetWidth : rail.offsetLeft + rail.offsetWidth
  const right = profile?.offsetHeight ? width - profile.offsetLeft : 0
  return {
    paddingTopLeft: [left + 20, rail.offsetTop + 44],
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
