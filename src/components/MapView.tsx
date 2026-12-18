import { useEffect, useRef } from 'react'
import type { Grid } from '../lib/types'
import { drawMap, readMapTheme } from '../render/mapRenderer'
import { clampToView, computeLayout, panBy, zoomAt, type MapLayout } from '../render/mapLayout'

const WHEEL_ZOOM_SPEED = 0.005

/**
 * Renders the map on a `<canvas>` that fills its parent container,
 * delegating the actual drawing logic to `render/mapRenderer.ts`.
 * The wheel zooms around the pointer; dragging moves the map.
 */
export default function MapView({ grid }: { grid: Grid }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const layoutRef = useRef<MapLayout | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    layoutRef.current = null
    const theme = readMapTheme(canvas)

    const fittedLayout = () => computeLayout(grid, canvas.clientWidth, canvas.clientHeight)
    const currentLayout = () => layoutRef.current ?? fittedLayout()
    // Every layout chosen by the user goes through here, so the map can never leave the view.
    const keepInView = (layout: MapLayout) =>
      clampToView(layout, grid, canvas.clientWidth, canvas.clientHeight)

    const draw = () => drawMap(ctx, grid, currentLayout(), theme)

    let frame = 0
    const requestDraw = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        draw()
      })
    }

    const resize = () => {
      // The canvas has one pixel per screen pixel (sharp on retina); we draw in CSS pixels.
      const dpr = window.devicePixelRatio
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // A larger view can make the whole map bigger than the zoom: then show the whole map.
      if (layoutRef.current && layoutRef.current.cellSize <= fittedLayout().cellSize) {
        layoutRef.current = null
      }
      // A zoomed map must stay in view also when the view changes size.
      if (layoutRef.current) layoutRef.current = keepInView(layoutRef.current)
      draw()
    }

    const onWheel = (event: WheelEvent) => {
      event.preventDefault() 
      const fitted = fittedLayout()
      const factor = Math.exp(-event.deltaY * WHEEL_ZOOM_SPEED)
      const zoomed = zoomAt(currentLayout(), event.offsetX, event.offsetY, factor, fitted.cellSize)
      layoutRef.current = zoomed.cellSize <= fitted.cellSize ? null : keepInView(zoomed)
      requestDraw()
    }

    let dragFrom: { x: number; y: number } | null = null

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return 
      canvas.setPointerCapture(event.pointerId) 
      dragFrom = { x: event.clientX, y: event.clientY }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!dragFrom) return
      const moved = panBy(currentLayout(), event.clientX - dragFrom.x, event.clientY - dragFrom.y)
      layoutRef.current = keepInView(moved)
      dragFrom = { x: event.clientX, y: event.clientY }
      requestDraw()
    }

    const onPointerUp = () => {
      dragFrom = null
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    canvas.addEventListener('wheel', onWheel, { passive: false })
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)

    return () => {
      observer.disconnect()
      canvas.removeEventListener('wheel', onWheel)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      cancelAnimationFrame(frame) // a drawing still waiting would use the old map
    }
  }, [grid])

  return (
    <canvas
      ref={canvasRef}
      className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
    />
  )
}