import { getErrorMessage, printDryRun } from '@todoist/cli-core'
import {
    type ColorKey,
    colors,
    isWorkspaceProject,
    type Template,
    type TodoistApi,
    WORKSPACE_ROLES,
    type WorkspaceProject,
    type WorkspaceRole,
} from '@todoist/sdk'
import { getApi } from '../../lib/api/core.js'
import { BaseCliError, CliError } from '../../lib/errors.js'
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

/**
 * The user's role in the workspace. If it can't be read, or names no known role, the
 * command stops: a guest can't save the project, and without the role a guest can't be
 * told apart from a member. Errors the API client already classified, such as an
 * expired token, keep their code and hints.
 */
async function readWorkspaceRole(api: TodoistApi, workspaceId: string): Promise<WorkspaceRole> {
    let role: string | null | undefined
    try {
        ;({ role } = await api.getWorkspace(workspaceId))
    } catch (error) {
        if (error instanceof BaseCliError) throw error
        throw new CliError(
            'WORKSPACE_ROLE_UNKNOWN',
            `Your role in the project's workspace couldn't be read, so nothing was saved: ${getErrorMessage(error)}`,
            ['Try again.'],
        )
    }
    const known = WORKSPACE_ROLES.find((r) => r === role)
    if (!known) {
        throw new CliError(
            'WORKSPACE_ROLE_UNKNOWN',
            "Your role in the project's workspace isn't one the CLI knows, so nothing was saved",
        )
    }
    return known
}

/**
 * Whether a template saved to the project's workspace is shared with its members.
 * Like the app, it is unless the project is restricted (sharing would show its
 * tasks to members who weren't invited).
 */
function decideSharing(project: WorkspaceProject, share?: boolean): Sharing {
    if (share === true) return { share: true }
    if (share === false) return { share: false, reason: '--no-share' }
    if (project.isInviteOnly || project.access?.visibility === 'restricted') {
        return { share: false, reason: 'the project is restricted' }
    }
    return { share: true }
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

    const role = workspaceProject
        ? await readWorkspaceRole(api, workspaceProject.workspaceId)
        : undefined
    if (role === 'GUEST') {
        // As in the app, where a guest has no "Save as template".
        throw new CliError(
            'GUEST_NOT_ALLOWED',
            "A guest of a workspace can't save its projects as templates",
        )
    }

    const toWorkspace = workspaceProject !== null && !options.personal
    // Only a workspace template is shared or not; a personal one has no sharing to decide.
    const sharing = toWorkspace ? decideSharing(workspaceProject, options.share) : undefined
    const share = sharing?.share ?? false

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
            'Shared with members': sharing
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

    if (share === (saved.sharedWithWorkspaceMembers === true)) {
        printSavedTemplateResult(saved, options)
        return
    }

    // Share it, or unshare it if the API saved it shared against the decision.
    let template: Template | undefined
    let updateError: unknown
    try {
        template = await api.updateTemplate(saved.id, {
            sharedWithWorkspaceMembers: share,
        })
    } catch (error) {
        updateError = error
        // The update may have gone through even though its response was lost: read it back.
        template = await api.getTemplate(saved.id).catch(() => undefined)
    }

    if (!template) {
        // Leave out the sharing state rather than report one that may be wrong.
        const { sharedWithWorkspaceMembers: _, ...unconfirmed } = saved
        printSavedTemplateResult(unconfirmed, options)
        throw new CliError(
            'PARTIAL_FAILURE',
            `The template was saved, but whether it is shared with workspace members couldn't be confirmed: ${getErrorMessage(updateError)}`,
            [
                `Check it with: td template view ${saved.id}`,
                `Set it with: td template update ${saved.id} ${share ? '--share' : '--no-share'}`,
            ],
        )
    }

    printSavedTemplateResult(template, options)
    if (updateError === undefined || share === (template.sharedWithWorkspaceMembers === true)) {
        return
    }
    const reason = getErrorMessage(updateError)
    throw share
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
