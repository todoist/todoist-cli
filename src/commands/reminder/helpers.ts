import {
    LOCATION_TRIGGERS,
    type LocationReminder,
    type LocationTrigger,
    type Reminder,
} from '@todoist/sdk'
import chalk from 'chalk'
import { getAccountTimezone } from '../../lib/api/core.js'
import type { ReminderDue } from '../../lib/api/reminders.js'
import { dueDateWallClock, isFixedInstant } from '../../lib/dates.js'
import { formatDuration } from '../../lib/duration.js'
import { CliError } from '../../lib/errors.js'

export type ReminderTypeFilter = 'time' | 'location'

// `td reminder get` and time-only `list` rows never return location reminders,
// so we narrow the SDK union once and reuse it across both commands.
export type TimeReminder = Extract<Reminder, { type: 'absolute' | 'relative' }>

interface ReminderLike {
    type: Reminder['type']
    minuteOffset?: number
    due?: { date: string }
    isUrgent?: boolean
}

export function formatUrgentBadge(isUrgent: boolean | undefined): string {
    return isUrgent ? ` ${chalk.red('[urgent]')}` : ''
}

function showsOffset(reminder: ReminderLike): reminder is ReminderLike & { minuteOffset: number } {
    return reminder.type === 'relative' && reminder.minuteOffset != null
}

/**
 * The account's time zone, which a reminder time fixed in UTC is read on, as a task's is. Only
 * looked up when one of the reminders shows such a time, since a floating time is already on the
 * account's clock.
 */
export async function reminderTimezone(reminders: ReminderLike[]): Promise<string | undefined> {
    const needsLookup = reminders.some(
        (reminder) =>
            !showsOffset(reminder) &&
            reminder.due?.date != null &&
            isFixedInstant(reminder.due.date),
    )
    return needsLookup ? getAccountTimezone() : undefined
}

/**
 * A reminder's time for people to read. A time the API fixed in UTC (`...Z`) is shown on the
 * clock of `timeZone`, the account's.
 */
export function formatReminderTime(reminder: ReminderLike, timeZone?: string): string {
    if (showsOffset(reminder)) {
        return `${formatDuration(reminder.minuteOffset)} before due`
    }
    if (reminder.due?.date) {
        const date = reminder.due.date
        if (date.includes('T')) {
            return `at ${dueDateWallClock(date, timeZone)}`
        }
        return `at ${date}`
    }
    return 'unknown time'
}

/** One reminder's time for people to read, looking the account's time zone up if it needs it. */
export async function describeReminderTime(reminder: ReminderLike): Promise<string> {
    return formatReminderTime(reminder, await reminderTimezone([reminder]))
}

export function formatLocationReminderRow(reminder: LocationReminder): string {
    const trigger = reminder.locTrigger === 'on_enter' ? 'on enter' : 'on leave'
    return `${reminder.name} (${trigger}) at ${reminder.locLat},${reminder.locLong} r=${reminder.radius}m`
}

export function parseDateTime(value: string): ReminderDue {
    const trimmed = value.trim()

    // ISO format: 2024-01-15T10:00:00
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed)) {
        return { date: trimmed }
    }

    // Space format: 2024-01-15 10:00
    const spaceMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})$/)
    if (spaceMatch) {
        return { date: `${spaceMatch[1]}T${spaceMatch[2]}:00` }
    }

    // Date only: 2024-01-15
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        return { date: trimmed }
    }

    throw new CliError('INVALID_DATETIME', `Invalid datetime format: "${value}"`, [
        'Examples: 2024-01-15 10:00, 2024-01-15T10:00:00, 2024-01-15',
    ])
}

export function parseTrigger(value: string): LocationTrigger {
    if (!LOCATION_TRIGGERS.includes(value as LocationTrigger)) {
        throw new CliError('INVALID_TRIGGER', `Invalid trigger: "${value}"`, [
            `Must be one of: ${LOCATION_TRIGGERS.join(', ')}`,
        ])
    }
    return value as LocationTrigger
}

export function parseLat(value: string): string {
    const n = Number(value)
    if (!Number.isFinite(n) || n < -90 || n > 90) {
        throw new CliError('INVALID_LAT', `Invalid latitude: "${value}"`, [
            'Latitude must be a number between -90 and 90',
        ])
    }
    // Pass through the original string — the SDK expects a string
    return value
}

export function parseLong(value: string): string {
    const n = Number(value)
    if (!Number.isFinite(n) || n < -180 || n > 180) {
        throw new CliError('INVALID_LONG', `Invalid longitude: "${value}"`, [
            'Longitude must be a number between -180 and 180',
        ])
    }
    return value
}

export function parseRadius(value: string): number {
    const n = Number(value)
    if (!Number.isFinite(n) || !Number.isInteger(n) || n <= 0) {
        throw new CliError('INVALID_RADIUS', `Invalid radius: "${value}"`, [
            'Radius must be a positive integer (meters)',
        ])
    }
    return n
}
