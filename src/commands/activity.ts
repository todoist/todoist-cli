import { resolveOutputMode } from '@todoist/cli-core'
import {
    formatUserShortName,
    isWorkspaceProject,
    type ActivityEvent,
    type ActivityObjectEventType,
} from '@todoist/sdk'
import chalk from 'chalk'
import { Command, Option } from 'commander'
import {
    getAccountTimezone,
    getApi,
    getCurrentUserId,
    type Project,
    wrapApiError,
} from '../lib/api/core.js'
import { withCaseInsensitiveChoices } from '../lib/completion.js'
import { CURSOR_DESCRIPTION } from '../lib/constants.js'
import {
    addDays,
    formatWallClockInTimezone,
    parseDateOption,
    startOfDayInTimezone,
} from '../lib/dates.js'
import { CliError } from '../lib/errors.js'
import type { Pagination } from '../lib/options.js'
import { formatPaginatedJson, formatPaginatedNdjson } from '../lib/output.js'
import { paginate, parseLimit } from '../lib/pagination.js'
import { extractId, isIdRef, resolveProjectRef } from '../lib/refs.js'
import { truncateForDisplay } from '../lib/text.js'

interface ActivityOptions extends Pagination {
    since?: string
    until?: string
    type?: string
    event?: string
    project?: string
    by?: string
    json?: boolean
    ndjson?: boolean
    full?: boolean
}

const ACTIVITY_LIMIT = 100

const EVENT_COLORS: Record<string, (s: string) => string> = {
    added: chalk.green,
    completed: chalk.green,
    updated: chalk.yellow,
    deleted: chalk.red,
    uncompleted: chalk.yellow,
    archived: chalk.gray,
    unarchived: chalk.cyan,
    shared: chalk.magenta,
    left: chalk.gray,
    reordered: chalk.cyan,
    moved: chalk.cyan,
}

const OBJECT_TYPE_LABELS: Record<string, string> = {
    task: 'task',
    item: 'task',
    comment: 'comment',
    note: 'comment',
    project: 'project',
}

const EVENT_CHOICES = Object.keys(EVENT_COLORS)
const OBJECT_TYPE_CHOICES = [...new Set(Object.values(OBJECT_TYPE_LABELS))]

function formatEventType(eventType: string): string {
    const colorFn = EVENT_COLORS[eventType] || chalk.white
    return colorFn(eventType.padEnd(11))
}

function formatObjectType(objectType: string): string {
    const label = OBJECT_TYPE_LABELS[objectType] || objectType
    return chalk.dim(label.padEnd(8))
}

/** An event's instant as `MM-DD HH:mm` on the clock of the account's `timezone`. */
function formatEventDate(date: Date, timezone: string | undefined): string {
    return chalk.dim(formatWallClockInTimezone(date, timezone).slice(5))
}

function getEventContent(event: ActivityEvent): string {
    const extra = event.extraData as Record<string, unknown> | null

    if (extra?.content) {
        return String(extra.content)
    }
    if (extra?.name) {
        return String(extra.name)
    }
    if (extra?.last_content) {
        return String(extra.last_content)
    }
    if (extra?.last_name) {
        return String(extra.last_name)
    }

    return `id:${event.objectId}`
}

function truncateContent(content: string, maxLength = 100): string {
    const firstLine = content.split('\n')[0]
    // Unlike the comment previews, the ellipsis counts toward `maxLength` here,
    // so the helper's budget is three short of it. The outer check stays in code
    // units: it only decides WHETHER to cut, never where, so it cannot split a pair.
    return firstLine.length <= maxLength ? firstLine : truncateForDisplay(firstLine, maxLength - 3)
}

function formatActivityRow(
    event: ActivityEvent,
    timezone: string | undefined,
    projectName?: string,
    initiatorName?: string | null,
    showInitiator = false,
): string {
    const date = formatEventDate(event.eventDate, timezone)
    const eventType = formatEventType(event.eventType)
    const objectType = formatObjectType(event.objectType)
    const content = getEventContent(event)

    const metaParts = [date, eventType, objectType]
    if (projectName) {
        metaParts.push(chalk.cyan(projectName))
    }
    if (showInitiator && initiatorName) {
        metaParts.push(chalk.magenta(`by ${initiatorName}`))
    }

    const line1 = `  ${metaParts.join('  ')}`
    const line2 = `    ${truncateContent(content)}`

    return `${line1}\n${line2}`
}

// The API refuses a range longer than this.
const MAX_RANGE_DAYS = 365
const DAY_MS = 24 * 60 * 60 * 1000

