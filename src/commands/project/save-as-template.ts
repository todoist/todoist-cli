import { getErrorMessage, printDryRun } from '@todoist/cli-core'
import { type ColorKey, colors, isWorkspaceProject, type WorkspaceProject } from '@todoist/sdk'
import { getApi } from '../../lib/api/core.js'
import { fetchWorkspaces } from '../../lib/api/workspaces.js'
import { CliError } from '../../lib/errors.js'
import { resolveProjectRef } from '../../lib/refs.js'
import { printSavedTemplateResult } from '../template/helpers.js'

export interface SaveAsTemplateOptions {
    project?: string
    name?: string
    description: string
    color?: ColorKey
    forWorkspace?: boolean
    personal?: boolean
    share?: boolean
    json?: boolean
    dryRun?: boolean
}

/** The colors a template takes: the named colors, not a project's custom ones. */
export const TEMPLATE_COLOR_KEYS: readonly string[] = colors.map((c) => c.key)

type Sharing = { share: true } | { share: false; reason: string }

const ROLE_UNREADABLE = "your role in its workspace couldn't be read"

/**
 * Whether a template saved to the project's workspace is shared with its members.
 * Like the app, it is unless the project is restricted (sharing would show its
 * tasks to members who weren't invited). It is shared only for a workspace admin
 * or member: not for a guest, or when the role can't be read.
 */
async function decideSharing(project: WorkspaceProject, share?: boolean): Promise<Sharing> {
    if (share === true) return { share: true }
    if (share === false) return { share: false, reason: '--no-share' }
    if (project.isInviteOnly || project.access?.visibility === 'restricted') {
        return { share: false, reason: 'the project is restricted' }
    }
    let role: string | null | undefined
    try {
        const workspaces = await fetchWorkspaces()
        role = workspaces.find((w) => w.id === project.workspaceId)?.role
    } catch {
        // The role decides only the default; failing to read it mustn't stop the save.
        return { share: false, reason: ROLE_UNREADABLE }
    }
    if (role === 'ADMIN' || role === 'MEMBER') return { share: true }
    if (role === 'GUEST') {
        return { share: false, reason: "you're a guest in its workspace" }
    }
    return { share: false, reason: ROLE_UNREADABLE }
}

export async function saveProjectAsTemplate(
    projectRef: string,
    options: SaveAsTemplateOptions,
): Promise<void> {
    if (options.personal && options.forWorkspace) {
        throw new CliError('CONFLICTING_OPTIONS', 'Use either --personal or --for-workspace')
    }
    if (options.personal && options.share) {
        throw new CliError('CONFLICTING_OPTIONS', "A personal template can't be shared", [
            'Drop --personal to save it to the workspace and share it.',
        ])
    }

    const api = await getApi()
    const project = await resolveProjectRef(api, projectRef)
    const workspaceProject = isWorkspaceProject(project) ? project : null

    if (!workspaceProject && (options.forWorkspace || options.share)) {
        throw new CliError(
            'INVALID_OPTIONS',
            `${options.forWorkspace ? '--for-workspace' : '--share'} only applies to a workspace project`,
            ['A personal project is saved to your personal templates.'],
        )
    }

    const toWorkspace = workspaceProject !== null && !options.personal
    const sharing: Sharing = toWorkspace
        ? await decideSharing(workspaceProject, options.share)
        : { share: false, reason: 'personal template' }

    const name = options.name ?? project.name
    // Default to the project's color, as the app does; a template only takes the named colors.
    const color: ColorKey =
        options.color ??
        (TEMPLATE_COLOR_KEYS.includes(project.color) ? (project.color as ColorKey) : 'charcoal')

    if (options.dryRun) {
        printDryRun('save project as template', {
            Project: project.name,
            Name: name,
            Description: options.description,
            Color: color,
            Saved: toWorkspace ? "to the project's workspace" : 'to your personal templates',
            'Shared with members': toWorkspace
                ? sharing.share
                    ? 'yes'
                    : `no (${sharing.reason})`
                : undefined,
        })
        return
    }

    const saved = await api.saveProjectAsTemplate({
        projectId: project.id,
        name,
        description: options.description,
        color,
        forWorkspace: toWorkspace,
    })

    if (sharing.share === (saved.sharedWithWorkspaceMembers === true)) {
        printSavedTemplateResult(saved, options)
        return
    }

    // Share it, or unshare it if the API saved it shared against the decision.
    let template = saved
    let updateError: unknown
    try {
        template = await api.updateTemplate(saved.id, {
            sharedWithWorkspaceMembers: sharing.share,
        })
    } catch (error) {
        updateError = error
    }
    printSavedTemplateResult(template, options)

    if (updateError !== undefined) {
        const reason = getErrorMessage(updateError)
        throw sharing.share
            ? new CliError(
                  'PARTIAL_FAILURE',
                  `The template was saved but not shared with workspace members: ${reason}`,
                  [`Share it with: td template update ${saved.id} --share`],
              )
            : new CliError(
                  'PARTIAL_FAILURE',
                  `The template was saved but is still shared with workspace members: ${reason}`,
                  [`Stop sharing it with: td template update ${saved.id} --no-share`],
              )
    }
}
