/**
 * Where the map is on the canvas: the geometry shared by drawing, zoom and mouse input.
 *
 * Two coordinate systems meet here:
 *   - cells: (x, y) on the grid, (0, 0) at the top-left, as in the .map file;
 *   - CSS pixels on the canvas, (0, 0) at its top-left corner.
 * A MapLayout links them: cell (x, y) starts at pixel
 *   (originX + x * cellSize, originY + y * cellSize).
 *
 * Zoom and pan only change cellSize and the origin. Nothing in this file draws:
 * the drawing is in mapRenderer.ts.
 */

import type { Grid, Position } from "../lib/types"

/**
 * Where the grid is drawn on the canvas, in CSS pixels.
 * cellSize: side of a cell
 * originX, originY: top-left corner of cell (0, 0)
 */
export type MapLayout = {
    cellSize: number
    originX: number
    originY: number
}

/** Space reserved above and to the left of the grid for the axis numbers (up to 4 digits). */
export const AXIS_MARGIN = 36
/** In the fitted view, cells are never larger than this, so small maps don't fill the screen. */
const MAX_FIT_CELL_SIZE = 48
/** Zooming in stops at this cell size. */
const MAX_ZOOM_CELL_SIZE = 96

/**
 * Fits the whole map in a view, centred, leaving room for the axis numbers.
 *
 * @param grid - The map to draw.
 * @param viewWidth - Width of the view in CSS pixels.
 * @param viewHeight - Height of the view in CSS pixels.
 */
export function computeLayout(grid: Grid, viewWidth: number, viewHeight: number): MapLayout {
    const availableWidth = Math.max(viewWidth - AXIS_MARGIN, 0)
    const availableHeight = Math.max(viewHeight - AXIS_MARGIN, 0)

    let cellSize = Math.min(
        availableWidth / grid.width,
        availableHeight / grid.height,
        MAX_FIT_CELL_SIZE,
    )
    // Whole pixels keep the cell lines sharp; large maps need fractional cells to fit.
    if (cellSize >= 1) {
        cellSize = Math.floor(cellSize)
    }

    const contentWidth = AXIS_MARGIN + grid.width * cellSize
    const contentHeight = AXIS_MARGIN + grid.height * cellSize

    return {
        cellSize,
        originX: Math.round(Math.max((viewWidth - contentWidth) / 2, 0)) + AXIS_MARGIN,
        originY: Math.round(Math.max((viewHeight - contentHeight) / 2, 0)) + AXIS_MARGIN,
    }
}

/**
 * Zooms by `factor` (> 1 in, < 1 out), keeping the cell under the point (px, py) still.
 *
 * @param minCellSize - Zooming out stops here: usually the cell size of the fitted view.
 */
export function zoomAt(
    layout: MapLayout,
    px: number,
    py: number,
    factor: number,
    minCellSize: number,
): MapLayout {
    const cellSize = Math.min(Math.max(layout.cellSize * factor, minCellSize), MAX_ZOOM_CELL_SIZE)

    // Cell (with its fraction) under the point: after the zoom it must still be there.
    const cellX = (px - layout.originX) / layout.cellSize
    const cellY = (py - layout.originY) / layout.cellSize

    return {
        cellSize,
        originX: px - cellX * cellSize,
        originY: py - cellY * cellSize,
    }
}

/** Moves the grid by (dx, dy) pixels. */
export function panBy(layout: MapLayout, dx: number, dy: number): MapLayout {
    return { ...layout, originX: layout.originX + dx, originY: layout.originY + dy }
}

/**
 * Keeps the map in the drawing area (the view without the axis margin), so it can never be lost:
 * a map smaller than the area stays entirely inside it, a larger one always covers all of it.
 *
 * @param viewWidth - Width of the view in CSS pixels.
 * @param viewHeight - Height of the view in CSS pixels.
 */
export function clampToView(layout: MapLayout, grid: Grid, viewWidth: number, viewHeight: number): MapLayout {
    return {
        cellSize: layout.cellSize,
        originX: clampOrigin(layout.originX, grid.width * layout.cellSize, viewWidth),
        originY: clampOrigin(layout.originY, grid.height * layout.cellSize, viewHeight),
    }
}

/**
 * Limits the origin on one axis. The map goes from `origin` to `origin + mapSize`,
 * the drawing area from AXIS_MARGIN to `viewSize`.
 */
function clampOrigin(origin: number, mapSize: number, viewSize: number): number {
    const startOnStart = AXIS_MARGIN // the map starts where the area starts
    const endOnEnd = viewSize - mapSize // the map ends where the area ends
    // Smaller map: startOnStart < endOnEnd, and between the two it is inside the area.
    // Larger map: endOnEnd < startOnStart, and between the two it covers the area.
    const min = Math.min(startOnStart, endOnEnd)
    const max = Math.max(startOnStart, endOnEnd)
    return Math.min(Math.max(origin, min), max)
}

/** The cell under the point (px, py), or null if the point is outside the map. */
export function screenToCell(layout: MapLayout, grid: Grid, px: number, py: number): Position | null {
    const x = Math.floor((px - layout.originX) / layout.cellSize)
    const y = Math.floor((py - layout.originY) / layout.cellSize)
    if (x < 0 || y < 0 || x >= grid.width || y >= grid.height) {
        return null
    }
    return { x, y }
}