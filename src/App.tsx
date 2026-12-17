import LoadPanel from './components/LoadPanel'
import MapView from './components/MapView'
import { parseMap } from './lib/parseMap'

/** Map shown for now; it will come from the catalogue or from the user's file. */
const MAP_FILE = 'Berlin_1_256.map'
const result = parseMap(await fetch(`/maps/${MAP_FILE}`).then((response) => response.text()))

export default function App() {
  return (
    <main className="flex h-screen bg-background">
      <div className="min-w-0 flex-1 p-8">
        {result.ok ? <MapView grid={result.value} /> : <p className="text-error">{result.error}</p>}
      </div>
      <aside className="w-100 shrink-0 border-l border-border bg-surface p-5">
        <LoadPanel />
      </aside>
    </main>
  )
}
