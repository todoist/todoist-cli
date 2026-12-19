import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./api/core.js', () => ({
    getCurrentUserId: vi.fn().mockResolvedValue('user-me'),
}))

import { fixtures } from '../test-support/fixtures.js'
import { createMockApi, type MockApi } from '../test-support/mock-api.js'
import { resolveAssigneeIds } from './collaborators.js'

describe('resolveAssigneeIds', () => {
    let api: MockApi
    const sharedProject = { ...fixtures.projects.work, isShared: true }

    beforeEach(() => {
        api = createMockApi()
        api.getProjectCollaborators.mockResolvedValue({
            results: [
                { id: 'user-2', name: 'Alice Example', email: 'alice@example.com' },
                { id: 'user-3', name: 'Bob Example', email: 'bob@example.com' },
            ],
            nextCursor: null,
        })
    })

    it('resolves every reference, keyed in lower case, from one collaborator fetch', async () => {
        const ids = await resolveAssigneeIds(
            api,
            ['Alice Example', 'BOB@example.com', 'alice example'],
            sharedProject,
        )

        expect(ids).toEqual(
            new Map([
                ['alice example', 'user-2'],
                ['bob@example.com', 'user-3'],
            ]),
        )
        expect(api.getProjectCollaborators).toHaveBeenCalledTimes(1)
    })

    it('resolves me and id: references without fetching collaborators', async () => {
        const ids = await resolveAssigneeIds(api, ['me', 'id:user-9'], sharedProject)

        expect(ids).toEqual(
            new Map([
                ['me', 'user-me'],
                ['id:user-9', 'user-9'],
            ]),
        )
        expect(api.getProjectCollaborators).not.toHaveBeenCalled()
    })

    it('rejects a name that matches no collaborator', async () => {
        await expect(resolveAssigneeIds(api, ['Carol'], sharedProject)).rejects.toMatchObject({
            code: 'ASSIGNEE_NOT_FOUND',
            message: 'User "Carol" not found.',
        })
    })

    it('matches a name whatever its accents, in full or in part', async () => {
        api.getProjectCollaborators.mockResolvedValue({
            results: [
                { id: 'user-2', name: 'Zoë Smith', email: 'zs@example.com' },
                { id: 'user-3', name: 'Bob Example', email: 'bob@example.com' },
            ],
            nextCursor: null,
        })

        const ids = await resolveAssigneeIds(api, ['zoe smith', 'Zoé'], sharedProject)

        expect(ids).toEqual(
            new Map([
                ['zoe smith', 'user-2'],
                ['zoé', 'user-2'],
            ]),
        )
    })

    it('rejects a name two collaborators have but for its accents', async () => {
        api.getProjectCollaborators.mockResolvedValue({
            results: [
                { id: 'user-2', name: 'Zoë Smith', email: 'zs@example.com' },
                { id: 'user-3', name: 'Zoe Smith', email: 'zoe.smith@example.org' },
            ],
            nextCursor: null,
        })

        await expect(resolveAssigneeIds(api, ['Zoe Smith'], sharedProject)).rejects.toMatchObject({
            code: 'AMBIGUOUS_ASSIGNEE',
        })
    })

    // Two different people can share a full name; taking the first would assign or notify the
    // wrong one without a word.
    it('rejects an exact name two collaborators share instead of picking one', async () => {
        api.getProjectCollaborators.mockResolvedValue({
            results: [
                { id: 'user-2', name: 'Alex Kim', email: 'alex.kim@example.com' },
                { id: 'user-3', name: 'Alex Kim', email: 'akim@example.org' },
            ],
            nextCursor: null,
        })

        await expect(resolveAssigneeIds(api, ['alex kim'], sharedProject)).rejects.toMatchObject({
            code: 'AMBIGUOUS_ASSIGNEE',
            message: 'Multiple users match "alex kim":',
            hints: [
                '"Alex Kim" <alex.kim@example.com> (id:user-2)',
                '"Alex Kim" <akim@example.org> (id:user-3)',
                'Use an email address or id:xxx to disambiguate.',
            ],
        })
    })

    it('still resolves one of two collaborators who share a name by email', async () => {
        api.getProjectCollaborators.mockResolvedValue({
            results: [
                { id: 'user-2', name: 'Alex Kim', email: 'alex.kim@example.com' },
                { id: 'user-3', name: 'Alex Kim', email: 'akim@example.org' },
            ],
            nextCursor: null,
        })

        const ids = await resolveAssigneeIds(api, ['akim@example.org'], sharedProject)

        expect(ids).toEqual(new Map([['akim@example.org', 'user-3']]))
    })

    it.each([
        [fixtures.projects.work, 'Cannot assign tasks in non-shared projects.', undefined],
        [
            { ...fixtures.projects.work, inboxProject: true },
            'Tasks in the Inbox cannot have assignees: the Inbox cannot be shared.',
            [
                'Use a shared project instead: --project <shared project> for a new task, or td task move <ref> --project <shared project> for an existing one',
            ],
        ],
    ])('rejects a name in a project nobody else is in: %#', async (project, message, hints) => {
        await expect(resolveAssigneeIds(api, ['Alice Example'], project)).rejects.toMatchObject({
            code: 'NOT_SHARED',
            message,
            hints,
        })
    })
})
