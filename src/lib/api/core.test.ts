import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../auth.js', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../auth.js')>()
    return {
        ...actual,
        getAuthMetadata: vi.fn(),
    }
})

import { TodoistRequestError, TodoistSyncError } from '@todoist/sdk'
import { getAuthMetadata } from '../auth.js'
import { CliError, SyncCommandError } from '../errors.js'
import { buildRescheduleDate, buildRescheduleDue, wrapApiError } from './core.js'

const mockGetAuthMetadata = vi.mocked(getAuthMetadata)

describe('buildRescheduleDate', () => {
    it('returns date as-is when input is date-only and task has no datetime', () => {
        const result = buildRescheduleDate('2026-03-20', {
            date: '2026-03-15',
            string: 'Mar 15',
            isRecurring: false,
        })
        expect(result).toBe('2026-03-20')
    })

    // API v1 sends a timed task's time in `due.date`, not in `due.datetime`.
    it('preserves existing time when input is date-only and task has a time', () => {
        const result = buildRescheduleDate('2026-03-20', {
            date: '2026-03-15T14:00:00',
            string: 'every day at 2pm',
            isRecurring: true,
        })
        expect(result).toBe('2026-03-20T14:00:00')
    })

    it('preserves existing time with timezone suffix', () => {
        const result = buildRescheduleDate('2026-03-20', {
            date: '2026-03-15T14:00:00Z',
            string: 'every day at 2pm',
            isRecurring: true,
        })
        expect(result).toBe('2026-03-20T14:00:00Z')
    })

    it('keeps the time of a one-off timed task', () => {
        const result = buildRescheduleDate('2026-12-11', {
            date: '2026-12-10T15:00:00',
            string: 'Dec 10 2026 at 3pm',
            isRecurring: false,
        })
        expect(result).toBe('2026-12-11T15:00:00')
    })

    it('keeps the local time of a fixed-timezone task that is a day ahead in UTC', () => {
        // 9pm Dec 10 in New York is 02:00 Dec 11 in UTC.
        const result = buildRescheduleDate('2026-12-12', {
            date: '2026-12-11T02:00:00Z',
            string: 'Dec 10 2026 at 9pm',
            isRecurring: false,
            timezone: 'America/New_York',
        })
        expect(result).toBe('2026-12-13T02:00:00Z')
    })

    it('keeps the local time of a fixed-timezone task moved across a daylight-saving change', () => {
        // 3pm in New York is 20:00 UTC in December and 19:00 UTC in June.
        const result = buildRescheduleDate('2026-06-10', {
            date: '2026-12-10T20:00:00Z',
            string: 'Dec 10 2026 at 3pm',
            isRecurring: false,
            timezone: 'America/New_York',
        })
        expect(result).toBe('2026-06-10T19:00:00Z')
    })

    it('keeps the local time of a task with a Todoist fixed offset', () => {
        // Midnight Dec 11 at GMT +5:30 is 18:30 Dec 10 in UTC.
        const result = buildRescheduleDate('2026-12-20', {
            date: '2026-12-10T18:30:00Z',
            string: 'Dec 11 2026 at 12am',
            isRecurring: false,
            timezone: 'GMT +5:30',
        })
        expect(result).toBe('2026-12-19T18:30:00Z')
    })

    it('keeps the UTC time when the task has a timezone Intl does not know', () => {
        const result = buildRescheduleDate('2026-12-12', {
            date: '2026-12-11T02:00:00Z',
            string: 'Dec 10 2026 at 9pm',
            isRecurring: false,
            timezone: 'Not/AZone',
        })
        expect(result).toBe('2026-12-12T02:00:00Z')
    })

    it('uses provided datetime when input includes time', () => {
        const result = buildRescheduleDate('2026-03-20T10:00:00', {
            date: '2026-03-15T14:00:00',
            string: 'every day at 2pm',
            isRecurring: true,
        })
        expect(result).toBe('2026-03-20T10:00:00')
    })

    it('uses provided datetime even when task has no existing time', () => {
        const result = buildRescheduleDate('2026-03-20T10:00:00', {
            date: '2026-03-15',
            string: 'Mar 15',
            isRecurring: false,
        })
        expect(result).toBe('2026-03-20T10:00:00')
    })
})

