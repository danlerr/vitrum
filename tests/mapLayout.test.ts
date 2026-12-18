import { describe, expect, it } from 'vitest'
import type { Grid } from '../src/lib/types'
import {
    clampToView,
    computeLayout,
    panBy,
    screenToCell,
    zoomAt,
    type MapLayout,
} from '../src/render/mapLayout'

/** A map of the given size; which cells are blocked does not matter for the layout. */
function grid(width: number, height: number): Grid {
    return { width, height, passable: new Uint8Array(width * height) }
}

/** The fitted view of a 32×32 map in a 1000×700 px view (first computeLayout test). */
const FITTED: MapLayout = { cellSize: 20, originX: 198, originY: 48 }

/** Position of a pixel on the grid, in cells, with the fraction: 5.1 is a tenth into cell 5. */
function cellAt(layout: MapLayout, px: number, py: number) {
    return {
        x: (px - layout.originX) / layout.cellSize,
        y: (py - layout.originY) / layout.cellSize,
    }
}

describe('computeLayout', () => {
    it('fits the map and centres it, with whole-pixel cells', () => {
        // 964 × 664 px are left after the axis margin: min(964/32, 664/32) = 20.75 → 20
        expect(computeLayout(grid(32, 32), 1000, 700)).toEqual(FITTED)
    })

    it('does not make the cells of small maps larger than MAX_FIT_CELL_SIZE (48)', () => {
        expect(computeLayout(grid(4, 3), 1000, 700).cellSize).toBe(48)
    })

    it('uses fractional cells when the map has more cells than the view has pixels', () => {
        const layout = computeLayout(grid(1491, 656), 1000, 700) // orz900d
        expect(layout.cellSize).toBeLessThan(1)
        // The map fills the width of the view exactly.
        expect(layout.originX + 1491 * layout.cellSize).toBeCloseTo(1000)
    })
})

describe('zoomAt', () => {
    it('zooms in around the point: the example of a wheel turn', () => {
        // Under (300, 200) there is cell (5.1, 7.6); with 40 px cells it must still be there.
        const zoomed = zoomAt(FITTED, 300, 200, 2, 1)
        expect(zoomed.cellSize).toBe(40)
        expect(zoomed.originX).toBeCloseTo(96)
        expect(zoomed.originY).toBeCloseTo(-104)
    })

    it.each([
        { px: 300, py: 200, factor: 2 },
        { px: 300, py: 200, factor: 0.5 },
        { px: 40, py: 600, factor: 1.3 },
        { px: 838, py: 688, factor: 3 }, // bottom-right corner of the map
        { px: 300, py: 200, factor: 100 }, // stopped by the maximum
        { px: 300, py: 200, factor: 0.01 }, // stopped by the minimum
    ])('keeps the same cell under ($px, $py) with factor $factor', ({ px, py, factor }) => {
        const before = cellAt(FITTED, px, py)
        const after = cellAt(zoomAt(FITTED, px, py, factor, 1), px, py)
        expect(after.x).toBeCloseTo(before.x)
        expect(after.y).toBeCloseTo(before.y)
    })

    it('stops zooming out at minCellSize', () => {
        expect(zoomAt(FITTED, 300, 200, 0.01, 15).cellSize).toBe(15)
    })

    it('stops zooming in at MAX_ZOOM_CELL_SIZE (96)', () => {
        expect(zoomAt(FITTED, 300, 200, 100, 1).cellSize).toBe(96)
    })

    it('gives back the same layout after zooming in and out by the same factor', () => {
        const back = zoomAt(zoomAt(FITTED, 300, 200, 1.5, 1), 300, 200, 1 / 1.5, 1)
        expect(back.cellSize).toBeCloseTo(FITTED.cellSize)
        expect(back.originX).toBeCloseTo(FITTED.originX)
        expect(back.originY).toBeCloseTo(FITTED.originY)
    })
})

describe('panBy', () => {
    it('moves the origin and keeps the cell size', () => {
        expect(panBy(FITTED, 10, -5)).toEqual({ cellSize: 20, originX: 208, originY: 43 })
    })
})

describe('clampToView', () => {
    // In a 1000×700 view the drawing area goes from 36 (AXIS_MARGIN) to 1000 and to 700.
    const map = grid(32, 32)

    it('leaves the fitted view as it is', () => {
        expect(clampToView(FITTED, map, 1000, 700)).toEqual(FITTED)
    })

    it('leaves the fitted view of a large map as it is', () => {
        const fitted = computeLayout(grid(1491, 656), 1000, 700)
        expect(clampToView(fitted, grid(1491, 656), 1000, 700)).toEqual(fitted)
    })

    it('keeps a map smaller than the area centred, however it is dragged', () => {
        expect(clampToView(panBy(FITTED, 5000, 5000), map, 1000, 700)).toEqual(FITTED)
        expect(clampToView(panBy(FITTED, -5000, -5000), map, 1000, 700)).toEqual(FITTED)
    })

    it('centres only the axis where the map is smaller than the area', () => {
        // With 25 px cells the map is 800 px: narrower than the area (964 px), taller than it (664 px).
        // Across it is centred, 36 + (964 - 800) / 2 = 118; down it can go from 700 - 800 = -100 to 36.
        const zoomed = { cellSize: 25, originX: 500, originY: -5000 }
        expect(clampToView(zoomed, map, 1000, 700)).toEqual({ cellSize: 25, originX: 118, originY: -100 })
    })

    it('keeps a map larger than the area covering all of it', () => {
        // With 60 px cells the map is 1920 px: its origin can go from 1000 - 1920 = -920 to 36,
        // and from 700 - 1920 = -1220 to 36.
        const zoomed = { cellSize: 60, originX: 500, originY: -5000 }
        expect(clampToView(zoomed, map, 1000, 700)).toEqual({ cellSize: 60, originX: 36, originY: -1220 })
    })

    it('does not move a larger map that already covers the area', () => {
        const zoomed = { cellSize: 60, originX: -100, originY: -200 }
        expect(clampToView(zoomed, map, 1000, 700)).toEqual(zoomed)
    })
})

describe('screenToCell', () => {
    const map = grid(32, 32)

    it('finds the cell under a point', () => {
        // Cell (5, 7) covers x 298–318 and y 188–208.
        expect(screenToCell(FITTED, map, 301, 207)).toEqual({ x: 5, y: 7 })
    })

    it('gives the top-left corner of a cell to that cell', () => {
        expect(screenToCell(FITTED, map, 198, 48)).toEqual({ x: 0, y: 0 })
    })

    it('returns null outside the map', () => {
        expect(screenToCell(FITTED, map, 197, 100)).toBeNull() // left of the map
        expect(screenToCell(FITTED, map, 300, 47)).toBeNull() // above
        expect(screenToCell(FITTED, map, 838, 100)).toBeNull() // right edge: x would be 32
        expect(screenToCell(FITTED, map, 300, 688)).toBeNull() // bottom edge: y would be 32
    })

    it('finds the same cell before and after a zoom around the point', () => {
        const zoomed = zoomAt(FITTED, 301, 207, 2.5, 1)
        expect(screenToCell(zoomed, map, 301, 207)).toEqual({ x: 5, y: 7 })
    })
})
