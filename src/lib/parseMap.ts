import type { Grid, ParseResult } from "./types"

export const PASSABLE = 1
export const BLOCKED = 0

const PASSABLE_CHARS = new Set([".", "G"])
const HEADER_LINES = 4

/**
 * Parses the content of a MovingAI `.map` file.
 *
 * @param text - The whole content of the file.
 * @returns The grid, or an error with the line of the file where it was found.
 */
export function parseMap(text: string): ParseResult<Grid> {
    const lines = text.split(/\r?\n/)

    if (!/^type\s+\S+$/.test(lines[0]?.trim() ?? "")) {
        return { ok: false, error: 'Expected "type <name>"', line: 1 }
    }

    const height = readDimension(lines[1], "height")
    if (height === null) {
        return { ok: false, error: 'Expected "height <positive integer>"', line: 2 }
    }

    const width = readDimension(lines[2], "width")
    if (width === null) {
        return { ok: false, error: 'Expected "width <positive integer>"', line: 3 }
    }

    if (lines[3]?.trim() !== "map") {
        return { ok: false, error: 'Expected "map"', line: 4 }
    }

    const rows = lines.slice(HEADER_LINES)
    while (rows.length > 0 && rows[rows.length - 1].trim() === "") {
        rows.pop()
    }

    if (rows.length !== height) {
        return {
            ok: false,
            error: `Expected ${height} map rows, found ${rows.length}`,
            line: HEADER_LINES + 1 + Math.min(rows.length, height),
        }
    }

    const passable = new Uint8Array(width * height)
    for (let y = 0; y < height; y++) {
        const row = rows[y]
        if (row.length !== width) {
            return {
                ok: false,
                error: `Row has ${row.length} cells, expected ${width}`,
                line: HEADER_LINES + 1 + y,
            }
        }

        const rowOffset = y * width
        for (let x = 0; x < width; x++) {
            passable[rowOffset + x] = PASSABLE_CHARS.has(row[x]) ? PASSABLE : BLOCKED
        }
    }

    return { ok: true, value: { width, height, passable } }
}

/** Reads a header line such as "height 32"; returns null if it is missing or not a positive integer. */
function readDimension(line: string | undefined, name: string): number | null {
    const match = line?.trim().match(new RegExp(`^${name}\\s+(\\d+)$`))
    if (!match) {
        return null
    }
    const value = Number(match[1])
    return value > 0 ? value : null
}