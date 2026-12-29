import { outputIds, resolveOutputMode } from '@todoist/cli-core'
import {
    escapeFilterToken,
    type GetTasksByFilterArgs,
    isWorkspaceProject,
    type Task,
    type TodoistApi,
} from '@todoist/sdk'
import chalk from 'chalk'
import { getApi, type Project, type Section } from './api/core.js'
import { CollaboratorCache, formatAssignee } from './collaborators.js'
import { CliError } from './errors.js'
import { asSingleFilterQuery } from './filter-query.js'
import type { PaginatedViewOptions } from './options.js'
import {
    formatNextCursorFooter,
    formatNextCursorNotice,
    formatPaginatedJson,
    formatPaginatedNdjson,
    formatTaskRow,
} from './output.js'
import { LIMITS, paginate } from './pagination.js'
import { getProjectIncludingUnjoined, isUnjoinedProject, resolveWorkspaceRef } from './refs.js'

/**
 * Every project the account can see, keyed by id.
 *
 * Pages to the end rather than stopping at the first response: callers use
 * this map to name a task's project and to place it in sidebar order, and a
 * project missing from the map loses both. Accounts under one page still cost
 * a single request.
 */
export async function fetchProjects(api: TodoistApi): Promise<Map<string, Project>> {
    const { results: allProjects } = await paginate(
        (cursor, limit) => api.getProjects({ cursor: cursor ?? undefined, limit }),
        { limit: Number.MAX_SAFE_INTEGER },
    )
    return new Map(allProjects.map((p) => [p.id, p]))
}

interface FilterByWorkspaceOrPersonalOptions {
    api: TodoistApi
    tasks: Task[]
    workspace?: string
    personal?: boolean
    prefetchedProjects?: Map<string, Project>
}

export async function filterByWorkspaceOrPersonal({
    api,
    tasks,
    workspace,
    personal,
    prefetchedProjects,
}: FilterByWorkspaceOrPersonalOptions): Promise<{ tasks: Task[]; projects: Map<string, Project> }> {
    if (workspace && personal) {
        throw new CliError(
            'CONFLICTING_FILTERS',
            '--workspace and --personal are mutually exclusive.',
        )
    }

    const projects = prefetchedProjects ?? (await fetchProjects(api))

    if (!workspace && !personal) {
        return { tasks, projects }
    }

    let filtered = tasks
    if (workspace) {
        const ws = await resolveWorkspaceRef(workspace)
        filtered = tasks.filter((t) => {
            const project = projects.get(t.projectId)
            return project && isWorkspaceProject(project) && project.workspaceId === ws.id
        })
    } else if (personal) {
        filtered = tasks.filter((t) => {
            const project = projects.get(t.projectId)
            return project && !isWorkspaceProject(project)
        })
    }

    return { tasks: filtered, projects }
}

export type TaskListOptions = PaginatedViewOptions & {
    priority?: string
    due?: string
    filter?: string
    label?: string
    parent?: string
    section?: string
    assignee?: string
    unassigned?: boolean
    workspace?: string
    personal?: boolean
}

/** CLI value → Todoist API priority (p1=urgent maps to API 4, p4=low maps to API 1) */
const PRIORITY_MAP: Record<string, number> = {
    p1: 4,
    p2: 3,
    p3: 2,
    p4: 1,
}

export const PRIORITY_CHOICES = Object.keys(PRIORITY_MAP)

export function parsePriority(p: string): number {
    const result = PRIORITY_MAP[p.toLowerCase()]
    if (result !== undefined) return result
    throw new CliError('INVALID_PRIORITY', `Invalid priority "${p}".`)
}

function buildFilterQuery(options: TaskListOptions): string | null {
    const parts: string[] = []

    if (options.label) {
        const labels = options.label.split(',').map((l) => l.trim())
        if (labels.length === 1) {
            parts.push(`@${escapeFilterToken(labels[0])}`)
        } else {
            parts.push(`(${labels.map((l) => `@${escapeFilterToken(l)}`).join(' | ')})`)
        }
    }

    if (options.priority) {
        parsePriority(options.priority) // Validate format
        parts.push(options.priority)
    }

    if (options.due) {
        if (options.due === 'today') {
            parts.push('today')
        } else if (options.due === 'overdue') {
            parts.push('overdue')
        } else {
            parts.push(`${options.due}`)
        }
    }

    if (options.assignee) {
        if (options.assignee.toLowerCase() === 'me') {
            parts.push('assigned to: me')
        } else if (options.assignee.startsWith('id:')) {
            // ID-based assignee filters are done client-side, separately
        } else {
            // Email or name provided directly
            parts.push(`assigned to: ${escapeFilterToken(options.assignee)}`)
        }
    }

    if (options.unassigned) {
        parts.push('!assigned')
    }

    if (options.workspace) {
        parts.push(`workspace: ${escapeFilterToken(options.workspace)}`)
    }

    if (options.personal) {
        parts.push('workspace: personal')
    }

    return parts.length > 0 ? parts.join(' & ') : null
}

