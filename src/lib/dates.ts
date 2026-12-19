import { toIntlTimeZone } from '@todoist/sdk'
import { addDays as addCalendarDays } from 'date-fns/addDays'
import { format } from 'date-fns/format'
import { parseISO } from 'date-fns/parseISO'
import { CliError } from './errors.js'

const FORMAT_OPTIONS = {
    day: { year: 'numeric', month: '2-digit', day: '2-digit' },
    wallClock: {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
    },
    dateTime: {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>

// Formatters by kind and time zone, built once each: commands format a day for every task they
// list. `null` marks a name `Intl` rejected. The machine's own zone is not cached, since its
// formatter would go stale if the process's `TZ` changed.
const formatters = new Map<string, Intl.DateTimeFormat | null>()

function formatterIn(
    timeZone: string | undefined,
    kind: keyof typeof FORMAT_OPTIONS,
): Intl.DateTimeFormat {
    const options = FORMAT_OPTIONS[kind]
    if (timeZone) {
        const key = `${kind} ${timeZone}`
        let formatter = formatters.get(key)
        if (formatter === undefined) {
            try {
                formatter = new Intl.DateTimeFormat('en-US', {
                    ...options,
                    timeZone: toIntlTimeZone(timeZone),
                })
            } catch (error) {
                // A name `Intl` does not know falls back to the machine's time zone.
                if (!(error instanceof RangeError)) throw error
                formatter = null
            }
            formatters.set(key, formatter)
        }
        if (formatter) return formatter
    }
    return new Intl.DateTimeFormat('en-US', options)
}

/**
 * The calendar day an instant falls on in `timeZone`, as `YYYY-MM-DD`. Takes an IANA name or a
 * Todoist fixed offset such as `GMT -6:00`. Without a time zone, or with one `Intl` does not
 * know, the machine's is used.
 */
export function formatDateInTimezone(date: Date, timeZone?: string): string {
    const parts = formatterIn(timeZone, 'day').formatToParts(date)
    const part = (type: Intl.DateTimeFormatPartTypes) =>
        parts.find((p) => p.type === type)?.value ?? ''
    return `${part('year')}-${part('month')}-${part('day')}`
}

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

/**
 * A date padded into a timestamp at the first or last minute of its day, as scripts and agents
 * often write one: `2026-12-01T00:00:00Z`, `2026-12-18T23:59:59.999+01:00`, `20261218T2359`.
 * Any other time may be a local day converted to UTC, whose date is the wrong day, so it is
 * not read as a date.
 */
const PADDED_DATE_PATTERN =
    /^(\d{4})-?(\d{2})-?(\d{2})T(?:00:?00(?::?00(?:\.0+)?)?|(23:?59)(?::?59(?:\.\d+)?)?)(Z|[+-]\d{2}(?::?\d{2})?)?$/i

/** Whether a UTC offset (`Z`, `+01`, `+0530`, `-08:00`) is one a clock can have: up to 14 hours. */
function isValidOffset(offset: string | undefined): boolean {
    const match = offset && /^[+-](\d{2}):?(\d{2})?$/.exec(offset)
    if (!match) return true
    const [, hours, minutes = '00'] = match
    return Number(hours) <= 14 && Number(minutes) <= 59
}

export type DateFlag = {
    /** The day, as `YYYY-MM-DD`. */
    date: string
    /** Whether it was written as a timestamp at the end of that day, such as `T23:59:59Z`. */
    endOfDay: boolean
}

/**
 * Reads a `--since` / `--until` flag value as a real calendar date, written as `YYYY-MM-DD` or
 * padded into a timestamp at the start or end of the day. Throws `INVALID_DATE` otherwise.
 */
export function parseDateOption(value: string, option: '--since' | '--until'): DateFlag {
    const match = DATE_PATTERN.exec(value) ?? PADDED_DATE_PATTERN.exec(value)
    if (!match) {
        throw new CliError('INVALID_DATE', `Invalid ${option} date: "${value}"`, [
            `Use YYYY-MM-DD format, for example: ${option} 2026-08-07`,
        ])
    }

    const [, yearString, monthString, dayString, endOfDay, offset] = match
    const year = Number(yearString)
    const month = Number(monthString)
    const day = Number(dayString)
    const parsed = new Date(Date.UTC(year, month - 1, day))

    if (
        !isValidOffset(offset) ||
        parsed.getUTCFullYear() !== year ||
        parsed.getUTCMonth() !== month - 1 ||
        parsed.getUTCDate() !== day
    ) {
        throw new CliError('INVALID_DATE', `Invalid ${option} date: "${value}"`, [
            `Use a valid calendar date in YYYY-MM-DD format`,
        ])
    }

    return { date: `${yearString}-${monthString}-${dayString}`, endOfDay: Boolean(endOfDay) }
}

const DATE_TIME_PATTERN =
    /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(\.\d+)?)?(Z|[+-]\d{2}(?::?\d{2})?)?$/i

export type DateTimeFlag = DateFlag & {
    /**
     * For a moment within the day rather than the whole day, the rest of it after the date, from
     * `T`, with any offset written `+HH:MM`. Without an offset it is the account's clock time.
     */
    time?: string
}

/**
 * Reads a flag that takes a day, as `parseDateOption` does, or an ISO 8601 date-time that is
 * not at the start or end of its day, which is kept as a moment. Throws `INVALID_DATE` otherwise.
 */
export function parseDateTimeOption(value: string, option: '--since' | '--until'): DateTimeFlag {
    const match = DATE_TIME_PATTERN.exec(value)
    if (!match || PADDED_DATE_PATTERN.test(value)) {
        if (DATE_PATTERN.test(value) || PADDED_DATE_PATTERN.test(value)) {
            return parseDateOption(value, option)
        }
        throw new CliError('INVALID_DATE', `Invalid ${option} date: "${value}"`, [
            `Use YYYY-MM-DD or an ISO 8601 date-time, for example: ${option} 2026-08-07 or ${option} 2026-08-07T09:30:00Z`,
        ])
    }

    const [, dateString, hours, minutes, seconds = '00', fraction = '', offset = ''] = match
    const { date } = parseDateOption(dateString, option)
    if (
        Number(hours) > 23 ||
        Number(minutes) > 59 ||
        Number(seconds) > 59 ||
        !isValidOffset(offset)
    ) {
        throw new CliError('INVALID_DATE', `Invalid ${option} date: "${value}"`, [
            'Use a valid time of day, from 00:00:00 to 23:59:59',
        ])
    }
    const zone =
        offset.toUpperCase() === 'Z'
            ? 'Z'
            : offset.replace(
                  /^([+-]\d{2}):?(\d{2})?$/,
                  (_, h: string, m?: string) => `${h}:${m ?? '00'}`,
              )
    return { date, endOfDay: false, time: `T${hours}:${minutes}:${seconds}${fraction}${zone}` }
}

// A time with `Z` or an offset is a fixed instant; without one it is a floating wall-clock time.
const FIXED_INSTANT = /T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/i

/** Whether a `due.date` is a fixed instant (`Z` or an offset) rather than a floating time or a day. */
export function isFixedInstant(dueDate: string): boolean {
    return FIXED_INSTANT.test(dueDate)
}

/**
 * The `YYYY-MM-DD` day a task's `due.date` falls on for the account, given the account's
 * `timeZone`. A date, or a floating time such as `2026-01-29T18:00:00`, is already on the
 * account's clock, so its own date is the day. A fixed time such as `2026-01-29T02:00:00Z` is an
 * instant, placed on the day it falls on in `timeZone`.
 */
export function dueDateDay(dueDate: string, timeZone?: string): string {
    if (FIXED_INSTANT.test(dueDate)) return formatDateInTimezone(new Date(dueDate), timeZone)
    return dueDate.slice(0, 10)
}

/**
 * The date and time a `due.date` with a time shows on a clock, as `YYYY-MM-DD HH:mm`. A floating
 * time such as `2026-01-29T18:00:00` is already a wall-clock time, so it is kept as it is. A fixed
 * time such as `2026-01-29T02:00:00Z` is an instant, read on the clock of `timeZone` (an IANA
 * name or a Todoist fixed offset). Without a time zone, or with one `Intl` does not know, the
 * machine's is used.
 */
export function dueDateWallClock(dueDate: string, timeZone?: string): string {
    if (!FIXED_INSTANT.test(dueDate)) return dueDate.replace('T', ' ').slice(0, 16)
    return formatWallClockInTimezone(new Date(dueDate), timeZone)
}

/**
 * The date and time an instant shows on the clock of `timeZone` (an IANA name or a Todoist fixed
 * offset), as `YYYY-MM-DD HH:mm`. Without a time zone, or with one `Intl` does not know, the
 * machine's is used.
 */
export function formatWallClockInTimezone(date: Date, timeZone?: string): string {
    const parts = formatterIn(timeZone, 'wallClock').formatToParts(date)
    const part = (type: Intl.DateTimeFormatPartTypes) =>
        parts.find((p) => p.type === type)?.value ?? ''
    return `${part('year')}-${part('month')}-${part('day')} ${part('hour')}:${part('minute')}`
}

const HOUR_MS = 60 * 60 * 1000

/** How far `timeZone`'s clock is ahead of UTC at `instant`, in milliseconds. */
function offsetAt(instant: number, timeZone: string | undefined): number {
    const parts = formatterIn(timeZone, 'wallClock').formatToParts(new Date(instant))
    const part = (type: Intl.DateTimeFormatPartTypes) =>
        Number(parts.find((p) => p.type === type)?.value)
    const wallClockAsUtc = Date.UTC(
        part('year'),
        part('month') - 1,
        part('day'),
        part('hour'),
        part('minute'),
        part('second'),
    )
    return wallClockAsUtc - (instant - (((instant % 1000) + 1000) % 1000))
}

/**
 * The instant `day` (`YYYY-MM-DD`) begins in `timeZone` (an IANA name or a Todoist fixed
 * offset): its midnight, or the first moment that exists on a day whose midnight a clock change
 * skips. Without a time zone, or with one `Intl` does not know, the machine's is used.
 */
export function startOfDayInTimezone(day: string, timeZone?: string): Date {
    const previousDay = addDays(day, -1)
    const [year, month, date] = day.split('-').map(Number)
    const midnightAsUtc = Date.UTC(year, month - 1, date)
    // A clock change near midnight gives the day's start one of the offsets in force a day either
    // side of it. Of the instants those offsets give, the start is the one on `day` whose moment
    // before is still on the day before.
    const starts = [-24, 0, 24]
        .map((hours) => midnightAsUtc - offsetAt(midnightAsUtc + hours * HOUR_MS, timeZone))
        .filter(
            (instant) =>
                formatDateInTimezone(new Date(instant), timeZone) === day &&
                formatDateInTimezone(new Date(instant - 1), timeZone) === previousDay,
        )
    return new Date(
        starts.length > 0 ? Math.min(...starts) : midnightAsUtc - offsetAt(midnightAsUtc, timeZone),
    )
}

/**
 * Moves a fixed instant such as `2026-12-11T02:00:00Z` to `day` (`YYYY-MM-DD`) at the same
 * wall-clock time in `timeZone` (an IANA name or a Todoist fixed offset), as a UTC time ending in
 * `Z`. For example, `2026-12-11T02:00:00Z` (9pm Dec 10 in America/New_York) moved to `2026-12-12`
 * is `2026-12-13T02:00:00Z`. Undefined when `timeZone` is one `Intl` does not know.
 */
export function moveInstantToDay(
    instant: string,
    day: string,
    timeZone: string,
): string | undefined {
    try {
        new Intl.DateTimeFormat('en-US', { timeZone: toIntlTimeZone(timeZone) })
    } catch (error) {
        if (!(error instanceof RangeError)) throw error
        return undefined
    }
    const existing = Date.parse(instant)
    if (Number.isNaN(existing)) return undefined

    const wallClock = new Date(existing + offsetAt(existing, timeZone)).toISOString().slice(11, 19)
    const targetAsUtc = Date.parse(`${day}T${wallClock}Z`)
    if (Number.isNaN(targetAsUtc)) return undefined
    // A clock change near the target gives it one of the offsets in force a day either side of it.
    // An offset whose instant shows that offset again is one at which the wall-clock time happens.
    const before = offsetAt(targetAsUtc - 24 * HOUR_MS, timeZone)
    const after = offsetAt(targetAsUtc + 24 * HOUR_MS, timeZone)
    const moments = [before, after]
        .map((offset) => targetAsUtc - offset)
        .filter((moment) => targetAsUtc - offsetAt(moment, timeZone) === moment)
    // A time that happens twice takes its first moment. A time the clocks skip takes the offset
    // before the jump, which puts it after the jump by the jump's length, as `Temporal`'s default
    // does: 00:30 on a day whose midnight is skipped becomes 01:30 that day.
    const moved = moments.length > 0 ? Math.min(...moments) : targetAsUtc - before
    return `${new Date(moved).toISOString().slice(0, 19)}Z`
}

/** The `YYYY-MM-DD` day `days` calendar days after `day`, or before it when `days` is negative. */
export function addDays(day: string, days: number): string {
    return format(addCalendarDays(parseISO(day), days), 'yyyy-MM-dd')
}

/**
 * The heading for a `YYYY-MM-DD` day in a list of tasks: `Overdue`, `Today`, `Tomorrow`, or the
 * date such as `Feb 3`. `today` is the account's today.
 */
export function formatDateHeader(day: string, today: string): string {
    if (day < today) return 'Overdue'
    if (day === today) return 'Today'
    if (day === addDays(today, 1)) return 'Tomorrow'
    const [year, month, date] = day.split('-').map(Number)
    return new Date(year, month - 1, date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    })
}

