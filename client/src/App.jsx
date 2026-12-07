import MapView from './features/map/MapView.jsx'

export default function App() {
  return (
    <main style={{ width: 'min(92vw, 1100px)', margin: '2rem auto' }}>
      <h1>Alertly.</h1>
      <MapView />
    </main>
  )
}