interface FormatGroupedTaskListOptions {
    tasks: Task[]
    project: Project
    sections: Section[]
    projects: Map<string, Project>
    collaboratorCache: CollaboratorCache
    raw?: boolean
    showUrl?: boolean
}

async function formatGroupedTaskList({
    tasks,
    project,
    sections,
    projects,
    collaboratorCache,
    raw = false,
    showUrl = false,
}: FormatGroupedTaskListOptions): Promise<string> {
    if (tasks.length === 0) {
        return 'No tasks found.'
    }

    const taskIds = new Set(tasks.map((t) => t.id))
    const childrenMap = new Map<string, Task[]>()
    for (const task of tasks) {
        if (task.parentId && taskIds.has(task.parentId)) {
            const children = childrenMap.get(task.parentId) || []
            children.push(task)
            childrenMap.set(task.parentId, children)
        }
    }

    async function renderTask(task: Task, indent: number): Promise<void> {
        const assignee = formatAssignee({
            userId: task.responsibleUid,
            projectId: task.projectId,
            projects,
            cache: collaboratorCache,
        })
        lines.push(
            await formatTaskRow({
                task,
                assignee: assignee ?? undefined,
                raw,
                indent,
                showUrl,
            }),
        )
        lines.push('')
        const children = childrenMap.get(task.id) || []
        for (const child of children) {
            await renderTask(child, indent + 1)
        }
    }

    const lines: string[] = []
    const noSection = tasks.filter((t) => !t.sectionId)
    const bySectionId = new Map<string, Task[]>()

    for (const task of tasks) {
        if (task.sectionId) {
            const list = bySectionId.get(task.sectionId) || []
            list.push(task)
            bySectionId.set(task.sectionId, list)
        }
    }

    lines.push(chalk.bold(`${project.name} (${tasks.length})`))
    lines.push('')

    if (noSection.length > 0) {
        lines.push(chalk.italic.dim(`(no section) (${noSection.length})`))
        const topLevel = noSection.filter((t) => !t.parentId || !taskIds.has(t.parentId))
        for (const task of topLevel) {
            await renderTask(task, 0)
        }
    }

    for (const section of sections) {
        const sectionTasks = bySectionId.get(section.id)
        if (sectionTasks && sectionTasks.length > 0) {
            lines.push(`${section.name} (${sectionTasks.length})`)
            const topLevel = sectionTasks.filter((t) => !t.parentId || !taskIds.has(t.parentId))
            for (const task of topLevel) {
                await renderTask(task, 0)
            }
        }
    }

    return lines.join('\n').trimEnd()
}

interface FormatFlatTaskListOptions {
    tasks: Task[]
    projects: Map<string, Project>
    collaboratorCache: CollaboratorCache
    raw?: boolean
    showUrl?: boolean
}

async function formatFlatTaskList({
    tasks,
    projects,
    collaboratorCache,
    raw = false,
    showUrl = false,
}: FormatFlatTaskListOptions): Promise<string> {
    if (tasks.length === 0) {
        return 'No tasks found.'
    }

    const blocks = await Promise.all(
        tasks.map((task) => {
            const projectName = projects.get(task.projectId)?.name
            const assignee = formatAssignee({
                userId: task.responsibleUid,
                projectId: task.projectId,
                projects,
                cache: collaboratorCache,
            })
            return formatTaskRow({
                task,
                projectName,
                assignee: assignee ?? undefined,
                raw,
                showUrl,
            })
        }),
    )

    return blocks.join('\n\n')
}

type TaskScope = Pick<GetTasksByFilterArgs, 'projectId' | 'sectionId' | 'parentId'>

/**
 * The API ignores query parameters it doesn't know, so one that can't narrow a
 * filter would return matches from every project. Fail instead of listing them.
 */
function assertWithinScope(tasks: Task[], { projectId, sectionId, parentId }: TaskScope): void {
    const outside = tasks.some(
        (task) =>
            (projectId !== undefined && task.projectId !== projectId) ||
            (sectionId !== undefined && task.sectionId !== sectionId) ||
            (parentId !== undefined && task.parentId !== parentId),
    )
    if (outside) {
        throw new CliError(
            'FILTER_SCOPE_IGNORED',
            'Todoist returned tasks outside --project, --section or --parent for this filter.',
            ['List the tasks without filter flags and filter them yourself'],
        )
    }
}

