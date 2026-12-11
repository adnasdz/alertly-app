function toRadians(degrees) {
  return (degrees * Math.PI) / 180
}

export function distanceInMeters([lat1, lng1], [lat2, lng2]) {
  const earthRadius = 6_371_000
  const latitudeDifference = toRadians(lat2 - lat1)
  const longitudeDifference = toRadians(lng2 - lng1)

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(longitudeDifference / 2) ** 2

  return 2 * earthRadius * Math.asin(Math.sqrt(Math.min(1, a)))
}