import type { Section, TodoistApi } from '@todoist/sdk'
import { paginate } from '../../lib/pagination.js'
import { resolveFromList, resolveProjectId } from '../../lib/refs.js'

/**
 * Finds a section of a project by name or ID, among the project's active
 * sections or among its archived ones. Every page is loaded, so a match on
 * a later page is still found.
 */
export async function resolveSectionInProject(
    api: TodoistApi,
    ref: string,
    projectRef: string,
    among: 'active' | 'archived',
): Promise<Section> {
    const projectId = await resolveProjectId(api, projectRef)
    const { results: sections } = await paginate(
        (cursor, limit) => {
            const args = { projectId, cursor: cursor ?? undefined, limit }
            return among === 'archived' ? api.getArchivedSections(args) : api.getSections(args)
        },
        { limit: Number.MAX_SAFE_INTEGER },
    )
    return resolveFromList(
        ref,
        sections,
        (section) => section.name,
        'section',
        among === 'archived' ? 'among archived sections in project' : 'in project',
    )
}