/**
 * @param project - The project behind `projectId`, when the caller has already
 *   resolved it. It saves fetching the project again, and lets a workspace
 *   project the user hasn't joined be told apart before filtering.
 */
export async function listTasksForProject(
    projectId: string | null,
    options: TaskListOptions,
    project?: Project,
): Promise<void> {
    const outputMode = resolveOutputMode(options)
    const api = await getApi()

    const targetLimit = options.all ? Number.MAX_SAFE_INTEGER : (options.limit ?? LIMITS.tasks)

    let tasks: Task[]
    let nextCursor: string | null

    const builtFilter = buildFilterQuery(options)
    const rawFilter = options.filter ? asSingleFilterQuery(options.filter) : ''
    const filterQuery = rawFilter
        ? builtFilter
            ? `(${rawFilter}) & (${builtFilter})`
            : rawFilter
        : builtFilter

    // A section or parent task names its project without the caller resolving it.
    if (filterQuery && projectId && !project) {
        project = await getProjectIncludingUnjoined(api, projectId)
    }

    if (filterQuery && project && isUnjoinedProject(project)) {
        throw new CliError(
            'CONFLICTING_OPTIONS',
            `Filter flags can't be combined with a workspace project you haven't joined: Todoist's filter search only covers joined projects.`,
            [
                `List all its tasks without them: td task list --project id:${project.id}`,
                `Or join the project first: td project join id:${project.id}`,
            ],
        )
    }

    const scope: TaskScope = {
        ...(projectId ? { projectId } : {}),
        ...(options.section ? { sectionId: options.section } : {}),
        ...(options.parent ? { parentId: options.parent } : {}),
    }

    if (filterQuery) {
        const result = await paginate(
            async (cursor, limit) => {
                const page = await api.getTasksByFilter({
                    query: filterQuery,
                    ...scope,
                    cursor: cursor ?? undefined,
                    limit,
                })
                assertWithinScope(page.results, scope)
                return page
            },
            { limit: targetLimit, startCursor: options.cursor },
        )
        tasks = result.results
        nextCursor = result.nextCursor
    } else {
        const result = await paginate(
            (cursor, limit) => api.getTasks({ ...scope, cursor: cursor ?? undefined, limit }),
            { limit: targetLimit, startCursor: options.cursor },
        )
        tasks = result.results
        nextCursor = result.nextCursor
    }

    let filtered = tasks

    // ID-based assignee filtering requires client-side filtering
    // (name/email-based assignee filtering is done server-side via filter query)
    if (options.assignee?.startsWith('id:')) {
        const assigneeId = options.assignee.slice(3)
        filtered = filtered.filter((t) => t.responsibleUid === assigneeId)
    }

    if (outputMode === 'ids-only') {
        outputIds(filtered, (task) => task.id, formatNextCursorNotice(nextCursor))
        return
    }

    if (outputMode === 'json') {
        console.log(
            formatPaginatedJson(
                { results: filtered, nextCursor },
                'task',
                options.full,
                options.showUrls,
            ),
        )
        return
    }

    if (outputMode === 'ndjson') {
        console.log(
            formatPaginatedNdjson(
                { results: filtered, nextCursor },
                'task',
                options.full,
                options.showUrls,
            ),
        )
        return
    }

    const collaboratorCache = new CollaboratorCache()

    if (projectId) {
        // When listing tasks for a specific project, we only need that project's info
        const [projectRes, sectionsRes] = await Promise.all([
            project ?? getProjectIncludingUnjoined(api, projectId),
            api.getSections({ projectId }),
        ])

        const projects = new Map([[projectRes.id, projectRes]])
        await collaboratorCache.preload(api, filtered, projects)

        console.log(
            await formatGroupedTaskList({
                tasks: filtered,
                project: projectRes,
                sections: sectionsRes.results,
                projects,
                collaboratorCache,
                raw: options.raw,
                showUrl: options.showUrls,
            }),
        )
    } else {
        // When listing tasks across all projects, we need all projects for formatting
        const { results: allProjects } = await api.getProjects()
        const projects = new Map(allProjects.map((p) => [p.id, p]))
        await collaboratorCache.preload(api, filtered, projects)

        console.log(
            await formatFlatTaskList({
                tasks: filtered,
                projects,
                collaboratorCache,
                raw: options.raw,
                showUrl: options.showUrls,
            }),
        )
    }

    console.log(formatNextCursorFooter(nextCursor))
}
