import { outputIds, resolveOutputMode } from '@todoist/cli-core'
import chalk from 'chalk'
import { getAccountTimezone, getApi } from '../../lib/api/core.js'
import { formatDateInTimezone } from '../../lib/dates.js'
import type { PaginatedViewOptions } from '../../lib/options.js'
import {
    formatNextCursorFooter,
    formatNextCursorNotice,
    formatPaginatedJson,
    formatPaginatedNdjson,
} from '../../lib/output.js'
import { LIMITS, paginate } from '../../lib/pagination.js'
import { resolveProjectId } from '../../lib/refs.js'
import { sectionUrl } from '../../lib/urls.js'

export async function listArchivedSections(
    projectRef: string,
    options: PaginatedViewOptions,
): Promise<void> {
    const outputMode = resolveOutputMode(options)
    const api = await getApi()
    const projectId = await resolveProjectId(api, projectRef)

    const targetLimit = options.all
        ? Number.MAX_SAFE_INTEGER
        : options.limit
          ? parseInt(options.limit, 10)
          : LIMITS.sections

    const { results: sections, nextCursor } = await paginate(
        (cursor, limit) =>
            api.getArchivedSections({ projectId, cursor: cursor ?? undefined, limit }),
        { limit: targetLimit, startCursor: options.cursor },
    )

    if (outputMode === 'ids-only') {
        outputIds(sections, (section) => section.id, formatNextCursorNotice(nextCursor))
        return
    }

    if (outputMode === 'json') {
        console.log(
            formatPaginatedJson(
                { results: sections, nextCursor },
                'section',
                options.full,
                options.showUrls,
            ),
        )
        return
    }

    if (outputMode === 'ndjson') {
        console.log(
            formatPaginatedNdjson(
                { results: sections, nextCursor },
                'section',
                options.full,
                options.showUrls,
            ),
        )
        return
    }

    if (sections.length === 0) {
        console.log('No archived sections.')
        return
    }

    const timezone = await getAccountTimezone()
    for (const section of sections) {
        const archived = section.archivedAt
            ? `  ${chalk.dim(`archived ${formatDateInTimezone(section.archivedAt, timezone)}`)}`
            : ''
        console.log(`${section.name} ${chalk.dim(`(id:${section.id})`)}${archived}`)
        if (options.showUrls) {
            console.log(`  ${chalk.dim(sectionUrl(section.id))}`)
        }
    }
    console.log(formatNextCursorFooter(nextCursor))
}
