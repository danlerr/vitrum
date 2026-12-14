import { describe, expect, it } from 'vitest'
import { parseScenario } from '../src/lib/parseScenario'
import berlinScenario from './fixtures/Berlin_1_256-even-1.scen?raw'

const VALID = [
    'version 1',
    '0\tmaze-32-32-2.map\t32\t32\t5\t3\t20\t27\t41.24264069',
    '0\tmaze-32-32-2.map\t32\t32\t14\t8\t2\t30\t33.89949493',
].join('\n')

describe('parseScenario', () => {
    it('parses a valid scenario', () => {
        expect(parseScenario(VALID)).toEqual({
            ok: true,
            value: {
                mapName: 'maze-32-32-2.map',
                width: 32,
                height: 32,
                entries: [
                    { start: { x: 5, y: 3 }, target: { x: 20, y: 27 } },
                    { start: { x: 14, y: 8 }, target: { x: 2, y: 30 } },
                ],
            },
        })
    })

    it('accepts "version 1.0", Windows line endings and trailing empty lines', () => {
        const text = VALID.replace('version 1', 'version 1.0').replaceAll('\n', '\r\n') + '\r\n\r\n'
        expect(parseScenario(text).ok).toBe(true)
    })

    it('rejects a missing version line', () => {
        const text = VALID.replace('version 1\n', '')
        expect(parseScenario(text)).toMatchObject({ ok: false, line: 1 })
    })

    it('rejects a scenario without entries', () => {
        expect(parseScenario('version 1\n')).toMatchObject({ ok: false, line: 2 })
    })

    it('rejects an entry with a missing field', () => {
        const text = VALID.replace('\t41.24264069', '')
        expect(parseScenario(text)).toMatchObject({ ok: false, line: 2 })
    })

    it('rejects a non-numeric coordinate', () => {
        const text = VALID.replace('\t14\t8\t', '\t14\tx\t')
        expect(parseScenario(text)).toMatchObject({ ok: false, line: 3 })
    })

    it('rejects entries that refer to different maps', () => {
        const text = VALID.replace('maze-32-32-2.map\t32\t32\t14', 'other.map\t32\t32\t14')
        expect(parseScenario(text)).toMatchObject({ ok: false, line: 3 })
    })

    it('rejects coordinates outside the map', () => {
        const text = VALID.replace('\t20\t27\t', '\t32\t27\t')
        expect(parseScenario(text)).toMatchObject({ ok: false, line: 2 })
    })

    it('parses a real benchmark scenario', () => {
        const result = parseScenario(berlinScenario)
        expect(result.ok).toBe(true)
        if (result.ok) {
            expect(result.value.mapName).toBe('Berlin_1_256.map')
            expect(result.value.width).toBe(256)
            expect(result.value.height).toBe(256)
            expect(result.value.entries).toHaveLength(950)
            expect(result.value.entries[0]).toEqual({
                start: { x: 220, y: 92 },
                target: { x: 194, y: 65 },
            })
        }
    })
})