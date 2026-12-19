import { outputIds, resolveOutputMode } from '@todoist/cli-core'
import chalk from 'chalk'
import { getAccountTimezone, getApi, type Project, type Task } from '../../lib/api/core.js'
import { CollaboratorCache, formatAssignee } from '../../lib/collaborators.js'
import {
    addDays,
    type DateTimeFlag,
    formatDateInTimezone,
    parseDateTimeOption,
} from '../../lib/dates.js'
import { CliError } from '../../lib/errors.js'
import type { PaginatedViewOptions } from '../../lib/options.js'
import {
    formatNextCursorFooter,
    formatNextCursorNotice,
    formatPaginatedJson,
    formatPaginatedNdjson,
    formatTaskRow,
} from '../../lib/output.js'
import { LIMITS, paginate } from '../../lib/pagination.js'
import { resolveProjectRef } from '../../lib/refs.js'

interface CompletedListOptions extends PaginatedViewOptions {
    since?: string
    until?: string
    project?: string
    search?: string
}

const MAX_COMPLETION_DATE_RANGE_DAYS = 93
/** How far back a range too long for the API is searched: a day short of the limit, so a daylight-saving change can't push it over. */
const SEARCHED_RANGE_DAYS = MAX_COMPLETION_DATE_RANGE_DAYS - 1
const DAY_IN_MS = 24 * 60 * 60 * 1000

type CompletionRange = {
    since: string
    until: string
    /** The part of a range too long for one search that was left out, before `since`. */
    earlier?: { since: string; until: string }
}

function formatBound(bound: DateTimeFlag): string {
    return `${bound.date}${bound.time ?? ''}`
}

/** A bound as an instant, reading a day or a time without an offset as UTC: close enough to measure a range. */
function approximateInstant(bound: DateTimeFlag): number {
    const time = bound.time ?? 'T00:00:00'
    return Date.parse(`${bound.date}${/(?:Z|[+-]\d{2}:\d{2})$/.test(time) ? time : `${time}Z`}`)
}

/**
 * Reads `--since` and `--until` as the days or moments the API takes, checking the range.
 * `--until` is exclusive, so an end-of-day timestamp such as `T23:59:59Z` ends at the start of
 * the next day. A range longer than the API allows keeps its most recent part.
 */
function readCompletionDateRange(sinceFlag: string, untilFlag: string): CompletionRange {
    const sinceBound = parseDateTimeOption(sinceFlag, '--since')
    const untilFlagBound = parseDateTimeOption(untilFlag, '--until')
    const untilBound = untilFlagBound.endOfDay
        ? { date: addDays(untilFlagBound.date, 1), endOfDay: false }
        : untilFlagBound
    const since = formatBound(sinceBound)
    const until = formatBound(untilBound)
    const rangeDays = (approximateInstant(untilBound) - approximateInstant(sinceBound)) / DAY_IN_MS

    if (rangeDays <= 0) {
        throw new CliError('INVALID_DATE_RANGE', '--until must be later than --since', [
            `Received --since ${sinceFlag} --until ${untilFlag}`,
        ])
    }

    if (rangeDays <= MAX_COMPLETION_DATE_RANGE_DAYS) return { since, until }

    const split = formatBound({
        ...untilBound,
        date: addDays(untilBound.date, -SEARCHED_RANGE_DAYS),
    })
    return { since: split, until, earlier: { since, until: split } }
}

