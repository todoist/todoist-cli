import type { TodoistApi } from '@todoist/sdk'
import { getApi } from '../../lib/api/core.js'
import type { Project, Section } from '../../lib/api/core.js'
import { CliError } from '../../lib/errors.js'
import {
    extractId,
    isIdRef,
    looksLikeRawId,
    resolveProjectRef,
    resolveSectionId,
    resolveTaskRef,
} from '../../lib/refs.js'
import { listTasksForProject, type TaskListOptions } from '../../lib/task-list.js'

export type ListOptions = TaskListOptions & { project?: string }

export async function listTasks(options: ListOptions): Promise<void> {
    const api = await getApi()

    let project: Project | undefined
    if (options.project) {
        project = await resolveProjectRef(api, options.project, { includeUnjoined: true })
    }
    let projectId = project?.id ?? null

    let parentId: string | undefined
    if (options.parent) {
        const parentTask = await resolveTaskRef(api, options.parent)
        parentId = parentTask.id
        if (!projectId) projectId = parentTask.projectId
    }

    let sectionId: string | undefined
    if (options.section) {
        const section = await resolveListSection(api, options.section, projectId)
        sectionId = section.id
        if (!projectId) projectId = section.projectId
    }

    await listTasksForProject(
        projectId,
        { ...options, parent: parentId, section: sectionId },
        project,
    )
}

async function resolveListSection(
    api: TodoistApi,
    ref: string,
    projectId: string | null,
): Promise<Pick<Section, 'id' | 'projectId'>> {
    if (projectId && !isIdRef(ref)) {
        return { id: await resolveSectionId(api, ref, projectId), projectId }
    }
    const id = isIdRef(ref) ? extractId(ref) : looksLikeRawId(ref) ? ref : undefined
    if (!id) {
        throw new CliError(
            'PROJECT_REQUIRED',
            'The --project flag is required when using --section with a name.',
            ['Use id:xxx format to specify section by ID without a project.'],
        )
    }
    return api.getSection(id)
}