describe('buildRescheduleDue', () => {
    it('sends no due string for a one-off task, so the API writes one for the new date', () => {
        // A string sent with the date is kept as it is, so it would show the UTC time.
        const due = buildRescheduleDue('2026-12-12', {
            date: '2026-12-11T02:00:00Z',
            string: 'Dec 10 2026 at 9pm',
            isRecurring: false,
            timezone: 'America/New_York',
        })
        expect(due).toStrictEqual({
            date: '2026-12-13T02:00:00Z',
            isRecurring: false,
            timezone: 'America/New_York',
            lang: undefined,
        })
    })

    it("keeps a recurring task's string, which holds its recurrence", () => {
        const due = buildRescheduleDue('2026-03-20', {
            date: '2026-03-15T14:00:00',
            string: 'every day at 2pm',
            isRecurring: true,
            lang: 'en',
        })
        expect(due).toStrictEqual({
            date: '2026-03-20T14:00:00',
            string: 'every day at 2pm',
            isRecurring: true,
            timezone: undefined,
            lang: 'en',
        })
    })
})

describe('wrapApiError → MISSING_SCOPE (billing)', () => {
    function scopeError() {
        return new TodoistRequestError('HTTP 403: Forbidden', 403, {
            error: 'Insufficient Token scope',
            error_tag: 'AUTH_INSUFFICIENT_TOKEN_SCOPE',
        })
    }

    beforeEach(() => {
        vi.clearAllMocks()
        mockGetAuthMetadata.mockResolvedValue({ authMode: 'read-write', source: 'secure-store' })
    })

    it('emits the billing hint (read_write scope) for billing read methods', async () => {
        for (const method of [
            'getSubscriptionInfo',
            'getProPlanDetails',
            'getPrices',
            'getPricing',
        ]) {
            const wrapped = (await wrapApiError(scopeError(), method)) as CliError
            expect(wrapped.code).toBe('MISSING_SCOPE')
            expect(wrapped.hints?.[0]).toContain('--additional-scopes=billing')
            expect(wrapped.hints?.[0]).toContain('billing:read_write')
        }
    })

    it('names billing:read and preserves --read-only for a read-only login', async () => {
        mockGetAuthMetadata.mockResolvedValue({
            authMode: 'read-only',
            authFlags: ['read-only'],
            source: 'secure-store',
        })
        const wrapped = (await wrapApiError(scopeError(), 'getSubscriptionInfo')) as CliError
        expect(wrapped.hints?.[0]).toContain('--read-only --additional-scopes=billing')
        expect(wrapped.hints?.[0]).toContain('billing:read')
        expect(wrapped.hints?.[0]).not.toContain('billing:read_write')
    })

    it('names billing:read for migrated read-only configs with no auth_flags', async () => {
        mockGetAuthMetadata.mockResolvedValue({
            authMode: 'read-only',
            authFlags: undefined,
            source: 'config-file',
        })
        const wrapped = (await wrapApiError(scopeError(), 'getSubscriptionInfo')) as CliError
        expect(wrapped.hints?.[0]).toContain('--read-only --additional-scopes=billing')
        expect(wrapped.hints?.[0]).toContain('billing:read')
        expect(wrapped.hints?.[0]).not.toContain('billing:read_write')
    })
})

describe('wrapApiError → API_ERROR', () => {
    it('surfaces a string error from the API response body', async () => {
        const wrapped = (await wrapApiError(
            new TodoistRequestError('HTTP 400: Bad Request', 400, {
                error: 'completion date range must not exceed 3 months',
            }),
        )) as CliError

        expect(wrapped.code).toBe('API_ERROR')
        expect(wrapped.message).toBe('completion date range must not exceed 3 months')
    })

    it('surfaces a plain-string API response body', async () => {
        const wrapped = (await wrapApiError(
            new TodoistRequestError(
                'HTTP 400: Bad Request',
                400,
                'completion date range must not exceed 3 months',
            ),
        )) as CliError

        expect(wrapped.code).toBe('API_ERROR')
        expect(wrapped.message).toBe('completion date range must not exceed 3 months')
    })

    it('falls back to the SDK error when the response has no string error', async () => {
        const wrapped = (await wrapApiError(
            new TodoistRequestError('HTTP 500: Internal Server Error', 500, {
                error: { message: 'unexpected shape' },
            }),
        )) as CliError

        expect(wrapped.code).toBe('API_ERROR')
        expect(wrapped.message).toBe('HTTP 500: Internal Server Error')
    })

    it('appends per-field validation errors to the generic message', async () => {
        const wrapped = (await wrapApiError(
            new TodoistRequestError('HTTP 400: Bad Request', 400, {
                error: 'Invalid argument value',
                error_extra: {
                    error_fields: [
                        {
                            field: 'icon_md',
                            error: 'Invalid image dimension (accept only 300px * 300px)',
                        },
                        { field: 'name', error: 'Too long' },
                        { error: 'No field name' },
                        { field: 'ignored', error: { nested: true } },
                    ],
                },
            }),
        )) as CliError

        expect(wrapped.code).toBe('API_ERROR')
        expect(wrapped.message).toBe(
            'Invalid argument value — icon_md: Invalid image dimension (accept only 300px * 300px); name: Too long; No field name',
        )
    })
})

