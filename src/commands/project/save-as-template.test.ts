import { captureConsole, captureStream, createTestProgram } from '@todoist/cli-core/testing'
import type { Template } from '@todoist/sdk'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../lib/api/core.js', () => ({
    getApi: vi.fn(),
}))
import { CliError } from '../../lib/errors.js'
import { resetGlobalArgs } from '../../lib/global-args.js'
import { setupApiMock } from '../../test-support/api-mock.js'
import { fixtures } from '../../test-support/fixtures.js'
import { type MockApi } from '../../test-support/mock-api.js'
import { registerProjectCommand } from './index.js'

const saved = {
    id: 'UT_abc',
    name: 'Work',
    workspaceId: null,
    sharedWithWorkspaceMembers: false,
} as unknown as Template

function run(...args: string[]) {
    return createTestProgram(registerProjectCommand).parseAsync([
        'node',
        'td',
        'project',
        'save-as-template',
        ...args,
    ])
}

describe('project save-as-template', () => {
    let mockApi: MockApi

    function givenProjects(
        ...projects: (typeof fixtures.projects)[keyof typeof fixtures.projects][]
    ) {
        mockApi.getProjects.mockResolvedValue({
            results: [fixtures.projects.inbox, ...projects],
            nextCursor: null,
        })
    }
    let consoleSpy: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
        vi.clearAllMocks()
        mockApi = setupApiMock()
        consoleSpy = captureConsole()
        givenProjects(fixtures.projects.work, fixtures.projects.workspaceProject)
        mockApi.saveProjectAsTemplate.mockResolvedValue(saved)
        mockApi.getWorkspace.mockResolvedValue(fixtures.workspaces.acme)
    })

    it("defaults the name and color to the project's", async () => {
        await run('Work', '--description', 'Weekly work')

        expect(mockApi.saveProjectAsTemplate).toHaveBeenCalledWith({
            projectId: fixtures.projects.work.id,
            name: fixtures.projects.work.name,
            description: 'Weekly work',
            color: fixtures.projects.work.color,
            forWorkspace: false,
        })
        expect(mockApi.updateTemplate).not.toHaveBeenCalled()
        expect(consoleSpy).toHaveBeenCalledWith('Saved template: Work')
        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('ID: UT_abc'))
        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Personal template'))
    })

    it('uses --name and --color', async () => {
        await run('Work', '--name', 'Sprint', '--description', 'x', '--color', 'lime_green')

        expect(mockApi.saveProjectAsTemplate).toHaveBeenCalledWith(
            expect.objectContaining({ name: 'Sprint', color: 'lime_green' }),
        )
    })

    it('falls back to charcoal when the project color is not a template color', async () => {
        givenProjects({ ...fixtures.projects.work, color: 'not_a_color' })

        await run('Work', '--description', 'x')

        expect(mockApi.saveProjectAsTemplate).toHaveBeenCalledWith(
            expect.objectContaining({ color: 'charcoal' }),
        )
    })

    it('rejects an unknown --color before calling the API', async () => {
        await expect(run('Work', '--description', 'x', '--color', 'mauve')).rejects.toThrow()
        expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
    })

    it('needs --description', async () => {
        await expect(run('Work')).rejects.toThrow()
        expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
    })

    describe('a workspace project', () => {
        const team = fixtures.projects.workspaceProject
        const savedToWorkspace = { ...saved, workspaceId: 'ws-1' } as Template
        const shared = {
            ...savedToWorkspace,
            sharedWithWorkspaceMembers: true,
        } as Template

        beforeEach(() => {
            mockApi.saveProjectAsTemplate.mockResolvedValue(savedToWorkspace)
            mockApi.updateTemplate.mockResolvedValue(shared)
        })

        it.each([
            ['a workspace ADMIN', 'ADMIN', []],
            ['a workspace MEMBER', 'MEMBER', []],
            ['--for-workspace', 'MEMBER', ['--for-workspace']],
        ] as const)(
            'saves to its workspace and shares with members by default for %s',
            async (_, role, flags) => {
                mockApi.getWorkspace.mockResolvedValue({ ...fixtures.workspaces.acme, role })

                await run(team.name, '--description', 'x', '--json', ...flags)

                expect(mockApi.saveProjectAsTemplate).toHaveBeenCalledWith(
                    expect.objectContaining({ projectId: team.id, forWorkspace: true }),
                )
                expect(mockApi.updateTemplate).toHaveBeenCalledWith('UT_abc', {
                    sharedWithWorkspaceMembers: true,
                })
                expect(
                    JSON.parse(consoleSpy.mock.calls[0][0] as string).sharedWithWorkspaceMembers,
                ).toBe(true)
            },
        )

        it.each([
            ['an invite-only', { isInviteOnly: true }],
            ['a restricted', { access: { visibility: 'restricted' } }],
        ])("doesn't share %s project", async (_, restriction) => {
            givenProjects({ ...team, ...restriction } as typeof team)

            await run(team.name, '--description', 'x')

            expect(mockApi.saveProjectAsTemplate).toHaveBeenCalledWith(
                expect.objectContaining({ forWorkspace: true }),
            )
            expect(mockApi.updateTemplate).not.toHaveBeenCalled()
        })

        it.each([
            ['by default', []],
            ['with --personal', ['--personal']],
            ['in a dry run', ['--dry-run']],
        ])("saves nothing when the user's role can't be read %s", async (_, flags) => {
            mockApi.getWorkspace.mockRejectedValue(new Error('Network error'))

            await expect(run(team.name, '--description', 'x', ...flags)).rejects.toMatchObject({
                code: 'WORKSPACE_ROLE_UNKNOWN',
            })
            expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
        })

        it.each([
            ['missing', null],
            ['not one the CLI knows', 'OWNER'],
        ])("saves nothing, even with --personal, when the user's role is %s", async (_, role) => {
            mockApi.getWorkspace.mockResolvedValue({
                ...fixtures.workspaces.acme,
                role: role as 'ADMIN',
            })

            await expect(run(team.name, '--description', 'x', '--personal')).rejects.toMatchObject({
                code: 'WORKSPACE_ROLE_UNKNOWN',
            })
            expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
        })

        it('keeps the code and hints of an error the API client already classified', async () => {
            mockApi.getWorkspace.mockRejectedValue(
                new CliError('AUTH_ERROR', 'Your session expired', ['Run: td auth login']),
            )

            await expect(run(team.name, '--description', 'x')).rejects.toMatchObject({
                code: 'AUTH_ERROR',
                hints: ['Run: td auth login'],
            })
            expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
        })

        it('shares an invite-only project with --share', async () => {
            givenProjects({ ...team, isInviteOnly: true } as typeof team)

            await run(team.name, '--description', 'x', '--share')

            expect(mockApi.updateTemplate).toHaveBeenCalledWith('UT_abc', {
                sharedWithWorkspaceMembers: true,
            })
        })

        it.each([
            ['by default', []],
            ['with --personal', ['--personal']],
            ['with --share', ['--share']],
            ['in a dry run', ['--dry-run']],
        ])("refuses a guest of the project's workspace %s", async (_, flags) => {
            mockApi.getWorkspace.mockResolvedValue({ ...fixtures.workspaces.acme, role: 'GUEST' })

            await expect(run(team.name, '--description', 'x', ...flags)).rejects.toMatchObject({
                code: 'GUEST_NOT_ALLOWED',
            })
            expect(mockApi.getWorkspace).toHaveBeenCalledWith('ws-1')
            expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
        })

        it('rejects --personal with --share', async () => {
            await expect(
                run(team.name, '--description', 'x', '--personal', '--share'),
            ).rejects.toMatchObject({ code: 'CONFLICTING_OPTIONS' })
            expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
        })

        it.each([
            ['with --no-share', ['--no-share'], team],
            ['for a restricted project', [], { ...team, isInviteOnly: true }],
        ])('unshares a template the API saved as shared %s', async (_, flags, project) => {
            givenProjects(project as typeof team)
            mockApi.saveProjectAsTemplate.mockResolvedValue(shared)
            mockApi.updateTemplate.mockResolvedValue(savedToWorkspace)

            await run(team.name, '--description', 'x', '--json', ...flags)

            expect(mockApi.updateTemplate).toHaveBeenCalledWith('UT_abc', {
                sharedWithWorkspaceMembers: false,
            })
            expect(
                JSON.parse(consoleSpy.mock.calls[0][0] as string).sharedWithWorkspaceMembers,
            ).toBe(false)
        })

        it('reports the template as still shared when unsharing fails', async () => {
            mockApi.saveProjectAsTemplate.mockResolvedValue(shared)
            mockApi.updateTemplate.mockRejectedValue(new Error('Forbidden'))
            mockApi.getTemplate.mockResolvedValue(shared)

            await expect(run(team.name, '--description', 'x', '--no-share')).rejects.toMatchObject({
                code: 'PARTIAL_FAILURE',
                message:
                    'The template was saved but is still shared with workspace members: Forbidden',
                hints: ['Stop sharing it with: td template update UT_abc --no-share'],
            })
            expect(consoleSpy).toHaveBeenCalledWith('Saved template: Work')
        })

        it("doesn't share with --no-share", async () => {
            await run(team.name, '--description', 'x', '--no-share')

            expect(mockApi.saveProjectAsTemplate).toHaveBeenCalledWith(
                expect.objectContaining({ forWorkspace: true }),
            )
            expect(mockApi.updateTemplate).not.toHaveBeenCalled()
            expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Workspace template'))
        })

        it('saves to personal templates with --personal', async () => {
            mockApi.saveProjectAsTemplate.mockResolvedValue(saved)

            await run(team.name, '--description', 'x', '--personal')

            expect(mockApi.saveProjectAsTemplate).toHaveBeenCalledWith(
                expect.objectContaining({ forWorkspace: false }),
            )
            expect(mockApi.updateTemplate).not.toHaveBeenCalled()
        })

        it('rejects --personal with --for-workspace', async () => {
            await expect(
                run(team.name, '--description', 'x', '--personal', '--for-workspace'),
            ).rejects.toMatchObject({ code: 'CONFLICTING_OPTIONS' })
            expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
        })

        it('reports the template as saved when sharing fails', async () => {
            mockApi.updateTemplate.mockRejectedValue(new Error('Forbidden'))
            mockApi.getTemplate.mockResolvedValue(savedToWorkspace)

            await expect(run(team.name, '--description', 'x')).rejects.toMatchObject({
                code: 'PARTIAL_FAILURE',
                hints: ['Share it with: td template update UT_abc --share'],
            })
            expect(consoleSpy).toHaveBeenCalledWith('Saved template: Work')
            expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Workspace template'))
            expect(consoleSpy).not.toHaveBeenCalledWith(expect.stringContaining('shared'))
        })

        it('reports the sharing the template has when the update fails after applying', async () => {
            mockApi.updateTemplate.mockRejectedValue(new Error('Network error'))
            mockApi.getTemplate.mockResolvedValue(shared)

            await run(team.name, '--description', 'x', '--json')

            expect(mockApi.getTemplate).toHaveBeenCalledWith('UT_abc')
            expect(
                JSON.parse(consoleSpy.mock.calls[0][0] as string).sharedWithWorkspaceMembers,
            ).toBe(true)
        })

        it("reports the sharing as unconfirmed when the template can't be read back", async () => {
            mockApi.updateTemplate.mockRejectedValue(new Error('Network error'))
            mockApi.getTemplate.mockRejectedValue(new Error('Network error'))

            await expect(run(team.name, '--description', 'x', '--json')).rejects.toMatchObject({
                code: 'PARTIAL_FAILURE',
                message:
                    "The template was saved, but whether it is shared with workspace members couldn't be confirmed: Network error",
                hints: [
                    'Check it with: td template view UT_abc',
                    'Set it with: td template update UT_abc --share',
                ],
            })
            const output = JSON.parse(consoleSpy.mock.calls[0][0] as string)
            expect(output.id).toBe('UT_abc')
            expect(output).not.toHaveProperty('sharedWithWorkspaceMembers')
        })

        it('previews where it is saved and whether it is shared with --dry-run', async () => {
            givenProjects({ ...team, isInviteOnly: true } as typeof team)

            await run(team.name, '--description', 'x', '--dry-run')

            const output = consoleSpy.mock.calls.map((call: unknown[]) => call.join(' ')).join('\n')
            expect(output).toContain("Saved: to the project's workspace")
            expect(output).toContain('Shared with members: no (the project is restricted)')
            expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
        })
    })

    it('rejects --for-workspace on a personal project', async () => {
        await expect(run('Work', '--description', 'x', '--for-workspace')).rejects.toMatchObject({
            code: 'INVALID_OPTIONS',
        })
        expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
    })

    it('rejects --share on a personal project', async () => {
        await expect(run('Work', '--description', 'x', '--share')).rejects.toMatchObject({
            code: 'INVALID_OPTIONS',
        })
        expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
    })

    it('outputs the saved template with --json', async () => {
        await run('Work', '--description', 'x', '--json')

        expect(JSON.parse(consoleSpy.mock.calls[0][0] as string).id).toBe('UT_abc')
    })

    it('previews with --dry-run without saving', async () => {
        await run('Work', '--name', 'Sprint', '--description', 'x', '--dry-run')

        const output = consoleSpy.mock.calls.map((call: unknown[]) => call.join(' ')).join('\n')
        expect(output).toContain('[dry-run]')
        expect(output).toContain('Project: Work')
        expect(output).toContain('Name: Sprint')
        expect(output).toContain(`Color: ${fixtures.projects.work.color}`)
        expect(output).toContain('Saved: to your personal templates')
        expect(output).not.toContain('Shared with members')
        expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
    })

    it('accepts --project', async () => {
        await run('--project', 'Work', '--description', 'x')

        expect(mockApi.saveProjectAsTemplate).toHaveBeenCalledWith(
            expect.objectContaining({ projectId: fixtures.projects.work.id }),
        )
    })

    it('rejects a project given both as argument and --project', async () => {
        await expect(run('Work', '--project', 'Home', '--description', 'x')).rejects.toMatchObject({
            code: 'CONFLICTING_OPTIONS',
        })
        expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
    })

    it('shows the usage without a project', async () => {
        captureStream('stderr')

        await expect(run('--description', 'x')).rejects.toMatchObject({
            code: 'commander.help',
        })
        expect(mockApi.saveProjectAsTemplate).not.toHaveBeenCalled()
    })

    describe('--quiet', () => {
        const originalArgv = process.argv

        afterEach(() => {
            process.argv = originalArgv
            resetGlobalArgs()
        })

        it('prints only the template ID', async () => {
            process.argv = ['node', 'td', '--quiet', 'project', 'save-as-template']
            resetGlobalArgs()

            await run('Work', '--description', 'x')

            expect(consoleSpy.mock.calls).toEqual([['UT_abc']])
        })
    })
})
