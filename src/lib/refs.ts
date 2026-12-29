import {
    type AppWithUserCount,
    escapeFilterToken,
    isWorkspaceProject,
    parseTodoistUrl as parseSdkTodoistUrl,
    type Section,
    TodoistApi,
    TodoistRequestError,
} from '@todoist/sdk'
import type { Project, Task } from './api/core.js'
import {
    fetchWorkspaceFolders,
    fetchWorkspaces,
    type Workspace,
    type WorkspaceFolder,
} from './api/workspaces.js'
import { readConfig } from './config.js'
import { CliError } from './errors.js'
import { paginate } from './pagination.js'

const URL_ENTITY_TYPES = ['task', 'project', 'label', 'filter'] as const
export type UrlEntityType = (typeof URL_ENTITY_TYPES)[number]

export interface ParsedTodoistUrl {
    entityType: UrlEntityType
    id: string
}

function isUrlEntityType(value: string): value is UrlEntityType {
    return (URL_ENTITY_TYPES as readonly string[]).includes(value)
}

export function parseTodoistUrl(url: string): ParsedTodoistUrl | null {
    const parsed = parseSdkTodoistUrl(url)
    if (!parsed) return null

    // The SDK recognises more kinds of link than the CLI has commands for.
    if (!isUrlEntityType(parsed.type)) return null

    // Workspace-scoped links (such as a workspace filter) have no CLI command.
    if (parsed.workspaceId) return null

    return { entityType: parsed.type, id: parsed.id }
}

const VIEW_TYPES = ['today', 'upcoming'] as const
type ViewType = (typeof VIEW_TYPES)[number]

export type TodoistRoute =
    | { kind: 'entity'; entityType: UrlEntityType; id: string }
    | { kind: 'view'; view: ViewType }

const VIEW_URL_PATTERN = new RegExp(
    `^https?://app\\.todoist\\.com/app/(${VIEW_TYPES.join('|')})(?:[?#]|$)`,
)

export function classifyTodoistUrl(url: string): TodoistRoute | null {
    const parsed = parseTodoistUrl(url)
    if (parsed) return { kind: 'entity', entityType: parsed.entityType, id: parsed.id }

    const viewMatch = url.match(VIEW_URL_PATTERN)
    if (viewMatch) return { kind: 'view', view: viewMatch[1] as ViewType }

    return null
}

export function isIdRef(ref: string): boolean {
    return ref.startsWith('id:')
}

/**
 * Characters a Todoist ID can contain. Refs end up as URL path segments in the
 * SDK, so anything else (`/`, `.`, `?`, `#`, `%`) could address a different
 * endpoint than the one the command meant to call.
 */
const SAFE_ID_PATTERN = /^[A-Za-z0-9_-]+$/
const ID_CHARSET_HINT = 'IDs contain only letters, digits, "-" and "_"'

export function extractId(ref: string): string {
    const id = ref.slice(3)
    if (!SAFE_ID_PATTERN.test(id)) {
        throw new CliError('INVALID_REF', `Invalid ID "${id}".`, [ID_CHARSET_HINT])
    }
    return id
}

export function looksLikeRawId(ref: string): boolean {
    if (!SAFE_ID_PATTERN.test(ref)) return false
    return /^\d+$/.test(ref) || (/[a-zA-Z]/.test(ref) && /\d/.test(ref))
}

/**
 * Whether a by-ID fetch failed because no such entity exists (404), or because
 * the API rejected the ID's shape (400). Either way the ref is not a usable ID.
 * The API proxy in `api/core.ts` wraps some methods' 404s into a generic
 * `NOT_FOUND` `CliError`, so both shapes are accepted.
 */
function isMissingIdError(error: unknown): boolean {
    return (
        isNotFoundError(error) ||
        (error instanceof TodoistRequestError && error.httpStatusCode === 400)
    )
}

/** Whether a by-ID fetch got a 404, raw or as the API wrapper's `NOT_FOUND` error. */
export function isNotFoundError(error: unknown): boolean {
    if (error instanceof CliError) return error.code === 'NOT_FOUND'
    return error instanceof TodoistRequestError && error.httpStatusCode === 404
}

