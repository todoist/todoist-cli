import { describe, expect, it } from 'vitest'
import { wholeNumberParser } from './whole-number.js'

describe('wholeNumberParser', () => {
    const parseWeeks = wholeNumberParser({
        code: 'INVALID_WEEKS',
        name: 'number of weeks',
        hint: 'Use a whole number of weeks from 1 to 12',
        min: 1,
        max: 12,
    })

    it.each([
        ['1', 1],
        ['12', 12],
        ['07', 7],
    ])('reads %j as %i', (value, expected) => {
        expect(parseWeeks(value)).toBe(expected)
    })

    it.each(['', ' 5', '0x5', '1e1', '2.5', '5x', '-1', '0', '13'])(
        'rejects %j, naming the value',
        (value) => {
            expect(() => parseWeeks(value)).toThrow(
                expect.objectContaining({
                    code: 'INVALID_WEEKS',
                    message: `Invalid number of weeks: "${value}"`,
                }),
            )
        },
    )
})