/** An instant as the API takes it, in UTC to the second: `2025-01-01T06:00:00Z`. */
function toApiInstant(instant: Date): string {
    return instant.toISOString().replace(/\.\d{3}Z$/, 'Z')
}

/** Todoist's refusal of a range that starts before the oldest activity the plan keeps. */
function isHistoryLimitRefusal(error: unknown): error is CliError {
    return (
        error instanceof CliError &&
        error.code === 'PREMIUM_REQUIRED' &&
        /older than the plan's history limit/i.test(error.message)
    )
}

/** Reads `--since` and `--until` as days, in order, before any request is made. */
function readDateFlags(
    sinceFlag: string | undefined,
    untilFlag: string | undefined,
): { since?: string; until?: string } {
    const since = sinceFlag ? parseDateOption(sinceFlag, '--since').date : undefined
    const until = untilFlag ? parseDateOption(untilFlag, '--until').date : undefined
    if (since && until && until < since) {
        throw new CliError('INVALID_DATE_RANGE', '--until must not be before --since', [
            `Received --since ${since} --until ${until}`,
        ])
    }
    return { since, until }
}

/**
 * The instants `--since` and `--until` cover: whole days in the account's `timezone`, from the
 * start of the `--since` day to the end of the `--until` day. The API reads a bare date as UTC
 * midnight and leaves out `date_to` itself, so the days are sent as instants.
 */
function dateRangeIn(
    since: string | undefined,
    until: string | undefined,
    timezone: string | undefined,
): { dateFrom?: string; dateTo?: string } {
    const from = since ? startOfDayInTimezone(since, timezone) : undefined
    const to = until ? startOfDayInTimezone(addDays(until, 1), timezone) : undefined
    if (from && to && until && to.getTime() - from.getTime() > MAX_RANGE_DAYS * DAY_MS) {
        throw new CliError('INVALID_DATE_RANGE', 'Activity date ranges cannot exceed 365 days', [
            `Split the range, for example --since ${addDays(until, -363)} --until ${until} for the most recent part.`,
        ])
    }
    return {
        dateFrom: from && toApiInstant(from),
        dateTo: to && toApiInstant(to),
    }
}