function isMatchingUrlType(
    parsedUrl: ParsedTodoistUrl | null,
    expectedType: string,
): parsedUrl is ParsedTodoistUrl {
    if (!parsedUrl) return false
    if (parsedUrl.entityType !== expectedType) {
        throw new CliError(
            'ENTITY_TYPE_MISMATCH',
            `Expected a ${expectedType} URL, but got a ${parsedUrl.entityType} URL.`,
        )
    }
    return true
}

/**
 * Synchronous ID extraction — validates ref format and returns an ID string
 * without making any API calls. Use for entities where name matching isn't
 * feasible (e.g., comments, reminders) or when only the ID is needed.
 *
 * Returns a `string` ID, not the entity object (contrast with `resolveRef`
 * which returns the full entity `T`).
 *
 * Resolution order:
 *  1. `id:` prefix → extract and return the ID
 *  2. Todoist URL → validate entity type matches, return parsed ID
 *  3. `looksLikeRawId()` → return ref as-is
 *  4. Throw `INVALID_REF` with contextual hints
 *
 * Error hints include "paste a Todoist URL" only for entity types that have
 * web URLs (task, project, label, filter). Other entities (comment, section,
 * reminder) omit the URL hint.
 */
export function lenientIdRef(ref: string, entityName: string): string {
    if (isIdRef(ref)) return extractId(ref)
    const parsedUrl = parseTodoistUrl(ref)
    if (isMatchingUrlType(parsedUrl, entityName)) return parsedUrl.id
    if (looksLikeRawId(ref)) return ref
    const hints = !SAFE_ID_PATTERN.test(ref)
        ? [ID_CHARSET_HINT]
        : [`Use id:xxx format (e.g., id:${ref})`]
    if (URL_ENTITY_TYPES.includes(entityName as UrlEntityType)) {
        hints.push(`Or paste a Todoist URL (e.g., https://app.todoist.com/app/${entityName}/...)`)
    }
    throw new CliError('INVALID_REF', `Invalid ${entityName} reference "${ref}".`, hints)
}

function fuzzyMatchInList<T extends { id: string }>(
    ref: string,
    items: T[],
    getName: (item: T) => string,
    entityType: string,
    context?: string,
): T | null {
    const lower = ref.toLowerCase()
    const suffix = context ? ` ${context}` : ''

    const exact = items.filter((item) => getName(item).toLowerCase() === lower)
    if (exact.length === 1) return exact[0]
    if (exact.length > 1) {
        throw new CliError(
            `AMBIGUOUS_${entityType.toUpperCase()}`,
            `Multiple ${entityType}s match "${ref}" exactly${suffix}:`,
            exact.slice(0, 5).map((item) => `"${getName(item)}" (id:${item.id})`),
        )
    }

    const partial = items.filter((item) => getName(item).toLowerCase().includes(lower))
    if (partial.length === 1) return partial[0]
    if (partial.length > 1) {
        throw new CliError(
            `AMBIGUOUS_${entityType.toUpperCase()}`,
            `Multiple ${entityType}s match "${ref}"${suffix}:`,
            partial.slice(0, 5).map((item) => `"${getName(item)}" (id:${item.id})`),
        )
    }

    return null
}

export function resolveFromList<T extends { id: string }>(
    ref: string,
    items: T[],
    getName: (item: T) => string,
    entityType: string,
    context?: string,
): T {
    const label = entityType.charAt(0).toUpperCase() + entityType.slice(1)
    const suffix = context ? ` ${context}` : ''

    if (isIdRef(ref)) {
        const id = extractId(ref)
        const match = items.find((item) => item.id === id)
        if (match) return match
        throw new CliError(
            `${entityType.toUpperCase()}_NOT_FOUND`,
            `${label} id:${id} not found${suffix}.`,
        )
    }

    if (looksLikeRawId(ref)) {
        const byId = items.find((item) => item.id === ref)
        if (byId) return byId
    }

    const match = fuzzyMatchInList(ref, items, getName, entityType, context)
    if (match) return match

    throw new CliError(
        `${entityType.toUpperCase()}_NOT_FOUND`,
        `${label} "${ref}" not found${suffix}.`,
    )
}

