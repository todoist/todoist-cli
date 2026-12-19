import { describe, expect, it } from 'vitest'
import { asSingleFilterQuery, splitFilterQueries } from './filter-query.js'

describe('splitFilterQueries', () => {
    it('ignores empty filter sections', () => {
        expect(splitFilterQueries('today,,  , tomorrow')).toEqual(['today', 'tomorrow'])
    })

    it('only splits commas preceded by an even number of backslashes', () => {
        expect(splitFilterQueries(String.raw`#Research\, Inc, today`)).toEqual([
            String.raw`#Research\, Inc`,
            'today',
        ])
        expect(splitFilterQueries(String.raw`#Research\\, Inc, today`)).toEqual([
            String.raw`#Research\\`,
            'Inc',
            'today',
        ])
    })
})

describe('asSingleFilterQuery', () => {
    it.each([
        ['today, overdue', '(today) | (overdue)'],
        ['(p1 | p2), today', '((p1 | p2)) | (today)'],
        ['today,, ', 'today'],
        [String.raw`#Research\, Inc`, String.raw`#Research\, Inc`],
        ['   ', ''],
        ['(today', '(today'],
    ])('reads %j as %j', (filter, query) => {
        expect(asSingleFilterQuery(filter)).toBe(query)
    })

    it.each(['p1 & (today, overdue)', '(today), overdue)', '(today, overdue'])(
        'refuses %j, whose lists do not close their own parentheses',
        (filter) => {
            expect(() => asSingleFilterQuery(filter)).toThrow(
                expect.objectContaining({
                    code: 'INVALID_FILTER_QUERY',
                    hints: ['Inside parentheses, join with |, as in "p1 & (today | overdue)"'],
                }),
            )
        },
    )

    it('refuses commas with no conditions', () => {
        expect(() => asSingleFilterQuery(' , ')).toThrow(
            expect.objectContaining({ code: 'INVALID_FILTER_QUERY' }),
        )
    })
})
