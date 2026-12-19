import InfoBar from './components/InfoBar'
import LoadPanel from './components/LoadPanel'
import MapView from './components/MapView'
import Header from './components/Header'
import Footer from './components/Footer'
import { parseMap } from './lib/parseMap'

/** Map shown for now; it will come from the catalogue or from the user's file. */
const MAP_FILE = 'Berlin_1_256.map'
const result = parseMap(await fetch(`/maps/${MAP_FILE}`).then((response) => response.text()))

export default function App() {
  return (
    <div className="flex h-screen flex-col bg-background">
      <Header />
      <main className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <InfoBar mapName={MAP_FILE} step="load" />
          <div className="min-h-0 flex-1 p-8">
            {result.ok ? <MapView grid={result.value} /> : <p className="text-error">{result.error}</p>}
          </div>
        </div>
        <aside className="w-100 shrink-0 border-l border-border bg-surface p-5">
          <LoadPanel />
        </aside>
      </main>
      <Footer />
    </div>
  )
}
