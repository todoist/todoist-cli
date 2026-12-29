import { CliError } from './errors.js'

/**
 * Todoist's filter lists, in order. Each unescaped comma ends a list, even
 * inside parentheses, and backslashes escape special characters; the escapes
 * are kept for the API. `unbalanced` is set when a list doesn't close its own
 * parentheses.
 */
function splitFilterLists(query: string): { lists: string[]; unbalanced: boolean } {
    const lists: string[] = []
    let current = ''
    let depth = 0
    let unbalanced = false
    let escaped = false

    for (const character of query) {
        if (escaped) {
            current += character
            escaped = false
            continue
        }
        if (character === ',') {
            unbalanced ||= depth !== 0
            lists.push(current.trim())
            current = ''
            depth = 0
            continue
        }
        current += character
        if (character === '\\') escaped = true
        else if (character === '(') depth++
        else if (character === ')') unbalanced ||= --depth < 0
    }

    unbalanced ||= depth !== 0
    lists.push(current.trim())
    return { lists, unbalanced }
}

/** Split Todoist's multi-list filter syntax into one query per list, dropping empty ones. */
export function splitFilterQueries(query: string): string[] {
    const lists = splitFilterLists(query).lists.filter(Boolean)
    return lists.length > 0 ? lists : [query]
}

/**
 * A filter as one query, for combining with other conditions. Todoist's filter
 * search refuses a query with several lists, so they are joined with `|` and
 * searched at once. When there are several, a list that doesn't close its own
 * parentheses could pair with another's once joined, so it is refused.
 */
export function asSingleFilterQuery(filter: string): string {
    const { lists, unbalanced } = splitFilterLists(filter)
    if (unbalanced && lists.length > 1) {
        throw new CliError(
            'INVALID_FILTER_QUERY',
            'A comma ends a filter list even inside parentheses, so each list must close its own.',
            ['Inside parentheses, join with |, as in "p1 & (today | overdue)"'],
        )
    }
    const kept = lists.filter(Boolean)
    if (kept.length === 0 && lists.length > 1) {
        throw new CliError('INVALID_FILTER_QUERY', 'The filter has commas but no conditions.', [
            'Give at least one condition, such as "today"',
        ])
    }
    return kept.length > 1 ? kept.map((list) => `(${list})`).join(' | ') : (kept[0] ?? '')
}
