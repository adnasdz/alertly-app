export const sarajevoLandmarks = [
  { name: 'Skenderija', coordinates: [43.85456, 18.41408] },
  { name: 'Baščaršija', coordinates: [43.859, 18.430] },
  { name: 'Vijećnica · City Hall', coordinates: [43.859, 18.433] },
  { name: 'Čengić Vila', coordinates: [43.848, 18.376] },
  { name: 'Latin Bridge', coordinates: [43.8576, 18.4288] },
]

export function isInSarajevo([latitude, longitude]) {
  return latitude >= 43.79 && latitude <= 43.92 && longitude >= 18.27 && longitude <= 18.51
}