const MINUTE_MS = 60_000

// The real range of UTC offsets, -12:00 to +14:00; anything wider is a typo such as +20:00 for +02:00.
const MIN_OFFSET_MINUTES = -12 * 60
const MAX_OFFSET_MINUTES = 14 * 60

const ISO_LOCAL =
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?)?(Z|[+-]\d{2}:?\d{2})?$/i

/**
 * Parses `YYYY-MM-DD` or `YYYY-MM-DD[T ]HH:MM[:SS[.fraction]]` with an optional `Z` or `+HH:MM`
 * offset, which includes everything `Date.toISOString()` produces.
 * Without an offset the value is local time, date-only included (unlike `new Date('2026-10-20')`,
 * which is UTC). Returns `null` for anything else, including calendar dates that `Date` would
 * silently roll over such as `2026-02-30`.
 */
export function parseLocalDate(value: string): Date | null {
    const match = ISO_LOCAL.exec(value.trim())
    if (!match) return null
    const [, year, month, day, hour, minute, second, fraction, zone] = match
    if (hour === undefined && zone !== undefined) return null

    const [y, mo, d, h, mi, s] = [year, month, day, hour ?? '0', minute ?? '0', second ?? '0'].map(
        Number,
    )
    const ms = Number((fraction ?? '').padEnd(3, '0').slice(0, 3))
    if (mo < 1 || mo > 12 || d < 1 || h > 23 || mi > 59 || s > 59) return null

    if (zone === undefined) {
        const local = new Date(y, mo - 1, d, h, mi, s, ms)
        // `new Date(y, ...)` maps the years 0 to 99 to 1900 to 1999, and rolls an impossible day over.
        if (local.getFullYear() !== y || local.getMonth() !== mo - 1 || local.getDate() !== d) {
            return null
        }
        // A time typed inside a daylight-saving gap does not exist and `Date` shifts it to the next
        // hour. A date with no time is exempt: where midnight is skipped it is the first instant
        // of that day, which is what "until that day" means.
        const typedTimeExists =
            hour === undefined ||
            (local.getHours() === h && local.getMinutes() === mi && local.getSeconds() === s)
        return typedTimeExists ? local : null
    }

    const utc = new Date(Date.UTC(y, mo - 1, d, h, mi, s, ms))
    if (utc.getUTCFullYear() !== y || utc.getUTCMonth() !== mo - 1 || utc.getUTCDate() !== d) {
        return null
    }
    if (zone.toUpperCase() === 'Z') return utc
    const digits = zone.slice(1).replace(':', '')
    const offsetMinutes =
        (zone.startsWith('-') ? -1 : 1) *
        (Number(digits.slice(0, 2)) * 60 + Number(digits.slice(2)))
    if (
        Number(digits.slice(2)) > 59 ||
        offsetMinutes < MIN_OFFSET_MINUTES ||
        offsetMinutes > MAX_OFFSET_MINUTES
    ) {
        return null
    }
    return new Date(utc.getTime() - offsetMinutes * MINUTE_MS)
}

/**
 * A date and time for people to read, such as `Jan 8, 2026, 8:00 PM`, in `timeZone` (an IANA
 * name or a Todoist fixed offset). Without a time zone, or with one `Intl` does not know, the
 * machine's is used.
 */
export function formatDateTime(date: Date, timeZone?: string): string {
    return formatterIn(timeZone, 'dateTime').format(date)
}
