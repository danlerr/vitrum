/** Data Types */

/** 
 * A grid cell. (0, 0) is the top-left corner 
 * x: column
 * y: row 
 */
export type Position = {
    x: number
    y: number 
}

/** 
 * The map of an instance 
 * passable: Traversable cells array 
 * row by row, (x, y) is at index 'y * width + x'
 */
export type Grid = {
    width: number
    height: number
    passable: Uint8Array
}

export type ScenarioEntry = {
    start: Position
    target: Position
}

/** The content of a MovingAI `.scen` file. */
export type Scenario = {
    mapName: string
    width: number
    height: number
    entries: ScenarioEntry[]
}

/** 
 * A solution produced by a solver
 * paths[i][t]: cell occupied by agent i at timestep t 
 */
export type Solution = {
    paths: Position[][]
}

/**
 * Outcome of parsing a file 
 */
export type ParseResult<T> = 
    | { ok: true; value: T }
    | { ok: false; error: string; line?: number }