/**
 * Generic resolver for entities that have names. **Private** — do not export.
 * Create entity-specific wrappers (e.g., `resolveTaskRef`, `resolveProjectRef`).
 *
 * @param ref       - User-supplied reference (name, URL, `id:xxx`, or raw ID)
 * @param fetchById - Fetches a single entity by ID
 * @param fetchAll  - Returns candidates for name matching as `{ results: T[] }`.
 *                    Does not have to fetch all items — can be a filtered search
 *                    (e.g., `resolveTaskRef` passes a server-side search query).
 * @param getName   - Extracts the display name from an entity (for matching)
 * @param entityType - Lowercase entity name, used in error codes and messages
 *
 * Resolution order:
 *  1. Empty/blank ref → throw `INVALID_{ENTITY}`
 *  2. Todoist URL → validate type matches, `fetchById` (throws `ENTITY_TYPE_MISMATCH` on mismatch)
 *  3. `id:` prefix → `extractId` → `fetchById`
 *  4. `looksLikeRawId(ref)` → `fetchById` (swallows 404/400, re-throws other errors).
 *     The ID is tried before any name matching, so a bare ID can never resolve
 *     to a different entity whose name happens to contain it.
 *  5. `fetchAll()` → case-insensitive exact match (`===` after `.toLowerCase()`)
 *  6. `fetchAll()` results → case-insensitive substring match (`.includes()`)
 *  7. Throw `{ENTITY}_NOT_FOUND`
 *
 * Ambiguity at step 5 or 6 throws `AMBIGUOUS_{ENTITY}` immediately (no
 * fallthrough) and lists up to 5 candidates with their `id:` values.
 */
async function resolveRef<T extends { id: string }>(
    ref: string,
    fetchById: (id: string) => Promise<T>,
    fetchAll: () => Promise<{ results: T[] }>,
    getName: (item: T) => string,
    entityType: string,
): Promise<T> {
    if (!ref.trim()) {
        throw new CliError(
            `INVALID_${entityType.toUpperCase()}`,
            `${entityType} reference cannot be empty.`,
        )
    }

    const parsedUrl = parseTodoistUrl(ref)
    if (isMatchingUrlType(parsedUrl, entityType)) return fetchById(parsedUrl.id)

    if (isIdRef(ref)) {
        return fetchById(extractId(ref))
    }

    if (looksLikeRawId(ref)) {
        try {
            return await fetchById(ref)
        } catch (error) {
            // Not an ID after all — fall through to name matching
            if (!isMissingIdError(error)) throw error
        }
    }

    const { results } = await fetchAll()
    const lower = ref.toLowerCase()

    const exact = results.filter((item) => getName(item).toLowerCase() === lower)
    if (exact.length === 1) return exact[0]
    if (exact.length > 1) {
        throw new CliError(
            `AMBIGUOUS_${entityType.toUpperCase()}`,
            `Multiple ${entityType}s match "${ref}" exactly:`,
            exact.slice(0, 5).map((item) => `"${getName(item)}" (id:${item.id})`),
        )
    }

    const partial = results.filter((item) => getName(item).toLowerCase().includes(lower))
    if (partial.length === 1) return partial[0]
    if (partial.length > 1) {
        throw new CliError(
            `AMBIGUOUS_${entityType.toUpperCase()}`,
            `Multiple ${entityType}s match "${ref}":`,
            partial.slice(0, 5).map((item) => `"${getName(item)}" (id:${item.id})`),
        )
    }

    throw new CliError(`${entityType.toUpperCase()}_NOT_FOUND`, `${entityType} "${ref}" not found.`)
}

/**
 * A current Todoist ID: 16 letters and digits, at least one a letter. Older
 * numeric IDs can repeat across kinds of object, so they name no kind alone.
 */
