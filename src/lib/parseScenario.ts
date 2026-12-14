import type { Scenario, ScenarioEntry, ParseResult } from "./types";

const FIELDS = 9

/**
 * Parses the content of a MovingAI `.scen` file.
 *
 * @param text - The whole content of the file.
 * @returns The scenario, or an error with the line of the file where it was found.
 */
export function parseScenario(text: string): ParseResult<Scenario> {
    const lines = text.split(/\r?\n/)

    // Header
    if (!/^version\s+\d+(\.\d+)?$/.test(lines[0]?.trim() ?? '')) {
        return { ok: false, error: 'Expected "version <number>"', line: 1 }
    }

    // Entries
    const rows = lines.slice(1)
    while (rows.length > 0 && rows[rows.length - 1].trim() === '') {
        rows.pop()
    }

    if (rows.length === 0) {
        return { ok: false, error: 'The scenario has no entries', line: 2 }
    }

    let mapName = ''
    let width = 0
    let height = 0
    const entries: ScenarioEntry[] = []

    for (let i = 0; i < rows.length; i++) {
        const line = i + 2 
        const fields = rows[i].split('\t')

        if (fields.length !== FIELDS) {
            return { ok: false, error: `Expected ${FIELDS} tab-separated fields, found ${fields.length}`, line }
        }

        // Fields: | bucket | map | map width | map height | start x | start y | target x | target y | optimal length |
        // The bucket(group) and the optimal length are ignored.
        const name = fields[1].trim()
        const numbers = fields.slice(2, 8).map(readInteger)
        if (numbers.includes(null)) {
            return { ok: false, error: 'Map size and coordinates must be non-negative integers', line }
        }
        const [w, h, startX, startY, targetX, targetY] = numbers as number[]

        if (w === 0 || h === 0) {
            return { ok: false, error: 'Map width and height must be positive', line }
        }

        if (i === 0) {
            mapName = name
            width = w
            height = h
        } else if (name !== mapName || w !== width || h !== height) {
            return { ok: false, error: 'All entries must refer to the same map and size', line }
        }

        if (startX >= width || targetX >= width || startY >= height || targetY >= height) {
            return { ok: false, error: `Coordinates are outside the ${width}x${height} map`, line }
        }

        entries.push({ start: { x: startX, y: startY }, target: { x: targetX, y: targetY } })
    }

    return { ok: true, value: { mapName, width, height, entries } }
}

/** Reads a field that must be a non-negative integer; returns null otherwise. */
function readInteger(field: string): number | null {
    const trimmed = field.trim()
    return /^\d+$/.test(trimmed) ? Number(trimmed) : null
}