export function registerActivityCommand(program: Command): void {
    program
        .command('activity')
        .description('View activity logs')
        .option('--since <date>', 'First day to include (YYYY-MM-DD, in your Todoist time zone)')
        .option('--until <date>', 'Last day to include (YYYY-MM-DD, in your Todoist time zone)')
        .addOption(
            withCaseInsensitiveChoices(
                new Option('--type <type>', 'Filter by object type (task, comment, project)'),
                OBJECT_TYPE_CHOICES,
            ),
        )
        .addOption(
            withCaseInsensitiveChoices(
                new Option('--event <type>', 'Filter by event type'),
                EVENT_CHOICES,
            ),
        )
        .option('--project <name>', 'Filter by project')
        .option('--by <user>', 'Filter by initiator (use "me" for yourself)')
        .option('--limit <n>', `Limit results (default: ${ACTIVITY_LIMIT})`, parseLimit)
        .option('--cursor <cursor>', CURSOR_DESCRIPTION)
        .option('--json', 'Output as JSON')
        .option('--ndjson', 'Output as newline-delimited JSON')
        .option('--full', 'Include all fields in JSON output')
        .action(async (options: ActivityOptions) => {
            const outputMode = resolveOutputMode(options)

            const { since, until } = readDateFlags(options.since, options.until)
            // Days are the account's, so look its time zone up alongside the other lookups.
            // It never rejects: a failed lookup falls back to the machine's zone.
            let timezone = since || until ? getAccountTimezone() : undefined

            const api = await getApi()

            const project = options.project
                ? await resolveProjectRef(api, options.project, { includeUnjoined: true })
                : undefined
            const projectId = project?.id

            let initiatorId: string | undefined
            if (options.by) {
                if (options.by.toLowerCase() === 'me') {
                    initiatorId = await getCurrentUserId()
                } else if (isIdRef(options.by)) {
                    initiatorId = extractId(options.by)
                } else {
                    initiatorId = options.by
                }
            }

            const { dateFrom, dateTo } = dateRangeIn(since, until, await timezone)

            const targetLimit = options.limit ?? ACTIVITY_LIMIT

            const objectEventTypes: ActivityObjectEventType | undefined =
                options.type || options.event
                    ? (`${options.type ?? ''}:${options.event ?? ''}` as ActivityObjectEventType)
                    : undefined
            // Once the plan's history limit has cut `--since` off, later pages leave it out too:
            // their cursors belong to the search without it.
            let searchFrom = dateFrom
            const { results: events, nextCursor } = await paginate(
                async (cursor, limit) => {
                    const fetchPage = (from: string | undefined) =>
                        api.getActivityLogs({
                            dateFrom: from,
                            dateTo,
                            objectEventTypes,
                            parentProjectId: projectId,
                            initiatorId,
                            cursor: cursor ?? undefined,
                            limit,
                        })
                    let resp: Awaited<ReturnType<typeof fetchPage>>
                    try {
                        resp = await fetchPage(searchFrom)
                    } catch (error) {
                        // getActivityLogs isn't wrapped by getApi, so read Todoist's refusal here.
                        const refusal = await wrapApiError(error, 'getActivityLogs')
                        if (!searchFrom || !isHistoryLimitRefusal(refusal)) throw refusal
                        searchFrom = undefined
                        try {
                            resp = await fetchPage(undefined)
                        } catch (retryError) {
                            const retryRefusal = await wrapApiError(retryError, 'getActivityLogs')
                            if (!isHistoryLimitRefusal(retryRefusal)) throw retryRefusal
                            throw new CliError(
                                retryRefusal.code,
                                retryRefusal.message,
                                [
                                    "All of this range is older than the activity your plan keeps, so retrying won't help. Leave out --until to list the newest activity it keeps; older activity needs a plan upgrade",
                                ],
                                retryRefusal.type,
                            )
                        }
                    }
                    return { results: resp.results, nextCursor: resp.nextCursor }
                },
                { limit: targetLimit, startCursor: options.cursor },
            )

            if (dateFrom && !searchFrom) {
                console.error(
                    "Your plan doesn't keep activity from as far back as --since, so this lists only the activity it keeps. Older activity needs a plan upgrade.",
                )
            }

            if (outputMode === 'json') {
                console.log(
                    formatPaginatedJson({ results: events, nextCursor }, undefined, options.full),
                )
                return
            }

            if (outputMode === 'ndjson') {
                console.log(
                    formatPaginatedNdjson({ results: events, nextCursor }, undefined, options.full),
                )
                return
            }

            if (events.length === 0) {
                console.log('No activity found.')
                if (nextCursor) {
                    console.log(
                        chalk.dim(
                            '\n... more items exist. Use --cursor to paginate, or narrow results with --since/--until.',
                        ),
                    )
                }
                return
            }

            // Event times are read on the account's clock too. JSON keeps the instant as it is,
            // so only the printed list needs the zone.
            timezone ??= getAccountTimezone()
            const [{ results: allProjects }, accountTimezone] = await Promise.all([
                api.getProjects(),
                timezone,
            ])
            const projects = new Map<string, Project>(allProjects.map((p) => [p.id, p]))
            // A workspace project the user hasn't joined isn't in their project list.
            if (project) projects.set(project.id, project)

            const workspaceIds = new Set<string>()
            for (const event of events) {
                if (!event.parentProjectId) continue
                const proj = projects.get(event.parentProjectId)
                if (proj && isWorkspaceProject(proj)) {
                    workspaceIds.add(proj.workspaceId)
                }
            }

            const userNames = new Map<string, string>()
            for (const wsId of workspaceIds) {
                let cursor: string | undefined
                while (true) {
                    const response = await api.getWorkspaceUsers({
                        workspaceId: wsId,
                        cursor,
                        limit: 200,
                    })
                    for (const user of response.workspaceUsers) {
                        userNames.set(user.userId, user.fullName)
                    }
                    if (!response.hasMore || !response.nextCursor) break
                    cursor = response.nextCursor
                }
            }

            console.log(chalk.bold(`Activity (${events.length})`))
            console.log('')

            for (const event of events) {
                const projectName = event.parentProjectId
                    ? projects.get(event.parentProjectId)?.name
                    : undefined

                let initiatorName: string | null = null
                if (event.initiatorId && userNames.size > 0) {
                    const fullName = userNames.get(event.initiatorId)
                    if (fullName) {
                        initiatorName = formatUserShortName(fullName)
                    }
                }

                console.log(
                    formatActivityRow(
                        event,
                        accountTimezone,
                        projectName,
                        initiatorName,
                        userNames.size > 0,
                    ),
                )
                console.log('')
            }

            if (nextCursor) {
                console.log(
                    chalk.dim(
                        '\n... more items exist. Use --cursor to paginate, or narrow results with --since/--until.',
                    ),
                )
            }
        })
}