const CURRENT_ID_PATTERN = /^(?=\d*[A-Za-z])[A-Za-z0-9]{16}$/

export type IdKind = 'task' | 'project' | 'section' | 'comment'

const ID_KINDS: readonly IdKind[] = ['task', 'project', 'section', 'comment']

const FETCH_BY_KIND: Record<IdKind, (api: TodoistApi, id: string) => Promise<unknown>> = {
    task: (api, id) => api.getTask(id),
    project: (api, id) => api.getProject(id),
    section: (api, id) => api.getSection(id),
    comment: (api, id) => api.getComment(id),
}

export function isCurrentId(id: string): boolean {
    return CURRENT_ID_PATTERN.test(id)
}

/**
 * Which of `kinds` a current ID names, looked up one kind at a time, so a task
 * costs one request. Tasks, projects, sections and comments share one ID
 * space, so at most one matches. A workspace project the user hasn't joined is
 * looked for last, since that lookup downloads the whole project. Only a 404
 * counts as a miss: any other failure is thrown.
 */
export async function findIdKind(
    api: TodoistApi,
    id: string,
    kinds: readonly IdKind[] = ID_KINDS,
): Promise<IdKind | undefined> {
    for (const kind of kinds) {
        try {
            await FETCH_BY_KIND[kind](api, id)
            return kind
        } catch (error) {
            if (!isNotFoundError(error)) throw error
        }
    }
    if (kinds.includes('project') && (await getFullProjectRecord(api, id))) return 'project'
    return undefined
}

/** The hint for a current ID that names another kind of object than `expected`, if it does. */
async function idKindHint(
    api: TodoistApi,
    ref: string,
    expected: IdKind,
): Promise<string | undefined> {
    const id = isIdRef(ref) ? extractId(ref) : ref
    if (!isCurrentId(id)) return undefined
    const kind = await findIdKind(
        api,
        id,
        ID_KINDS.filter((other) => other !== expected),
    )
    if (!kind) return undefined
    const view = kind === 'section' ? '' : `: td ${kind} view id:${id}`
    return `${id} is the ID of a ${kind}, not a ${expected}${view}`
}

/**
 * Runs `resolve`, and when it finds no `expected` for a current ID, says which
 * other kind of object the ID names: IDs are easily passed to the wrong command.
 */
export async function withIdKindHint<T>(
    api: TodoistApi,
    ref: string,
    expected: IdKind,
    resolve: () => Promise<T>,
): Promise<T> {
    try {
        return await resolve()
    } catch (error) {
        const missing =
            isNotFoundError(error) ||
            (error instanceof CliError && error.code === `${expected.toUpperCase()}_NOT_FOUND`)
        if (!missing) throw error
        // The hint is extra: if looking for it fails (a rate limit, say), report the original error.
        const hint = await idKindHint(api, ref, expected).catch(() => undefined)
        if (!hint) throw error
        if (error instanceof CliError) {
            throw new CliError(
                error.code,
                error.message,
                [...(error.hints ?? []), hint],
                error.type,
            )
        }
        throw new CliError('NOT_FOUND', error instanceof Error ? error.message : String(error), [
            hint,
        ])
    }
}

export async function resolveTaskRef(api: TodoistApi, ref: string): Promise<Task> {
    return withIdKindHint(api, ref, 'task', () => findTaskRef(api, ref))
}

function findTaskRef(api: TodoistApi, ref: string): Promise<Task> {
    return resolveRef(
        ref,
        (id) => api.getTask(id),
        () =>
            paginate(
                (cursor, limit) =>
                    api.getTasksByFilter({
                        query: `search: ${escapeFilterToken(ref)}`,
                        cursor: cursor ?? undefined,
                        limit,
                    }),
                { limit: 5 },
            ),
        (t) => t.content,
        'task',
    )
}

export type ResolveProjectOptions = {
    /**
     * Also resolve, by ID or URL, a workspace project the user can open but
     * hasn't joined. Only for commands that read: writing to a project still
     * needs membership. Names still match joined projects only.
     */
    includeUnjoined?: boolean
}

