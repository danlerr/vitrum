import { describe, expect, it } from 'vitest'
import { parseMap } from '../src/lib/parseMap'
import berlinMap from './fixtures/Berlin_1_256.map?raw'

const VALID = ['type octile', 'height 3', 'width 4', 'map', '.@..', '....', '..@T'].join('\n')

describe('parseMap', () => {
    it('parses a valid map', () => {
        expect(parseMap(VALID)).toEqual({
            ok: true,
            value: {
                width: 4,
                height: 3,
                passable: [
                    true, false, true, true,
                    true, true, true, true,
                    true, true, false, false,
                ],
            },
        })
    })

    it('accepts Windows line endings and trailing empty lines', () => {
        const result = parseMap(VALID.replaceAll('\n', '\r\n') + '\r\n\r\n')
        expect(result.ok).toBe(true)
    })

    it('rejects a wrong height line', () => {
        const text = VALID.replace('height 3', 'heigth 3')
        expect(parseMap(text)).toMatchObject({ ok: false, line: 2 })
    })

    it('rejects a zero width', () => {
        const text = VALID.replace('width 4', 'width 0')
        expect(parseMap(text)).toMatchObject({ ok: false, line: 3 })
    })

    it('rejects a missing row', () => {
        const text = ['type octile', 'height 3', 'width 4', 'map', '....', '....'].join('\n')
        expect(parseMap(text)).toMatchObject({ ok: false, line: 7 })
    })

    it('rejects a row of the wrong length', () => {
        const text = VALID.replace('....', '...')
        expect(parseMap(text)).toMatchObject({ ok: false, line: 6 })
    })

    it('parses a real benchmark map', () => {
    const result = parseMap(berlinMap)
    expect(result.ok).toBe(true)
    if (result.ok) {
        expect(result.value.width).toBe(256)
        expect(result.value.height).toBe(256)
        expect(result.value.passable).toHaveLength(256 * 256)
        expect(result.value.passable).toContain(false)
    }
})
})