describe('wrapApiError → PROJECT_LIMIT_REACHED', () => {
    it('maps the API project limit rejection to a limit error, not an auth error', async () => {
        const wrapped = (await wrapApiError(
            new TodoistRequestError('HTTP 403: Forbidden', 403, {
                error: 'Maximum number of projects exceeded',
                error_tag: 'MAX_PROJECTS_LIMIT_REACHED',
            }),
            'addProject',
        )) as CliError

        expect(wrapped.code).toBe('PROJECT_LIMIT_REACHED')
        expect(wrapped.hints?.[0]).toContain('Archive or delete a personal project')
    })
})

describe('wrapApiError → PREMIUM_REQUIRED', () => {
    it('maps a REST refusal tagged PREMIUM_ONLY to a plan error', async () => {
        const wrapped = (await wrapApiError(
            new TodoistRequestError('HTTP 403: Forbidden', 403, {
                error: 'Premium only feature',
                error_tag: 'PREMIUM_ONLY',
                error_extra: { explanation: 'Reminders are a premium only feature' },
            }),
        )) as CliError

        expect(wrapped.code).toBe('PREMIUM_REQUIRED')
        expect(wrapped.message).toBe('Premium only feature — Reminders are a premium only feature')
    })
})

describe('wrapApiError → Sync API failures', () => {
    it('keeps each command outcome and the created IDs alongside the usual error', async () => {
        const failure = {
            error: 'Invalid argument value',
            errorCode: 20,
            errorExtra: {},
            errorTag: 'INVALID_ARGUMENT_VALUE',
            httpCode: 400,
        }
        const syncError = new TodoistSyncError(failure, {
            syncStatus: { 'uuid-1': 'ok', 'uuid-2': failure },
            tempIdMapping: { 'temp-1': 'task-1' },
        })

        const wrapped = await wrapApiError(syncError, 'sync')

        expect(wrapped).toBeInstanceOf(SyncCommandError)
        const commandError = wrapped as SyncCommandError
        expect(commandError.code).toBe('API_ERROR')
        expect(commandError.message).toBe('Invalid argument value')
        expect(commandError.syncStatus).toEqual({ 'uuid-1': 'ok', 'uuid-2': failure })
        expect(commandError.tempIdMapping).toEqual({ 'temp-1': 'task-1' })
    })

    it('names a feature the plan lacks, not a token problem', async () => {
        const failure = {
            error: 'Premium only feature',
            errorCode: 32,
            errorExtra: { explanation: 'Calendar layout is a premium only feature' },
            errorTag: 'PREMIUM_ONLY',
            httpCode: 403,
        }
        const syncError = new TodoistSyncError(failure, {
            syncStatus: { 'uuid-1': 'ok', 'uuid-2': failure },
            tempIdMapping: {},
        })

        const wrapped = await wrapApiError(syncError, 'sync')

        expect(wrapped).toBeInstanceOf(SyncCommandError)
        expect(wrapped).toMatchObject({
            code: 'PREMIUM_REQUIRED',
            message: 'Premium only feature — Calendar layout is a premium only feature',
            hints: [expect.stringContaining('paid Todoist plan')],
        })
    })

    it("keeps the API's reason for a rejected value", async () => {
        const failure = {
            error: 'Invalid argument value',
            errorCode: 20,
            errorExtra: {
                argument: 'args',
                expected: "view_mode: Input should be 'LIST', 'BOARD', 'CALENDAR' or 'TABLE'",
            },
            errorTag: 'INVALID_ARGUMENT_VALUE',
            httpCode: 400,
        }
        const syncError = new TodoistSyncError(failure, {
            syncStatus: { 'uuid-1': failure },
            tempIdMapping: {},
        })

        const wrapped = await wrapApiError(syncError, 'sync')

        expect(wrapped).toMatchObject({
            code: 'API_ERROR',
            message:
                "Invalid argument value — view_mode: Input should be 'LIST', 'BOARD', 'CALENDAR' or 'TABLE'",
        })
    })

    it('leaves other request errors as a plain CliError', async () => {
        const wrapped = await wrapApiError(
            new TodoistRequestError('HTTP 400: Bad Request', 400, { error: 'Bad input' }),
        )

        expect(wrapped).toBeInstanceOf(CliError)
        expect(wrapped).not.toBeInstanceOf(SyncCommandError)
    })
})

describe('wrapApiError → INVALID_FILTER_QUERY', () => {
    it('explains how to fix a filter query Todoist cannot parse', async () => {
        const wrapped = (await wrapApiError(
            new TodoistRequestError('HTTP 400: Bad Request', 400, {
                error: 'Invalid search query',
                error_code: 55,
                error_tag: 'INVALID_SEARCH_QUERY',
            }),
        )) as CliError

        expect(wrapped.code).toBe('INVALID_FILTER_QUERY')
        expect(wrapped.message).toBe('Invalid search query')
        expect(wrapped.hints).toEqual([
            'Join conditions with & (and), | (or) and ! (not), never the words AND, OR or NOT, and close every parenthesis',
            'Name a project with # and a label with @, as in "#Inbox" or "@urgent"',
            'Filters find active tasks only: use td completed list for finished ones',
        ])
    })
})

