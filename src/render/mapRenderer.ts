import { BLOCKED } from "../lib/parseMap"
import type { Grid } from "../lib/types"

/** Canvas drawing of the map.*/

/** Colours and font used to draw the map. */
type MapTheme = {
    free: string
    obstacle: string
    gridLine: string
    axisText: string
    axisFont: string
}

/**
 * Where the grid is drawn on the canvas, in CSS pixels.
 * cellSize: side of a cell
 * originX, originY: top-left corner of cell (0, 0)
 */
type MapLayout = {
    cellSize: number
    originX: number
    originY: number
}

/** Space reserved above and to the left of the grid for the axis numbers (up to 4 digits). */
const AXIS_MARGIN = 36
/** Cells are never drawn larger than this, so small maps don't fill the screen. */
const MAX_CELL_SIZE = 48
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
        MAX_CELL_SIZE,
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
    drawCells(ctx, grid, layout, theme)
    if (layout.cellSize >= MIN_CELL_SIZE_FOR_LINES) {
        drawCellLines(ctx, grid, layout, theme)
    }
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

    ctx.fillStyle = theme.axisText
    ctx.font = theme.axisFont

    ctx.textAlign = "center"
    ctx.textBaseline = "bottom"
    for (const x of axisLabels(grid.width, step)) {
        ctx.fillText(String(x), originX + (x + 0.5) * cellSize, originY - AXIS_GAP)
    }

    ctx.textAlign = "right"
    ctx.textBaseline = "middle"
    for (const y of axisLabels(grid.height, step)) {
        ctx.fillText(String(y), originX - AXIS_GAP, originY + (y + 0.5) * cellSize)
    }
}
