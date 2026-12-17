/**
 * Draws the map on a canvas.
 *
 * It only draws: where the map is (cell size and origin) comes in as a MapLayout,
 * computed in mapLayout.ts. The colours come from the design tokens in index.css.
 *
 * Every call redraws everything from scratch and keeps no state between calls,
 * so zooming or panning is just another call with a different layout.
 */

import { BLOCKED } from "../lib/parseMap"
import type { Grid } from "../lib/types"
import { AXIS_MARGIN, type MapLayout } from "./mapLayout"

/** Colours and font used to draw the map. */
type MapTheme = {
    free: string
    obstacle: string
    gridLine: string
    axisText: string
    axisFont: string
}

/** Below this cell size the cell lines would cover the map, so they are not drawn. */
const MIN_CELL_SIZE_FOR_LINES = 4
/** Minimum distance between two axis numbers. */
const MIN_LABEL_SPACING = 60
const AXIS_FONT_SIZE = 11
/** Distance between the axis numbers and the grid. */
const AXIS_GAP = 6

/**
 * Reads the map colours from the design tokens in `index.css`, so they are defined in one place.
 *
 * @param element - An element that sees the tokens (any element of the page).
 */
export function readMapTheme(element: Element): MapTheme {
    const style = getComputedStyle(element)
    const token = (name: string) => style.getPropertyValue(name).trim()

    return {
        free: token("--color-surface"),
        obstacle: token("--color-obstacle"),
        gridLine: token("--color-border"),
        axisText: token("--color-muted"),
        axisFont: `${AXIS_FONT_SIZE}px ${token("--font-mono")}`,
    }
}

/**
 * Distance, in cells, between two axis numbers: the smallest power of two that keeps
 * the numbers at least MIN_LABEL_SPACING pixels apart.
 */
function axisStep(cellSize: number): number {
    let step = 1
    while (step * cellSize < MIN_LABEL_SPACING) {
        step *= 2
    }
    return step
}

/**
 * Indices that get a number on an axis of `count` cells: every `step` cells, plus the last one.
 * The last multiple of `step` is dropped when it is too close to the last index.
 */
function axisLabels(count: number, step: number): number[] {
    const last = count - 1
    const labels: number[] = []
    for (let i = 0; i < last; i += step) {
        labels.push(i)
    }
    const previous = labels[labels.length - 1]
    if (previous !== undefined && previous !== 0 && last - previous < step / 2) {
        labels.pop()
    }
    labels.push(last)
    return labels
}

/**
 * Draws the map: free cells, obstacles, cell lines and axis numbers.
 * The context must already be scaled so that one unit is one CSS pixel.
 */
export function drawMap(
    ctx: CanvasRenderingContext2D,
    grid: Grid,
    layout: MapLayout,
    theme: MapTheme,
): void {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)

    // Cells and lines stay below and to the right of the axis numbers.
    const width = ctx.canvas.clientWidth
    const height = ctx.canvas.clientHeight
    ctx.save()
    ctx.beginPath()
    ctx.rect(AXIS_MARGIN, AXIS_MARGIN, width - AXIS_MARGIN, height - AXIS_MARGIN)
    ctx.clip()
    drawCells(ctx, grid, layout, theme)
    if (layout.cellSize >= MIN_CELL_SIZE_FOR_LINES) {
        drawCellLines(ctx, grid, layout, theme)
    }
    ctx.restore()

    drawAxes(ctx, grid, layout, theme)
}

/** Free cells as one rectangle, then the obstacles of each row merged into horizontal runs. */
function drawCells(ctx: CanvasRenderingContext2D, grid: Grid, layout: MapLayout, theme: MapTheme) {
    const { cellSize, originX, originY } = layout
    const { width, height, passable } = grid

    ctx.fillStyle = theme.free
    ctx.fillRect(originX, originY, width * cellSize, height * cellSize)

    ctx.fillStyle = theme.obstacle
    for (let y = 0; y < height; y++) {
        const rowOffset = y * width
        let x = 0
        while (x < width) {
            if (passable[rowOffset + x] !== BLOCKED) {
                x++
                continue
            }
            const runStart = x
            while (x < width && passable[rowOffset + x] === BLOCKED) {
                x++
            }
            ctx.fillRect(
                originX + runStart * cellSize,
                originY + y * cellSize,
                (x - runStart) * cellSize,
                cellSize,
            )
        }
    }
}

/** One line per cell border, drawn half a pixel off so that it covers exactly one pixel. */
function drawCellLines(ctx: CanvasRenderingContext2D, grid: Grid, layout: MapLayout, theme: MapTheme) {
    const { cellSize, originX, originY } = layout
    const right = originX + grid.width * cellSize
    const bottom = originY + grid.height * cellSize

    ctx.beginPath()
    for (let x = 0; x <= grid.width; x++) {
        const px = originX + x * cellSize + 0.5
        ctx.moveTo(px, originY)
        ctx.lineTo(px, bottom)
    }
    for (let y = 0; y <= grid.height; y++) {
        const py = originY + y * cellSize + 0.5
        ctx.moveTo(originX, py)
        ctx.lineTo(right, py)
    }
    ctx.strokeStyle = theme.gridLine
    ctx.lineWidth = 1
    ctx.stroke()
}

/** Column numbers above the grid and row numbers on its left, centred on their cell. */
function drawAxes(ctx: CanvasRenderingContext2D, grid: Grid, layout: MapLayout, theme: MapTheme) {
    const { cellSize, originX, originY } = layout
    const step = axisStep(cellSize)
    // When the grid goes past the top or left edge, the numbers stop there instead of leaving the view.
    const top = Math.max(originY, AXIS_MARGIN)
    const left = Math.max(originX, AXIS_MARGIN)

    ctx.fillStyle = theme.axisText
    ctx.font = theme.axisFont

    ctx.textAlign = "center"
    ctx.textBaseline = "bottom"
    for (const x of axisLabels(grid.width, step)) {
        const centre = originX + (x + 0.5) * cellSize
        if (centre < AXIS_MARGIN) continue // column hidden under the row numbers
        ctx.fillText(String(x), centre, top - AXIS_GAP)
    }

    ctx.textAlign = "right"
    ctx.textBaseline = "middle"
    for (const y of axisLabels(grid.height, step)) {
        const centre = originY + (y + 0.5) * cellSize
        if (centre < AXIS_MARGIN) continue // row hidden under the column numbers
        ctx.fillText(String(y), left - AXIS_GAP, centre)
    }
}
