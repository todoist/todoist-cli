import { captureConsole, createTestProgram } from '@todoist/cli-core/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../lib/api/core.js', () => ({
    getApi: vi.fn(),
    // The same zone as the machine's, which the test run pins to UTC.
    getAccountTimezone: vi.fn(async () => 'UTC'),
}))

import { getAccountTimezone } from '../../lib/api/core.js'

import { setupApiMock } from '../../test-support/api-mock.js'
import { fixtures } from '../../test-support/fixtures.js'
import { type MockApi, mockUnjoinedProject } from '../../test-support/mock-api.js'
import { registerCompletedCommand } from './index.js'

function createProgram() {
    return createTestProgram(registerCompletedCommand)
}

function getToday(): string {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function getTomorrow(): string {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

describe('completed command', () => {
    let mockApi: MockApi
    let consoleSpy: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
        vi.clearAllMocks()
        mockApi = setupApiMock()
        consoleSpy = captureConsole()
    })

    it('shows completed tasks', async () => {
        const program = createProgram()

        mockApi.getCompletedTasksByCompletionDate.mockResolvedValue({
            items: [
                {
                    id: 'task-1',
                    content: 'Completed task',
                    projectId: 'proj-1',
                    priority: 1,
                },
            ],
            nextCursor: null,
        })
        mockApi.getProjects.mockResolvedValue({
            results: [{ id: 'proj-1', name: 'Work' }],
            nextCursor: null,
        })

        await program.parseAsync(['node', 'td', 'completed'])

        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Completed'))
        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Completed task'))
    })

    it('uses today as default since date', async () => {
        const program = createProgram()

        await program.parseAsync(['node', 'td', 'completed'])

        expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalledWith(
            expect.objectContaining({
                since: getToday(),
                until: getTomorrow(),
            }),
        )
    })

    describe("the account's day", () => {
        afterEach(() => {
            vi.useRealTimers()
        })

        it("defaults to the account's today when the machine is already on the next day", async () => {
            // 03:00 UTC on 25 November is still 9 PM on the 24th for an account in Chicago.
            vi.useFakeTimers({ toFake: ['Date'] })
            vi.setSystemTime(new Date('2026-11-25T03:00:00Z'))
            vi.mocked(getAccountTimezone).mockResolvedValueOnce('America/Chicago')

            await createProgram().parseAsync(['node', 'td', 'completed'])

            expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalledWith(
                expect.objectContaining({ since: '2026-11-24', until: '2026-11-25' }),
            )
        })

        it('does not look up the time zone when --since and --until are both given', async () => {
            await createProgram().parseAsync([
                'node',
                'td',
                'completed',
                '--since',
                '2026-08-01',
                '--until',
                '2026-08-07',
            ])

            expect(getAccountTimezone).not.toHaveBeenCalled()
        })
    })

    it('accepts custom date range', async () => {
        const program = createProgram()

        await program.parseAsync([
            'node',
            'td',
            'completed',
            '--since',
            '2024-01-01',
            '--until',
            '2024-01-08',
        ])

        expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalledWith(
            expect.objectContaining({
                since: '2024-01-01',
                until: '2024-01-08',
            }),
        )
    })

    it.each([
        ['2024-01-01T00:00:00Z', '2024-01-08T00:00:00Z', '2024-01-08'],
        ['2024-01-01T00:00:00Z', '2024-01-07T23:59:59Z', '2024-01-08'],
    ])('reads --since %s --until %s as days', async (sinceFlag, untilFlag, until) => {
        await createProgram().parseAsync([
            'node',
            'td',
            'completed',
            '--since',
            sinceFlag,
            '--until',
            untilFlag,
        ])

        expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalledWith(
            expect.objectContaining({ since: '2024-01-01', until }),
        )
    })

    it.each([
        ['2026-01-01', '2026-08-06', '2026-05-06', '2026-08-06'],
        [
            '2026-01-01T08:00:00Z',
            '2026-08-06T09:30:00+01:00',
            '2026-05-06T09:30:00+01:00',
            '2026-08-06T09:30:00+01:00',
        ],
    ])(
        'searches the most recent part of --since %s --until %s and says how to fetch the rest',
        async (sinceFlag, untilFlag, since, until) => {
            const stderr = captureConsole('error')

            await createProgram().parseAsync([
                'node',
                'td',
                'completed',
                '--since',
                sinceFlag,
                '--until',
                untilFlag,
                '--json',
            ])

            expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalledWith(
                expect.objectContaining({ since, until }),
            )
            expect(stderr).toHaveBeenCalledWith(
                `Completed tasks can be searched at most 3 months at a time, so this covers ${since} to ${until}. For the earlier part, run again with --since ${sinceFlag} --until ${since}`,
            )
        },
    )

    it("orders a time with an offset against one on the account's clock", async () => {
        vi.mocked(getAccountTimezone).mockResolvedValueOnce('Asia/Tokyo')

        // 09:30 in Tokyo is 00:30 UTC, eight hours before the end.
        await createProgram().parseAsync([
            'node',
            'td',
            'completed',
            '--since',
            '2026-12-10T09:30',
            '--until',
            '2026-12-10T08:30:00Z',
        ])

        expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalledWith(
            expect.objectContaining({
                since: '2026-12-10T09:30:00',
                until: '2026-12-10T08:30:00Z',
            }),
        )
    })

    it('sends a date-time as the moment it names', async () => {
        await createProgram().parseAsync([
            'node',
            'td',
            'completed',
            '--since',
            '2026-12-10t09:30',
            '--until',
            '2026-12-10T17:00:00.5+0100',
        ])

        expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalledWith(
            expect.objectContaining({
                since: '2026-12-10T09:30:00',
                until: '2026-12-10T17:00:00.5+01:00',
            }),
        )
    })

    it('accepts a date range at the 93-day API boundary', async () => {
        const program = createProgram()

        await program.parseAsync([
            'node',
            'td',
            'completed',
            '--since',
            '2026-01-01',
            '--until',
            '2026-04-04',
        ])

        expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalledWith(
            expect.objectContaining({
                since: '2026-01-01',
                until: '2026-04-04',
            }),
        )
    })

    it('rejects invalid calendar dates', async () => {
        const program = createProgram()

        await expect(
            program.parseAsync([
                'node',
                'td',
                'completed',
                '--since',
                '2026-02-30',
                '--until',
                '2026-03-01',
            ]),
        ).rejects.toMatchObject({
            code: 'INVALID_DATE',
            message: 'Invalid --since date: "2026-02-30"',
        })
        expect(mockApi.getCompletedTasksByCompletionDate).not.toHaveBeenCalled()
    })

    it('rejects dates not written as YYYY-MM-DD', async () => {
        const program = createProgram()

        await expect(
            program.parseAsync([
                'node',
                'td',
                'completed',
                '--since',
                '2026-08-01',
                '--until',
                '2026/08/07',
            ]),
        ).rejects.toMatchObject({
            code: 'INVALID_DATE',
            message: 'Invalid --until date: "2026/08/07"',
        })
        expect(mockApi.getCompletedTasksByCompletionDate).not.toHaveBeenCalled()
    })

    it.each([
        ['2026-08-07', '2026-08-06'],
        ['2026-08-07T09:00', '2026-08-07T09:00'],
        ['2026-08-07T09:00', '2026-08-07'],
    ])('rejects --since %s --until %s, which is not later', async (since, until) => {
        await expect(
            createProgram().parseAsync([
                'node',
                'td',
                'completed',
                '--since',
                since,
                '--until',
                until,
            ]),
        ).rejects.toMatchObject({
            code: 'INVALID_DATE_RANGE',
            message: '--until must be later than --since',
        })
        expect(mockApi.getCompletedTasksByCompletionDate).not.toHaveBeenCalled()
    })

    it('quotes the flags as given when the range is backwards', async () => {
        await expect(
            createProgram().parseAsync([
                'node',
                'td',
                'completed',
                '--since',
                '2026-08-08',
                '--until',
                '2026-08-07T23:59:59Z',
            ]),
        ).rejects.toMatchObject({
            hints: ['Received --since 2026-08-08 --until 2026-08-07T23:59:59Z'],
        })
    })

    it.each([
        ['2026-08-07', '2026-08-07', '2026-08-08'],
        ['2026-08-07', '2026-08-07T09:00', '2026-08-07T09:00:00'],
    ])('reads --since %s --until %s as ending at %s', async (since, untilFlag, until) => {
        await createProgram().parseAsync([
            'node',
            'td',
            'completed',
            '--since',
            since,
            '--until',
            untilFlag,
        ])

        expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalledWith(
            expect.objectContaining({ since, until }),
        )
    })

    it('shows "No completed tasks" when empty', async () => {
        const program = createProgram()

        mockApi.getCompletedTasksByCompletionDate.mockResolvedValue({
            items: [],
            nextCursor: null,
        })

        await program.parseAsync(['node', 'td', 'completed'])

        expect(consoleSpy).toHaveBeenCalledWith('No completed tasks in this period.')
    })

    it('filters by project', async () => {
        const program = createProgram()

        mockApi.getProjects = vi.fn().mockResolvedValue({
            results: [{ id: 'proj-1', name: 'Work' }],
            nextCursor: null,
        })
        mockApi.getCompletedTasksByCompletionDate.mockResolvedValue({
            items: [],
            nextCursor: null,
        })

        await program.parseAsync(['node', 'td', 'completed', '--project', 'Work'])

        expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalledWith(
            expect.objectContaining({
                projectId: 'proj-1',
            }),
        )
    })

    it('filters by a workspace project the user has not joined', async () => {
        mockUnjoinedProject(mockApi, fixtures.projects.unjoined)
        mockApi.getCompletedTasksByCompletionDate.mockResolvedValue({
            items: [],
            nextCursor: null,
        })

        await createProgram().parseAsync(['node', 'td', 'completed', '--project', 'id:unjoined1'])

        expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalledWith(
            expect.objectContaining({ projectId: 'unjoined1' }),
        )
    })

    it('names the project and assignee of an unjoined workspace project', async () => {
        mockUnjoinedProject(mockApi, fixtures.projects.unjoined)
        mockApi.getCompletedTasksByCompletionDate.mockResolvedValue({
            items: [
                {
                    id: 'task-1',
                    content: 'Shipped',
                    projectId: 'unjoined1',
                    priority: 1,
                    responsibleUid: 'user-456',
                },
            ],
            nextCursor: null,
        })
        mockApi.getWorkspaceUsers.mockResolvedValue({
            workspaceUsers: [
                { userId: 'user-456', fullName: 'Bob Jones', userEmail: 'bob@example.com' },
            ],
            hasMore: false,
        })

        await createProgram().parseAsync(['node', 'td', 'completed', '--project', 'id:unjoined1'])

        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Other Team Backlog'))
        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('+Bob J.'))
    })

    it('outputs JSON with --json flag', async () => {
        const program = createProgram()

        mockApi.getCompletedTasksByCompletionDate.mockResolvedValue({
            items: [{ id: 'task-1', content: 'Done task', projectId: 'proj-1' }],
            nextCursor: null,
        })

        await program.parseAsync(['node', 'td', 'completed', '--json'])

        const output = consoleSpy.mock.calls[0][0]
        const parsed = JSON.parse(output)
        expect(parsed.results).toBeDefined()
        expect(parsed.results[0].content).toBe('Done task')
    })

    it('outputs NDJSON with --ndjson flag', async () => {
        const program = createProgram()

        mockApi.getCompletedTasksByCompletionDate.mockResolvedValue({
            items: [
                { id: 'task-1', content: 'Task 1', projectId: 'proj-1' },
                { id: 'task-2', content: 'Task 2', projectId: 'proj-1' },
            ],
            nextCursor: null,
        })

        await program.parseAsync(['node', 'td', 'completed', '--ndjson'])

        const output = consoleSpy.mock.calls[0][0]
        const lines = output.split('\n')
        expect(lines).toHaveLength(2)
    })

    it('rejects --limit 0 instead of echoing the cursor back with no tasks', async () => {
        const program = createProgram()

        await expect(
            program.parseAsync([
                'node',
                'td',
                'completed',
                '--ndjson',
                '--limit',
                '0',
                '--cursor',
                'cursor-123',
            ]),
        ).rejects.toMatchObject({ code: 'INVALID_LIMIT' })

        expect(consoleSpy).not.toHaveBeenCalled()
        expect(mockApi.getCompletedTasksByCompletionDate).not.toHaveBeenCalled()
    })

    it('includes project names in text output', async () => {
        const program = createProgram()

        mockApi.getCompletedTasksByCompletionDate.mockResolvedValue({
            items: [{ id: 'task-1', content: 'Task', projectId: 'proj-1', priority: 1 }],
            nextCursor: null,
        })
        mockApi.getProjects.mockResolvedValue({
            results: [{ id: 'proj-1', name: 'Work' }],
            nextCursor: null,
        })

        await program.parseAsync(['node', 'td', 'completed'])

        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Work'))
    })

    it('respects --limit option', async () => {
        const program = createProgram()

        await program.parseAsync(['node', 'td', 'completed', '--limit', '10'])

        expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalledWith(
            expect.objectContaining({
                limit: 10,
            }),
        )
    })

    it.each(['Alice Smith', 'Alice Smith (OOO until Friday)', 'Alice Smith | 🌴'])(
        'displays assignee for shared project tasks with display name %j',
        async (name) => {
            const program = createProgram()

            mockApi.getCompletedTasksByCompletionDate.mockResolvedValue({
                items: [
                    {
                        id: 'task-1',
                        content: 'Assigned task',
                        projectId: 'proj-shared',
                        priority: 1,
                        responsibleUid: 'user-123',
                    },
                ],
                nextCursor: null,
            })
            mockApi.getProjects.mockResolvedValue({
                results: [{ id: 'proj-shared', name: 'Shared Project', isShared: true }],
                nextCursor: null,
            })
            mockApi.getProjectCollaborators.mockResolvedValue({
                results: [{ id: 'user-123', name, email: 'alice@example.com' }],
                nextCursor: null,
            })

            await program.parseAsync(['node', 'td', 'completed'])

            expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('+Alice S.'))
        },
    )

    it('displays assignee for workspace project tasks', async () => {
        const program = createProgram()

        mockApi.getCompletedTasksByCompletionDate.mockResolvedValue({
            items: [
                {
                    id: 'task-1',
                    content: 'Workspace task',
                    projectId: 'proj-ws',
                    priority: 1,
                    responsibleUid: 'user-456',
                },
            ],
            nextCursor: null,
        })
        mockApi.getProjects.mockResolvedValue({
            results: [{ id: 'proj-ws', name: 'Team Project', workspaceId: 'ws-1' }],
            nextCursor: null,
        })
        mockApi.getWorkspaceUsers.mockResolvedValue({
            workspaceUsers: [
                { userId: 'user-456', fullName: 'Bob Jones', userEmail: 'bob@example.com' },
            ],
            hasMore: false,
        })

        await program.parseAsync(['node', 'td', 'completed'])

        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('+Bob J.'))
    })

    it('does not fetch collaborators when no tasks have assignees', async () => {
        const program = createProgram()

        mockApi.getCompletedTasksByCompletionDate.mockResolvedValue({
            items: [
                {
                    id: 'task-1',
                    content: 'Unassigned task',
                    projectId: 'proj-1',
                    priority: 1,
                    responsibleUid: null,
                },
            ],
            nextCursor: null,
        })
        mockApi.getProjects.mockResolvedValue({
            results: [{ id: 'proj-1', name: 'Work', isShared: true }],
            nextCursor: null,
        })

        await program.parseAsync(['node', 'td', 'completed'])

        expect(mockApi.getProjectCollaborators).not.toHaveBeenCalled()
        expect(mockApi.getWorkspaceUsers).not.toHaveBeenCalled()
    })

    it('includes responsibleName in JSON output', async () => {
        const program = createProgram()

        mockApi.getCompletedTasksByCompletionDate.mockResolvedValue({
            items: [
                {
                    id: 'task-1',
                    content: 'Assigned task',
                    projectId: 'proj-shared',
                    priority: 1,
                    responsibleUid: 'user-123',
                },
            ],
            nextCursor: null,
        })
        mockApi.getProjects.mockResolvedValue({
            results: [{ id: 'proj-shared', name: 'Shared Project', isShared: true }],
            nextCursor: null,
        })
        mockApi.getProjectCollaborators.mockResolvedValue({
            results: [{ id: 'user-123', name: 'Alice Smith', email: 'alice@example.com' }],
            nextCursor: null,
        })

        await program.parseAsync(['node', 'td', 'completed', '--json'])

        const output = consoleSpy.mock.calls[0][0]
        const parsed = JSON.parse(output)
        expect(parsed.results[0].responsibleName).toBe('Alice S.')
    })

    describe('--search', () => {
        it('searches completed tasks by query', async () => {
            const program = createProgram()

            mockApi.searchCompletedTasks.mockResolvedValue({
                items: [
                    {
                        id: 'task-1',
                        content: 'Meeting notes review',
                        projectId: 'proj-1',
                        priority: 1,
                    },
                ],
                nextCursor: null,
            })
            mockApi.getProjects.mockResolvedValue({
                results: [{ id: 'proj-1', name: 'Work' }],
                nextCursor: null,
            })

            await program.parseAsync(['node', 'td', 'completed', 'list', '--search', 'meeting'])

            expect(mockApi.searchCompletedTasks).toHaveBeenCalledWith(
                expect.objectContaining({ query: 'meeting' }),
            )
            expect(mockApi.getCompletedTasksByCompletionDate).not.toHaveBeenCalled()
            expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('search: "meeting"'))
        })

        it('does not call searchCompletedTasks when --search is not provided', async () => {
            const program = createProgram()

            await program.parseAsync(['node', 'td', 'completed', 'list'])

            expect(mockApi.getCompletedTasksByCompletionDate).toHaveBeenCalled()
            expect(mockApi.searchCompletedTasks).not.toHaveBeenCalled()
        })

        it('shows empty message when search returns no results', async () => {
            const program = createProgram()

            mockApi.searchCompletedTasks.mockResolvedValue({
                items: [],
                nextCursor: null,
            })

            await program.parseAsync(['node', 'td', 'completed', 'list', '--search', 'nonexistent'])

            expect(consoleSpy).toHaveBeenCalledWith('No matching completed tasks.')
        })

        it('outputs JSON with --search and --json', async () => {
            const program = createProgram()

            mockApi.searchCompletedTasks.mockResolvedValue({
                items: [{ id: 'task-1', content: 'Found task', projectId: 'proj-1' }],
                nextCursor: null,
            })
            mockApi.getProjects.mockResolvedValue({
                results: [{ id: 'proj-1', name: 'Work' }],
                nextCursor: null,
            })

            await program.parseAsync([
                'node',
                'td',
                'completed',
                'list',
                '--search',
                'found',
                '--json',
            ])

            const output = consoleSpy.mock.calls[0][0]
            const parsed = JSON.parse(output)
            expect(parsed.results).toBeDefined()
            expect(parsed.results[0].content).toBe('Found task')
        })

        it('errors when --search is used with --since', async () => {
            const program = createProgram()

            await expect(
                program.parseAsync([
                    'node',
                    'td',
                    'completed',
                    'list',
                    '--search',
                    'test',
                    '--since',
                    '2024-01-01',
                ]),
            ).rejects.toThrow('Cannot use --since, --until, or --project with --search')
        })

        it('errors when --search is used with --until', async () => {
            const program = createProgram()

            await expect(
                program.parseAsync([
                    'node',
                    'td',
                    'completed',
                    'list',
                    '--search',
                    'test',
                    '--until',
                    '2024-12-31',
                ]),
            ).rejects.toThrow('Cannot use --since, --until, or --project with --search')
        })

        it('errors when --search is used with --project', async () => {
            const program = createProgram()

            await expect(
                program.parseAsync([
                    'node',
                    'td',
                    'completed',
                    'list',
                    '--search',
                    'test',
                    '--project',
                    'Work',
                ]),
            ).rejects.toThrow('Cannot use --since, --until, or --project with --search')
        })
    })
})
