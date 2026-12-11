import { outputIds, resolveOutputMode } from '@todoist/cli-core'
import chalk from 'chalk'
import { getAccountTimezone } from '../../lib/api/core.js'
import { fetchNotifications } from '../../lib/api/notifications.js'
import { CliError } from '../../lib/errors.js'
import type { PaginatedViewOptions } from '../../lib/options.js'
import { formatPaginatedJson, formatPaginatedNdjson } from '../../lib/output.js'
import {
    formatNotificationDetails,
    formatRelativeTime,
    isShownAsDay,
    stripInvitationSecret,
} from './helpers.js'

type ListOptions = PaginatedViewOptions & {
    type?: string
    unread?: boolean
    read?: boolean
    offset?: string
}

export async function listNotifications(options: ListOptions): Promise<void> {
    const outputMode = resolveOutputMode(options)
    if (options.unread && options.read) {
        throw new CliError('INVALID_OPTIONS', 'Cannot specify both --read and --unread')
    }

    // Note: All filtering (type, read state, pagination) is done client-side because
    // the Todoist Sync API v9 live_notifications endpoint doesn't support server-side
    // filtering or pagination - it returns all notifications in a single response.
    let notifications = await fetchNotifications()

    if (options.type) {
        const types = options.type.split(',').map((t) => t.trim())
        notifications = notifications.filter((n) => types.includes(n.type))
    }

    if (options.unread) {
        notifications = notifications.filter((n) => n.isUnread)
    } else if (options.read) {
        notifications = notifications.filter((n) => !n.isUnread)
    }

    const totalCount = notifications.length
    const offset = options.offset ? parseInt(options.offset, 10) : 0
    const limit = options.limit ?? 10
    const hasMore = totalCount > offset + limit
    notifications = notifications.slice(offset, offset + limit)
    const nextOffset = offset + limit
    const paginationNotice = hasMore
        ? `... showing ${offset + 1}-${offset + notifications.length} of ${totalCount}. Use --offset ${nextOffset} to see more.`
        : ''

    const sanitized = notifications.map(stripInvitationSecret)

    if (outputMode === 'ids-only') {
        outputIds(
            notifications,
            (notification) => notification.id,
            paginationNotice ? chalk.dim(paginationNotice) : '',
        )
        return
    }

    if (outputMode === 'json') {
        console.log(
            formatPaginatedJson(
                { results: sanitized, nextCursor: null },
                'notification',
                options.full,
                false,
            ),
        )
        return
    }

    if (outputMode === 'ndjson') {
        console.log(
            formatPaginatedNdjson(
                { results: sanitized, nextCursor: null },
                'notification',
                options.full,
                false,
            ),
        )
        return
    }

    if (notifications.length === 0) {
        console.log('No notifications.')
        return
    }

    // A notification from the last week shows as a time ago. An older one shows its day, which
    // is the account's day, so the zone is looked up only when one is listed. The check and the
    // formatting read one `now`, so no notification crosses the week between them.
    const now = new Date()
    const timezone = notifications.some((n) => isShownAsDay(n.createdAt, now))
        ? await getAccountTimezone()
        : undefined

    const blocks = notifications.map((n) => {
        const unreadMarker = n.isUnread ? chalk.bold('●') : ' '
        const details = formatNotificationDetails(n)
        const line1 = n.isUnread
            ? `${unreadMarker} ${chalk.bold(details)}`
            : `${unreadMarker} ${details}`

        const metaParts = [
            chalk.dim(`id:${n.id}`),
            chalk.cyan(n.type),
            chalk.dim(formatRelativeTime(n.createdAt, timezone, now)),
        ]
        const line2 = `  ${metaParts.join('  ')}`

        return `${line1}\n${line2}`
    })

    console.log(blocks.join('\n\n'))

    if (paginationNotice) {
        console.log(chalk.dim(`\n${paginationNotice}`))
    }
}
