import MapView from './components/MapView'
import { parseMap } from './lib/parseMap'

/** Map shown for now; it will come from the catalogue or from the user's file. */
const MAP_FILE = 'maze-32-32-2.map'
const result = parseMap(await fetch(`/maps/${MAP_FILE}`).then((response) => response.text()))

export default function App() {
  return (
    <main className="h-screen bg-background p-8">
      {result.ok ? <MapView grid={result.value} /> : <p className="text-error">{result.error}</p>}
    </main>
  )
}
