import { useEffect, useState } from 'react'
import MapView from './components/MapView'
import { parseMap } from './lib/parseMap'
import type { Grid } from './lib/types'

/** Map shown for now; it will come from the catalogue or from the user's file. */
const MAP_FILE = 'maze-32-32-2.map'

export default function App() {
  const [grid, setGrid] = useState<Grid | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // In development StrictMode runs the effect twice: the first answer is ignored.
    let ignore = false

    async function loadMap() {
      try {
        const response = await fetch(`/maps/${MAP_FILE}`)
        if (!response.ok) {
          throw new Error(`Could not load ${MAP_FILE} (HTTP ${response.status})`)
        }
        const result = parseMap(await response.text())
        if (ignore) return
        if (result.ok) {
          setGrid(result.value)
        } else {
          setError(`${MAP_FILE}, line ${result.line}: ${result.error}`)
        }
      } catch (e) {
        if (!ignore) setError(e instanceof Error ? e.message : String(e))
      }
    }

    loadMap()
    return () => {
      ignore = true
    }
  }, [])

  return (
    <main className="h-screen bg-background p-8">
      {error && <p className="text-error">{error}</p>}
      {!error && !grid && <p className="text-muted">Loading map…</p>}
      {grid && <MapView grid={grid} />}
    </main>
  )
}