export async function resolveProjectRef(
    api: TodoistApi,
    ref: string,
    options: ResolveProjectOptions = {},
): Promise<Project> {
    return withIdKindHint(api, ref, 'project', () => findProjectRef(api, ref, options))
}

function findProjectRef(
    api: TodoistApi,
    ref: string,
    options: ResolveProjectOptions,
): Promise<Project> {
    return resolveRef(
        ref,
        (id) =>
            options.includeUnjoined ? getProjectIncludingUnjoined(api, id) : api.getProject(id),
        () => api.getProjects(),
        (p) => p.name,
        'project',
    )
}

/**
 * Fetches a project by ID, including a workspace project the user can open in
 * the app but hasn't joined. `getProject` answers 404 for those, while the
 * full-data endpoint returns them, so a 404 falls back to it. A project that
 * endpoint can't return either keeps `getProject`'s 404.
 *
 * Only for commands that read. The fallback also downloads the project's tasks,
 * sections and comments, so it only runs after a 404.
 */
export async function getProjectIncludingUnjoined(api: TodoistApi, id: string): Promise<Project> {
    try {
        return await api.getProject(id)
    } catch (error) {
        if (!isNotFoundError(error)) throw error
        const project = await getFullProjectRecord(api, id)
        if (!project) throw error
        return project
    }
}

/** Whether this is the user's Inbox. */
export function isInboxProject(project: Project): boolean {
    return 'inboxProject' in project && project.inboxProject === true
}

/** Whether this is a workspace project the user hasn't joined (its `role` is `null`). */
export function isUnjoinedProject(project: Project): boolean {
    return isWorkspaceProject(project) && project.role === null
}

async function getFullProjectRecord(api: TodoistApi, id: string): Promise<Project | null> {
    try {
        return (await api.getFullProject(id)).project
    } catch (error) {
        if (isNotFoundError(error)) return null
        throw error
    }
}

/**
 * App IDs are pure-numeric strings (the apps endpoint 400s on alphanumeric IDs
 * — unlike most entities, where IDs can mix letters and digits). So we can't
 * use the generic `resolveRef`'s `looksLikeRawId` fallback, which would
 * happily try `getApp('abc123')` and surface a confusing 400.
 *
 * Always returns `AppWithUserCount` — the only caller (`apps view`) wants the
 * detail record, and folding the guarantee in here avoids a redundant fetch
 * on the id and raw-numeric paths (which already return the detail shape).
 *
 * Resolution order:
 *  1. `id:N` prefix → `getApp(N)` directly
 *  2. Pure-numeric ref → `getApp(ref)` directly (skip the listing roundtrip)
 *  3. Otherwise → `getApps()` then exact / substring match on `displayName`
 *     via the in-memory `resolveFromList`, then `getApp(matchedId)` to
 *     enrich with `userCount`
 */
export async function resolveAppRef(api: TodoistApi, ref: string): Promise<AppWithUserCount> {
    if (!ref.trim()) {
        throw new CliError('INVALID_APP', 'app reference cannot be empty.')
    }

    // Both `id:N` and a pure-numeric ref are direct id-bearing forms — share
    // a single fetch + friendly-404 path so both surface APP_NOT_FOUND on miss
    // (rather than `id:9999` falling through to the generic NOT_FOUND).
    const explicitId = isIdRef(ref) ? extractId(ref) : null
    const idToFetch = explicitId ?? (/^\d+$/.test(ref) ? ref : null)

    if (idToFetch !== null) {
        try {
            return await api.getApp(idToFetch)
        } catch (error) {
            // The api Proxy in core.ts already wraps TodoistRequestError into a
            // generic CliError('NOT_FOUND', …). Catch both shapes so the
            // user-facing error names the entity (App "…" not found) instead
            // of the raw HTTP message.
            if (error instanceof CliError && error.code === 'NOT_FOUND') {
                throw new CliError('APP_NOT_FOUND', `App "${ref}" not found.`)
            }
            if (error instanceof TodoistRequestError && error.httpStatusCode === 404) {
                throw new CliError('APP_NOT_FOUND', `App "${ref}" not found.`)
            }
            throw error
        }
    }

    const apps = await api.getApps()
    const matched = resolveFromList(ref, apps, (a) => a.displayName, 'app')
    return api.getApp(matched.id)
}