export async function listCompleted(options: CompletedListOptions): Promise<void> {
    const outputMode = resolveOutputMode(options)
    const isSearch = options.search !== undefined

    if (isSearch && !options.search) {
        throw new CliError('INVALID_SEARCH', 'Search query cannot be empty')
    }

    if (isSearch && (options.since || options.until || options.project)) {
        throw new CliError(
            'CONFLICTING_OPTIONS',
            'Cannot use --since, --until, or --project with --search',
        )
    }

    const targetLimit = options.all ? Number.MAX_SAFE_INTEGER : (options.limit ?? LIMITS.tasks)

    // The API reads the range in the account's time zone, so default it to the account's today.
    const today =
        isSearch || (options.since && options.until)
            ? undefined
            : formatDateInTimezone(new Date(), await getAccountTimezone())
    const range = isSearch
        ? undefined
        : readCompletionDateRange(options.since ?? today!, options.until ?? addDays(today!, 1))

    const api = await getApi()

    const project =
        !isSearch && options.project
            ? await resolveProjectRef(api, options.project, { includeUnjoined: true })
            : undefined
    const projectId = project?.id

    const { results: tasks, nextCursor } = await paginate(
        async (cursor, limit) => {
            if (!range) {
                const resp = await api.searchCompletedTasks({
                    query: options.search!,
                    cursor: cursor ?? undefined,
                    limit,
                })
                return { results: resp.items, nextCursor: resp.nextCursor }
            }
            const resp = await api.getCompletedTasksByCompletionDate({
                since: range.since,
                until: range.until,
                projectId,
                cursor: cursor ?? undefined,
                limit,
            })
            return { results: resp.items, nextCursor: resp.nextCursor }
        },
        { limit: targetLimit, startCursor: options.cursor },
    )

    if (range?.earlier) {
        console.error(
            `Completed tasks can be searched at most 3 months at a time, so this covers ${range.since} to ${range.until}. For the earlier part, run again with --since ${range.earlier.since} --until ${range.earlier.until}`,
        )
    }

    if (outputMode === 'ids-only') {
        outputIds(tasks, (task) => task.id, formatNextCursorNotice(nextCursor))
        return
    }

    if (tasks.length === 0) {
        if (outputMode === 'json') {
            console.log(
                formatPaginatedJson(
                    { results: [], nextCursor },
                    'task',
                    options.full,
                    options.showUrls,
                ),
            )
        } else if (outputMode === 'ndjson') {
            console.log(
                formatPaginatedNdjson(
                    { results: [], nextCursor },
                    'task',
                    options.full,
                    options.showUrls,
                ),
            )
        } else {
            console.log(
                isSearch ? 'No matching completed tasks.' : 'No completed tasks in this period.',
            )
            console.log(formatNextCursorFooter(nextCursor))
        }
        return
    }

    const { results: allProjects } = await api.getProjects()
    const projects = new Map<string, Project>(allProjects.map((p) => [p.id, p]))
    // A workspace project the user hasn't joined isn't in their project list.
    if (project) projects.set(project.id, project)

    const collaboratorCache = new CollaboratorCache()
    await collaboratorCache.preload(api, tasks, projects)

    const getAssigneeName = (task: Task): string | null => {
        return formatAssignee({
            userId: task.responsibleUid,
            projectId: task.projectId,
            projects,
            cache: collaboratorCache,
        })
    }

    if (outputMode === 'json') {
        const tasksWithAssignee = tasks.map((task) => ({
            ...task,
            responsibleName: getAssigneeName(task),
        }))
        console.log(
            formatPaginatedJson(
                { results: tasksWithAssignee, nextCursor },
                'task',
                options.full,
                options.showUrls,
            ),
        )
        return
    }

    if (outputMode === 'ndjson') {
        const tasksWithAssignee = tasks.map((task) => ({
            ...task,
            responsibleName: getAssigneeName(task),
        }))
        console.log(
            formatPaginatedNdjson(
                { results: tasksWithAssignee, nextCursor },
                'task',
                options.full,
                options.showUrls,
            ),
        )
        return
    }

    const header = range
        ? chalk.bold(`Completed (${tasks.length}) - ${range.since} to ${range.until}`)
        : chalk.bold(`Completed (${tasks.length}) - search: "${options.search}"`)
    console.log(header)
    console.log('')

    for (const task of tasks) {
        const projectName = projects.get(task.projectId)?.name
        console.log(
            await formatTaskRow({
                task,
                projectName,
                assignee: getAssigneeName(task) ?? undefined,
                showUrl: options.showUrls,
            }),
        )
        console.log('')
    }
    console.log(formatNextCursorFooter(nextCursor))
}
