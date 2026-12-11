import { CliError } from './errors.js'

export interface PaginatedResult<T> {
    results: T[]
    nextCursor: string | null
}

export interface PaginateOptions {
    limit: number
    perPage?: number
    startCursor?: string
}

type FetchPage<T> = (
    cursor: string | null,
    limit: number,
) => Promise<{ results: T[]; nextCursor: string | null }>

export async function paginate<T>(
    fetchPage: FetchPage<T>,
    options: PaginateOptions,
): Promise<PaginatedResult<T>> {
    const { limit, perPage = 200, startCursor } = options
    const all: T[] = []
    let cursor: string | null = startCursor ?? null

    while (all.length < limit) {
        const remaining = limit - all.length
        const pageSize = Math.min(remaining, perPage)

        const response = await fetchPage(cursor, pageSize)
        all.push(...response.results)
        cursor = response.nextCursor

        if (!cursor) break
    }

    return {
        results: all.slice(0, limit),
        nextCursor: cursor,
    }
}

export const LIMITS = {
    tasks: 300,
    projects: 50,
    sections: 300,
    labels: 300,
    comments: 10,
} as const

/**
 * Commander parser for `--limit`: pass it as the option's third argument so a
 * bad value fails while the arguments are parsed, before any request. Throws
 * `INVALID_LIMIT` unless the value is a positive whole number: a limit of zero,
 * a negative one or one that is not a number would otherwise fetch nothing and
 * report an empty list.
 */
export function parseLimit(value: string): number {
    const n = Number(value)
    if (!Number.isInteger(n) || n <= 0) {
        throw new CliError('INVALID_LIMIT', `Invalid limit: "${value}"`, [
            'Limit must be a positive integer',
        ])
    }
    return n
}
