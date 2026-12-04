import { captureConsole, captureStream, createTestProgram } from '@todoist/cli-core/testing'
import type { Template } from '@todoist/sdk'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../lib/api/core.js', () => ({
    getApi: vi.fn(),
}))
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
    })

    it("defaults the name and color to the project's", async () => {
        await run('Work', '--description', 'Weekly work')

        expect(mockApi.saveProjectAsTemplate).toHaveBeenCalledWith({
            projectId: fixtures.projects.work.id,
            name: fixtures.projects.work.name,
            description: 'Weekly work',
            color: fixtures.projects.work.color,
            forWorkspace: undefined,
        })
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

    it("saves a workspace project's template to its workspace with --for-workspace", async () => {
        mockApi.saveProjectAsTemplate.mockResolvedValue({ ...saved, workspaceId: 'ws-1' })

        await run(fixtures.projects.workspaceProject.name, '--description', 'x', '--for-workspace')

        expect(mockApi.saveProjectAsTemplate).toHaveBeenCalledWith(
            expect.objectContaining({
                projectId: fixtures.projects.workspaceProject.id,
                forWorkspace: true,
            }),
        )
        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Workspace template'))
    })

    it('rejects --for-workspace on a personal project', async () => {
        await expect(run('Work', '--description', 'x', '--for-workspace')).rejects.toMatchObject({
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