describe('wrapApiError → project insights refusals', () => {
    const PRO_OR_BUSINESS =
        'Project insights need Pro (not Pro Legacy) for a personal project, or Business for a workspace project'

    it.each([
        {
            method: 'getProjectHealth',
            status: 400,
            body: {
                error: 'Project Health is only available for workspace projects',
                error_tag: 'BAD_REQUEST',
            },
            code: 'INSIGHTS_UNAVAILABLE',
            message:
                'Project health only covers workspace projects, and this is a personal project.',
            hints: ['Project health needs a workspace project on a Business plan'],
        },
        {
            method: 'getProjectActivityStats',
            status: 403,
            body: {
                error: 'Project insights are not available on your current plan',
                error_tag: 'FORBIDDEN',
            },
            code: 'PREMIUM_REQUIRED',
            message: 'Project insights are not available on your current plan',
            hints: [PRO_OR_BUSINESS],
        },
        {
            method: 'analyzeProjectHealth',
            status: 403,
            body: {
                error: 'Project insights are not available on your current plan',
                error_tag: 'FORBIDDEN',
            },
            code: 'PREMIUM_REQUIRED',
            message: 'Project insights are not available on your current plan',
            hints: ['Project health needs a workspace project on a Business plan'],
        },
        {
            method: 'getWorkspaceInsights',
            status: 403,
            body: {
                error: 'Project insights are not available on your current plan',
                error_tag: 'FORBIDDEN',
            },
            code: 'PREMIUM_REQUIRED',
            message: 'Project insights are not available on your current plan',
            hints: ['Workspace insights need a Business plan'],
        },
        {
            method: 'getProjectProgress',
            status: 403,
            body: {
                error: 'Project insights not enabled',
                error_tag: 'PROJECT_INSIGHTS_NOT_ENABLED',
            },
            code: 'INSIGHTS_UNAVAILABLE',
            message: 'Project insights are turned off for this project.',
            hints: ["Turn them on in the project's settings in Todoist, then try again"],
        },
        {
            method: 'getProjectHealth',
            status: 403,
            body: { error: 'Feature disabled', error_tag: 'FORBIDDEN' },
            code: 'AUTH_ERROR',
            message: 'HTTP 403: Forbidden',
            hints: ['Check your API token: td auth status'],
        },
    ])('maps $method HTTP $status $body.error to $code', async (row) => {
        const wrapped = (await wrapApiError(
            new TodoistRequestError(`HTTP ${row.status}: Forbidden`, row.status, row.body),
            row.method,
        )) as CliError

        expect(wrapped.code).toBe(row.code)
        expect(wrapped.message).toBe(row.message)
        expect(wrapped.hints).toEqual(row.hints)
    })
})

describe('wrapApiError → RATE_LIMITED', () => {
    beforeEach(() => {
        vi.useFakeTimers()
        vi.setSystemTime(new Date('2026-12-18T15:25:00Z'))
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it.each([
        [
            { error_extra: { retry_after: 1280 } },
            'Todoist is rate limiting this account for about 22 minutes, until 15:47 UTC',
        ],
        [
            { error_extra: { retry_after: 30 } },
            'Todoist is rate limiting this account for 30 seconds, until 15:26 UTC',
        ],
        [
            { retry_after: 1280 },
            'Todoist is rate limiting this account for about 22 minutes, until 15:47 UTC',
        ],
        [
            { error_extra: { retry_after: 32_400 } },
            'Todoist is rate limiting this account for about 540 minutes, until 00:25 UTC on 2026-12-19',
        ],
        [{ error_extra: {} }, 'Todoist is rate limiting this account for a few minutes'],
        [
            { error_extra: { retry_after: '' } },
            'Todoist is rate limiting this account for a few minutes',
        ],
        [
            { error_extra: { retry_after: 200_000 } },
            'Todoist is rate limiting this account for a few minutes',
        ],
    ])('says how long the limit lasts for %j', async (body, wait) => {
        const wrapped = (await wrapApiError(
            new TodoistRequestError('HTTP 429: Too Many Requests', 429, {
                error: 'Too many requests',
                ...body,
            }),
        )) as CliError

        expect(wrapped.code).toBe('RATE_LIMITED')
        expect(wrapped.hints).toEqual([
            `${wait}. Don't retry before then: most td commands share this limit`,
        ])
    })
})