export async function resolveProjectId(
    api: TodoistApi,
    ref: string,
    options: ResolveProjectOptions = {},
): Promise<string> {
    const project = await resolveProjectRef(api, ref, options)
    return project.id
}

export async function resolveSectionId(
    api: TodoistApi,
    ref: string,
    projectId: string,
): Promise<string> {
    const { results: sections } = await api.getSections({ projectId })
    const section = resolveFromList(ref, sections, (s) => s.name, 'section', 'in project')
    return section.id
}

/**
 * The section a ref names, with its project. A name is looked up in
 * `projectId`, which it needs; an ID is fetched, and must be in `projectId`
 * when one is given.
 */
export async function resolveSectionRef(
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
    const section = await api.getSection(id)
    if (projectId && section.projectId !== projectId) {
        throw new CliError('SECTION_NOT_FOUND', `Section id:${id} is not in that project.`)
    }
    return section
}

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

export async function resolveParentTaskId(
    api: TodoistApi,
    ref: string,
    projectId: string,
    sectionId?: string,
): Promise<string> {
    const parsedUrl = parseTodoistUrl(ref)
    if (isMatchingUrlType(parsedUrl, 'task')) return parsedUrl.id

    if (isIdRef(ref)) {
        return extractId(ref)
    }

    // Fetch an ID-shaped ref by ID before any name matching, as `resolveRef`
    // does, so it can never resolve to a task whose title contains the ID.
    if (looksLikeRawId(ref)) {
        try {
            return (await api.getTask(ref)).id
        } catch (error) {
            if (!isMissingIdError(error)) throw error
        }
    }

    if (sectionId) {
        const { results: sectionTasks } = await api.getTasks({ sectionId })
        const match = fuzzyMatchInList(ref, sectionTasks, (t) => t.content, 'task', 'in section')
        if (match) return match.id
    }

    const { results: projectTasks } = await api.getTasks({ projectId })
    const match = fuzzyMatchInList(ref, projectTasks, (t) => t.content, 'task', 'in project')
    if (match) return match.id

    throw new CliError('PARENT_NOT_FOUND', `Parent task "${ref}" not found in project.`)
}

/**
 * Resolve a workspace ref, falling back to the default configured via
 * `td workspace use` when the caller doesn't pass one. Throws
 * WORKSPACE_REQUIRED with actionable hints if neither is available.
 */
export async function resolveWorkspaceRef(ref?: string): Promise<Workspace> {
    const effectiveRef = ref ?? (await readDefaultWorkspaceRef())
    if (!effectiveRef) {
        throw new CliError(
            'WORKSPACE_REQUIRED',
            'No workspace specified and no default workspace is set.',
            [
                'Pass a workspace ref, e.g. `td workspace view "My WS"`',
                'Or set a default with `td workspace use <ref>`',
            ],
        )
    }
    const workspaces = await fetchWorkspaces()
    return resolveFromList(effectiveRef, workspaces, (w) => w.name, 'workspace')
}

/**
 * Return the stored default workspace as a ref string (`id:xxx`) if one is
 * configured, else undefined. Shared by callers that need to distinguish
 * "default available" from "no default" instead of letting
 * `resolveWorkspaceRef` throw — e.g. folder commands with their own
 * single-workspace fallback.
 */
export async function readDefaultWorkspaceRef(): Promise<string | undefined> {
    const savedId = (await readConfig()).workspace?.defaultWorkspace
    return savedId ? `id:${savedId}` : undefined
}

export async function resolveFolderRef(ref: string, workspaceId: string): Promise<WorkspaceFolder> {
    const allFolders = await fetchWorkspaceFolders()
    const folders = allFolders.filter((f) => f.workspaceId === workspaceId)
    return resolveFromList(ref, folders, (f) => f.name, 'folder', 'in workspace')
}
