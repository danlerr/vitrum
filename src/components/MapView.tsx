import { useEffect, useRef } from 'react'
import type { Grid } from '../lib/types'
import { computeLayout, drawMap, readMapTheme } from '../render/mapRenderer'

/** Shows a map on a canvas that fills its parent. The drawing itself is in render/mapRenderer. */
export default function MapView({ grid }: { grid: Grid }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const draw = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight

      // The canvas has one pixel per screen pixel (sharp on retina); we draw in CSS pixels.
      const dpr = window.devicePixelRatio
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      drawMap(ctx, grid, computeLayout(grid, width, height), readMapTheme(canvas))
    }

    // Calls draw right away and every time the canvas changes size.
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [grid])

  return <canvas ref={canvasRef} className="block h-full w-full" />
}
