import {
    createCommand,
    PersonalProject,
    Section,
    Task,
    TodoistApi,
    TodoistRequestError,
    TodoistSyncError,
    toIntlTimeZone,
    User,
    WorkspaceProject,
    type DueDate,
} from '@todoist/sdk'
import { buildReloginCommand } from '../auth-flags.js'
import { getAuthMetadata, resolveActiveUser } from '../auth.js'
import { moveInstantToDay } from '../dates.js'
import { CliError, SyncCommandError } from '../errors.js'
import {
    PROJECT_HEALTH_PLAN,
    PROJECT_INSIGHTS_PLAN,
    personalProjectHealthError,
} from '../insights.js'
import { type AdditionalScopeFlag, oauthScopeFor } from '../oauth-scopes.js'
import { ensureWriteAllowed, isMutatingApiMethod, isMutatingSyncPayload } from '../permissions.js'
import { getProgressTracker } from '../progress.js'
import { PROJECT_LIMIT_HINT } from '../project-limit.js'
import { withSpinner } from '../spinner.js'
import { createTrackedFetch } from '../usage-tracking.js'
import { createRefreshingFetch } from './refreshing-fetch.js'

let apiClient: TodoistApi | null = null

/**
 * Why the refresh after a 401 failed. The SDK turns a 401 into its own error
 * with nothing but the status, so `toCliError` reports this reason instead,
 * a rejected refresh token, say, rather than a bare 401. Once a refresh has
 * failed, the client doesn't try another for the same token
 * (`createRefreshingFetch`), so this stays the reason for every later 401.
 */
let refreshFailure: unknown

/** Loaded on first use: accounts whose tokens never expire never need it. */
async function replaceRejected(userId: string, rejectedToken: string): Promise<string> {
    const { replaceRejectedToken } = await import('../auth-refresh.js')
    return replaceRejectedToken(userId, rejectedToken)
}

// Mapping of API method names to user-friendly spinner messages
const API_SPINNER_MESSAGES: Record<string, { text: string; color?: 'blue' | 'green' | 'yellow' }> =
    {
        getUser: { text: 'Checking authentication...', color: 'blue' },
        getTasks: { text: 'Loading tasks...', color: 'blue' },
        getProjects: { text: 'Loading projects...', color: 'blue' },
        searchProjects: { text: 'Searching projects...', color: 'blue' },
        getArchivedProjects: { text: 'Loading archived projects...', color: 'blue' },
        getLabels: { text: 'Loading labels...', color: 'blue' },
        getSharedLabels: { text: 'Loading shared labels...', color: 'blue' },
        searchLabels: { text: 'Searching labels...', color: 'blue' },
        renameSharedLabel: { text: 'Renaming shared label...', color: 'yellow' },
        removeSharedLabel: { text: 'Removing shared label...', color: 'yellow' },
        getSections: { text: 'Loading sections...', color: 'blue' },
        searchSections: { text: 'Searching sections...', color: 'blue' },
        getArchivedSections: { text: 'Loading archived sections...', color: 'blue' },
        getComments: { text: 'Loading comments...', color: 'blue' },
        addTask: { text: 'Creating task...', color: 'green' },
        updateTask: { text: 'Updating task...', color: 'yellow' },
        closeTask: { text: 'Completing task...', color: 'green' },
        reopenTask: { text: 'Reopening task...', color: 'yellow' },
        deleteTask: { text: 'Deleting task...', color: 'yellow' },
        addProject: { text: 'Creating project...', color: 'green' },
        updateProject: { text: 'Updating project...', color: 'yellow' },
        deleteProject: { text: 'Deleting project...', color: 'yellow' },
        addLabel: { text: 'Creating label...', color: 'green' },
        updateLabel: { text: 'Updating label...', color: 'yellow' },
        deleteLabel: { text: 'Deleting label...', color: 'yellow' },
        addSection: { text: 'Creating section...', color: 'green' },
        updateSection: { text: 'Updating section...', color: 'yellow' },
        deleteSection: { text: 'Deleting section...', color: 'yellow' },
        quickAddTask: { text: 'Adding task...', color: 'green' },
        getTasksByFilter: { text: 'Loading tasks...', color: 'blue' },
        moveProjectToWorkspace: { text: 'Moving project to workspace...', color: 'yellow' },
        moveProjectToPersonal: { text: 'Moving project to personal...', color: 'yellow' },
        getArchivedProjectsCount: { text: 'Counting archived projects...', color: 'blue' },
        getPersonalProjectCapacity: { text: 'Checking project limit...', color: 'blue' },
        getProjectPermissions: { text: 'Loading permissions...', color: 'blue' },
        getFullProject: { text: 'Loading project...', color: 'blue' },
        joinProject: { text: 'Joining project...', color: 'green' },
        archiveSection: { text: 'Archiving section...', color: 'yellow' },
        unarchiveSection: { text: 'Unarchiving section...', color: 'yellow' },
        sync: { text: 'Syncing...', color: 'blue' },
        uploadFile: { text: 'Uploading file...', color: 'blue' },
        viewAttachment: { text: 'Fetching attachment...', color: 'blue' },
        getProductivityStats: { text: 'Loading stats...', color: 'blue' },
        getWorkspace: { text: 'Loading workspace...', color: 'blue' },
        getWorkspaceActiveProjects: { text: 'Loading workspace projects...', color: 'blue' },
        getWorkspaceArchivedProjects: { text: 'Loading archived projects...', color: 'blue' },
        getProjectActivityStats: { text: 'Loading activity stats...', color: 'blue' },
        getProjectHealth: { text: 'Loading project health...', color: 'blue' },
        getProjectProgress: { text: 'Loading project progress...', color: 'blue' },
        getWorkspaceInsights: { text: 'Loading workspace insights...', color: 'blue' },
        getWorkspaceUserTasks: { text: 'Loading workspace user tasks...', color: 'blue' },
        getWorkspaceMembersActivity: {
            text: 'Loading workspace members activity...',
            color: 'blue',
        },
        addWorkspace: { text: 'Creating workspace...', color: 'green' },
        updateWorkspace: { text: 'Updating workspace...', color: 'yellow' },
        deleteWorkspace: { text: 'Deleting workspace...', color: 'yellow' },
        analyzeProjectHealth: { text: 'Analyzing project health...', color: 'green' },
        exportProjectAsCsv: { text: 'Exporting project as CSV...', color: 'blue' },
        exportTemplateAsUrl: { text: 'Exporting template URL...', color: 'blue' },
        addProjectFromCsv: { text: 'Creating project from CSV...', color: 'green' },
        addProjectFromTemplateId: { text: 'Creating project from template...', color: 'green' },
        importCsvIntoProject: { text: 'Importing CSV...', color: 'green' },
        importTemplateFromId: { text: 'Importing template...', color: 'green' },
        saveProjectAsTemplate: { text: 'Saving template...', color: 'green' },
        addTemplate: { text: 'Saving template...', color: 'green' },
        deleteTemplate: { text: 'Deleting template...', color: 'yellow' },
        getTemplates: { text: 'Loading templates...', color: 'blue' },
        getTemplate: { text: 'Loading template...', color: 'blue' },
        getTemplateContent: { text: 'Loading template...', color: 'blue' },
        updateTemplate: { text: 'Updating template...', color: 'yellow' },
        getCompletedTasksByCompletionDate: { text: 'Loading completed tasks...', color: 'blue' },
        searchCompletedTasks: { text: 'Searching completed tasks...', color: 'blue' },
        getReminders: { text: 'Loading reminders...', color: 'blue' },
        getReminder: { text: 'Loading reminder...', color: 'blue' },
        getLocationReminders: { text: 'Loading location reminders...', color: 'blue' },
        getLocationReminder: { text: 'Loading location reminder...', color: 'blue' },
        addLocationReminder: { text: 'Creating location reminder...', color: 'green' },
        updateLocationReminder: { text: 'Updating location reminder...', color: 'yellow' },
        deleteLocationReminder: { text: 'Deleting location reminder...', color: 'yellow' },
        // Backups
        getBackups: { text: 'Loading backups...', color: 'blue' },
        downloadBackup: { text: 'Downloading backup...', color: 'blue' },
        // Apps — all the per-app detail methods share the same 'Loading app...'
        // label so the concurrent enrichment batch in `td apps view` reads as a
        // single spinner rather than several labels flashing past.
        getApps: { text: 'Loading apps...', color: 'blue' },
        getApp: { text: 'Loading app...', color: 'blue' },
        getAppSecrets: { text: 'Loading app...', color: 'blue' },
        getAppVerificationToken: { text: 'Loading app...', color: 'blue' },
        getAppTestToken: { text: 'Loading app...', color: 'blue' },
        getAppDistributionToken: { text: 'Loading app...', color: 'blue' },
        getAppWebhook: { text: 'Loading app...', color: 'blue' },
        getUiExtensionsForApp: { text: 'Loading app...', color: 'blue' },
        updateApp: { text: 'Updating app...', color: 'yellow' },
        uploadAppIcon: { text: 'Uploading app icon...', color: 'yellow' },
        deleteApp: { text: 'Deleting app...', color: 'yellow' },
        resetAppClientSecret: { text: 'Resetting client secret...', color: 'yellow' },
        resetAppVerificationToken: { text: 'Resetting verification token...', color: 'yellow' },
        // Billing — all billing reads share one label so a command that also
        // fetches the user (for locale) reads as a single spinner.
        getSubscriptionInfo: { text: 'Loading billing...', color: 'blue' },
        getProPlanDetails: { text: 'Loading billing...', color: 'blue' },
        getPrices: { text: 'Loading billing...', color: 'blue' },
        getPricing: { text: 'Loading billing...', color: 'blue' },
        // Folders
        getFolders: { text: 'Loading folders...', color: 'blue' },
        getFolder: { text: 'Loading folder...', color: 'blue' },
        addFolder: { text: 'Creating folder...', color: 'green' },
        updateFolder: { text: 'Updating folder...', color: 'yellow' },
        deleteFolder: { text: 'Deleting folder...', color: 'yellow' },
        // Filters
        deleteFilter: { text: 'Deleting filter...', color: 'yellow' },
    }

function createSpinnerWrappedApi(api: TodoistApi): TodoistApi {
    return new Proxy(api, {
        get(target, property, receiver) {
            const originalMethod = Reflect.get(target, property, receiver)

            if (typeof originalMethod !== 'function' || typeof property !== 'string') {
                return originalMethod
            }

            const spinnerConfig = API_SPINNER_MESSAGES[property]
            const needsPermissionCheck = property === 'sync' || isMutatingApiMethod(property)

            if (!spinnerConfig && !needsPermissionCheck) {
                return originalMethod
            }

            return async <T extends unknown[]>(...args: T) => {
                const isMutating =
                    (property === 'sync' && isMutatingSyncPayload(args)) ||
                    (property !== 'sync' && isMutatingApiMethod(property))

                if (isMutating) {
                    await ensureWriteAllowed()
                }

                const progressTracker = getProgressTracker()

                let cursor: string | null = null
                if (args.length > 0 && typeof args[0] === 'object' && args[0] !== null) {
                    const options = args[0] as Record<string, unknown>
                    if ('cursor' in options && typeof options.cursor === 'string') {
                        cursor = options.cursor
                    }
                }

                if (progressTracker.isEnabled()) {
                    progressTracker.emitApiCall(property, cursor)
                }

                const callApi = async () => {
                    const response = await originalMethod.apply(target, args)
                    if (progressTracker.isEnabled()) {
                        analyzeAndEmitApiResponse(progressTracker, response)
                    }
                    return response
                }

                try {
                    if (spinnerConfig) {
                        return await withSpinner(spinnerConfig, callApi)
                    }
                    return await callApi()
                } catch (error) {
                    if (progressTracker.isEnabled()) {
                        progressTracker.emitError(
                            (error as Error).name || 'API_ERROR',
                            (error as Error).message,
                        )
                    }
                    throw await wrapApiError(error, property)
                }
            }
        },
    })
}

function getErrorTag(error: TodoistRequestError): unknown {
    // A failed Sync command's `responseData` is only its `error_extra`; the tag
    // sits on the command's entry in `syncStatus`.
    if (error instanceof TodoistSyncError) {
        const failure = Object.values(error.syncStatus).find((status) => status !== 'ok')
        return typeof failure === 'object' ? failure.errorTag : undefined
    }
    const data = error.responseData
    if (typeof data !== 'object' || data === null) return undefined
    return (data as { error_tag?: unknown }).error_tag
}

function isInsufficientScopeError(error: TodoistRequestError): boolean {
    return error.httpStatusCode === 403 && getErrorTag(error) === 'AUTH_INSUFFICIENT_TOKEN_SCOPE'
}

/**
 * Group SDK methods by the opt-in OAuth scope they require, so a 403
 * `AUTH_INSUFFICIENT_TOKEN_SCOPE` can surface a *command-specific* remediation
 * hint instead of a generic "re-auth" line. Add new methods here as scope-
 * gated SDK surface lands.
 *
 * Methods not listed fall back to the standard remediation — appropriate for
 * endpoints gated by scopes that are part of the standard grant. The raw
 * OAuth scope string and user-facing flag name both come from the
 * `ADDITIONAL_SCOPES` registry via `oauthScopeFor`, so this table is the
 * single place that needs changes when wiring a new scope-gated method.
 */
const METHOD_REQUIRED_FLAG: Record<string, AdditionalScopeFlag> = {
    getApps: 'app-management',
    getApp: 'app-management',
    getAppSecrets: 'app-management',
    getAppVerificationToken: 'app-management',
    getAppTestToken: 'app-management',
    getAppDistributionToken: 'app-management',
    getAppWebhook: 'app-management',
    getUiExtensionsForApp: 'app-management',
    updateApp: 'app-management',
    uploadAppIcon: 'app-management',
    deleteApp: 'app-management',
    resetAppClientSecret: 'app-management',
    resetAppVerificationToken: 'app-management',
    getBackups: 'backups',
    downloadBackup: 'backups',
    getSubscriptionInfo: 'billing',
    getProPlanDetails: 'billing',
    getPrices: 'billing',
    getPricing: 'billing',
}

const STANDARD_REMEDIATION =
    'Re-authenticate with `td auth login` (or `td auth login --read-only`) to refresh your token with the standard scopes.'

const FILTER_QUERY_HINTS = [
    'Join conditions with & (and), | (or) and ! (not), never the words AND, OR or NOT, and close every parenthesis',
    'Name a project with # and a label with @, as in "#Inbox" or "@urgent"',
    'Filters find active tasks only: use td completed list for finished ones',
]

const PREMIUM_HINT =
    'This needs a paid Todoist plan. Upgrade, or leave out the option that needs it.'

/** What each insights method needs, by SDK method name. */
const INSIGHTS_PLAN_HINTS: Record<string, string> = {
    getProjectHealth: PROJECT_HEALTH_PLAN,
    analyzeProjectHealth: PROJECT_HEALTH_PLAN,
    getProjectProgress: PROJECT_INSIGHTS_PLAN,
    getProjectActivityStats: PROJECT_INSIGHTS_PLAN,
    getWorkspaceInsights: 'Workspace insights need a Business plan',
}

/**
 * Project insights refuse a personal project for health, a plan without them,
 * and a project with them turned off, none of which is a token problem.
 * `FORBIDDEN` also covers a disabled feature and a non-member, so the plan
 * refusal is matched on the API's explanation too.
 */
function explainInsightsRefusal(
    error: TodoistRequestError,
    methodName: string | undefined,
): CliError | undefined {
    const planHint = methodName ? INSIGHTS_PLAN_HINTS[methodName] : undefined
    if (!planHint) return undefined
    const status = error.httpStatusCode
    const tag = getErrorTag(error)
    const message = describeRequestError(error)
    if (status === 400 && /only available for workspace projects/i.test(message)) {
        return personalProjectHealthError()
    }
    if (
        status === 403 &&
        tag === 'FORBIDDEN' &&
        /not available on your current plan/i.test(message)
    ) {
        return new CliError('PREMIUM_REQUIRED', message, [planHint])
    }
    if (status === 403 && tag === 'PROJECT_INSIGHTS_NOT_ENABLED') {
        return new CliError(
            'INSIGHTS_UNAVAILABLE',
            'Project insights are turned off for this project.',
            ["Turn them on in the project's settings in Todoist, then try again"],
        )
    }
    return undefined
}

/** Longer than any real limit: a delay past it is a malformed response. */
const MAX_RATE_LIMIT_SECONDS = 86_400

/** The wait a rate-limited request was given, when the API sent a usable one. */
function retryAfterSeconds(error: TodoistRequestError): number | undefined {
    const data = error.responseData
    if (typeof data !== 'object' || data === null) return undefined
    const { error_extra: extra, retry_after: topLevel } = data as {
        error_extra?: { retry_after?: unknown }
        retry_after?: unknown
    }
    const value = extra?.retry_after ?? topLevel
    const seconds =
        typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')
            ? Number(value)
            : Number.NaN
    return Number.isFinite(seconds) && seconds >= 0 && seconds <= MAX_RATE_LIMIT_SECONDS
        ? Math.max(1, Math.ceil(seconds))
        : undefined
}

/**
 * Every Todoist REST endpoint draws on one quota per account, so once it runs
 * out most other commands fail too until it refills, and a retry only adds
 * another failure. The time is rounded up to the minute, so it is never
 * before the limit lifts.
 */
function rateLimitHint(seconds: number | undefined): string {
    const advice = "Don't retry before then: most td commands share this limit"
    if (seconds === undefined) {
        return `Todoist is rate limiting this account for a few minutes. ${advice}`
    }
    const lifts = new Date(Math.ceil((Date.now() + seconds * 1000) / 60_000) * 60_000)
    const liftsDay = lifts.toISOString().slice(0, 10)
    const onDay = liftsDay === new Date().toISOString().slice(0, 10) ? '' : ` on ${liftsDay}`
    const clock = `${lifts.toISOString().slice(11, 16)} UTC${onDay}`
    const wait =
        seconds < 90
            ? `${seconds} second${seconds === 1 ? '' : 's'}`
            : `about ${Math.ceil(seconds / 60)} minutes`
    return `Todoist is rate limiting this account for ${wait}, until ${clock}. ${advice}`
}

/**
 * The API's message with its reason attached. A REST error's `responseData` is
 * the whole error body; a failed Sync command's is only that command's
 * `error_extra`, with the message already on the error.
 */
function describeRequestError(error: TodoistRequestError): string {
    const data = error.responseData
    if (error instanceof TodoistSyncError) return withReason(error.message, data)
    if (typeof data === 'string') return data
    if (typeof data !== 'object' || data === null) return error.message
    const { error: message, error_extra } = data as { error?: unknown; error_extra?: unknown }
    return typeof message === 'string' ? withReason(message, error_extra) : error.message
}

// The top-level `error` is generic ("Invalid argument value", "Premium only
// feature"); the actual reason lives in `error_extra`.
function withReason(message: string, extra: unknown): string {
    const reasons = extractReasons(extra)
    return reasons.length > 0 ? `${message} — ${reasons.join('; ')}` : message
}

function extractReasons(extra: unknown): string[] {
    if (typeof extra !== 'object' || extra === null) return []
    const { error_fields, explanation, expected } = extra as {
        error_fields?: unknown
        explanation?: unknown
        expected?: unknown
    }
    if (Array.isArray(error_fields)) {
        return error_fields.flatMap((entry: unknown) => {
            if (typeof entry !== 'object' || entry === null) return []
            const { field, error } = entry as { field?: unknown; error?: unknown }
            if (typeof error !== 'string') return []
            return [typeof field === 'string' ? `${field}: ${error}` : error]
        })
    }
    return [explanation, expected].filter((reason) => typeof reason === 'string')
}

async function getScopeRemediation(methodName: string | undefined): Promise<string> {
    const requiredFlag = methodName ? METHOD_REQUIRED_FLAG[methodName] : undefined
    if (!requiredFlag) {
        return STANDARD_REMEDIATION
    }
    const metadata = await getAuthMetadata()
    const command = buildReloginCommand(metadata, requiredFlag)
    const scope = oauthScopeFor(requiredFlag, metadata.authMode === 'read-only')
    return `This command requires the ${scope} scope. Re-run \`${command}\` to grant it.`
}

export async function wrapApiError(error: unknown, methodName?: string): Promise<Error> {
    const wrapped = await toCliError(error, methodName)
    if (error instanceof TodoistSyncError && wrapped instanceof CliError) {
        return new SyncCommandError(wrapped, error.syncStatus, error.tempIdMapping)
    }
    return wrapped
}

async function toCliError(error: unknown, methodName?: string): Promise<Error> {
    if (error instanceof CliError) return error
    if (error instanceof TodoistRequestError) {
        const status = error.httpStatusCode
        if (status === 403 && isInsufficientScopeError(error)) {
            return new CliError(
                'MISSING_SCOPE',
                'Your token is missing the OAuth scope required for this command.',
                [await getScopeRemediation(methodName)],
            )
        }
        // The API's own limit check sits a couple of projects above the plan limit, so
        // this is only reached when a project was added between our check and the write.
        if (status === 403 && getErrorTag(error) === 'MAX_PROJECTS_LIMIT_REACHED') {
            return new CliError(
                'PROJECT_LIMIT_REACHED',
                'You have reached the limit of active personal projects on your plan.',
                [PROJECT_LIMIT_HINT],
            )
        }
        const insightsRefusal = explainInsightsRefusal(error, methodName)
        if (insightsRefusal) return insightsRefusal
        if (status === 403 && getErrorTag(error) === 'PREMIUM_ONLY') {
            return new CliError('PREMIUM_REQUIRED', describeRequestError(error), [PREMIUM_HINT])
        }
        if (status === 401 && refreshFailure instanceof Error) {
            // Still AUTH_ERROR, which callers that classify a refused request
            // by code rely on (`task add-many`), with the refresh's reason.
            const transient =
                (refreshFailure as { code?: unknown }).code === 'AUTH_REFRESH_TRANSIENT'
            return new CliError('AUTH_ERROR', refreshFailure.message, [
                transient ? 'Try again' : 'Run: td auth login',
            ])
        }
        if (status === 401 || status === 403) {
            return new CliError('AUTH_ERROR', error.message, [
                'Check your API token: td auth status',
            ])
        }
        if (status === 404) {
            return new CliError('NOT_FOUND', error.message)
        }
        if (getErrorTag(error) === 'INVALID_SEARCH_QUERY') {
            return new CliError(
                'INVALID_FILTER_QUERY',
                describeRequestError(error) || error.message,
                FILTER_QUERY_HINTS,
            )
        }
        if (status === 429) {
            return new CliError('RATE_LIMITED', error.message, [
                rateLimitHint(retryAfterSeconds(error)),
            ])
        }
        return new CliError('API_ERROR', describeRequestError(error) || error.message)
    }
    return error instanceof Error ? error : new Error(String(error))
}

function analyzeAndEmitApiResponse(
    progressTracker: ReturnType<typeof getProgressTracker>,
    response: unknown,
): void {
    // For paginated responses, extract metadata
    if (response && typeof response === 'object' && response !== null) {
        const resp = response as Record<string, unknown>

        // Check if it's a paginated response with results or items array
        const items =
            'results' in resp && Array.isArray(resp.results)
                ? resp.results
                : 'items' in resp && Array.isArray(resp.items)
                  ? resp.items
                  : null
        if (items) {
            progressTracker.emitApiResponse(
                items.length,
                Boolean(resp.nextCursor),
                typeof resp.nextCursor === 'string' ? resp.nextCursor : null,
            )
            return
        }

        // For array responses (legacy or simple lists)
        if (Array.isArray(response)) {
            progressTracker.emitApiResponse(response.length, false, null)
            return
        }
    }

    // For other responses, emit minimal info
    progressTracker.emitApiResponse(1, false, null)
}

export function createApiForToken(
    token: string,
    options: { refresh?: (rejectedToken: string) => Promise<string> } = {},
): TodoistApi {
    const trackedFetch = createTrackedFetch()
    const customFetch = options.refresh
        ? createRefreshingFetch({
              fetch: trackedFetch,
              token,
              refresh: options.refresh,
              onRefreshFailed: (error) => {
                  refreshFailure = error
              },
          })
        : trackedFetch
    const rawApi = new TodoistApi(token, { customFetch })
    return createSpinnerWrappedApi(rawApi)
}

export async function getApi(): Promise<TodoistApi> {
    if (!apiClient) {
        const resolved = await resolveActiveUser()
        apiClient = createApiForToken(
            resolved.token,
            resolved.canRefresh
                ? { refresh: (rejectedToken) => replaceRejected(resolved.id, rejectedToken) }
                : {},
        )
        // Seed the user-id cache from config when known so callers like
        // `getCurrentUserId` don't pay an extra `api.getUser()` round trip.
        if (resolved.id && resolved.id !== 'env' && resolved.id !== 'legacy') {
            currentUserIdCache = resolved.id
        }
    }
    return apiClient
}

export type Project = PersonalProject | WorkspaceProject

let currentUserIdCache: string | null = null

export async function getCurrentUserId(): Promise<string> {
    if (currentUserIdCache) return currentUserIdCache
    // Shares the one `getUser` with the account's time zone and language.
    const user = await getAccountUser()
    currentUserIdCache = user.id
    return currentUserIdCache
}

export function clearCurrentUserCache(): void {
    currentUserIdCache = null
    accountTimezoneCache = null
    accountUserPromise = null
}

/** What `getUser` actually returns, which is wider than the exported `User`. */
type AccountUser = Awaited<ReturnType<TodoistApi['getUser']>>

let accountUserPromise: Promise<AccountUser> | null = null

/**
 * One `getUser` per process, shared by the callers that only want a field off
 * it. A command that needs both the timezone and the language would otherwise
 * pay two round trips for the same record. A failed lookup clears the memo so
 * the next caller can try again.
 */
function getAccountUser(): Promise<AccountUser> {
    const cached = accountUserPromise
    if (cached) return cached

    const lookup = getApi()
        .then((api) => api.getUser())
        .catch((error: unknown) => {
            if (accountUserPromise === lookup) accountUserPromise = null
            throw error
        })
    accountUserPromise = lookup
    return lookup
}

let accountTimezoneCache: string | null = null

/**
 * The timezone on the Todoist account, which is what the apps resolve a
 * floating due time in. It can differ from the machine clock inside a
 * container, over SSH, or when someone sets their timezone in Todoist and
 * travels, so ordering timed tasks by the local clock reverses pairs around
 * midnight. An IANA name, or a fixed offset such as `-06:00` for an account
 * set to `GMT -6:00`, either of which `Intl` accepts. Falls back to the
 * machine on a failed lookup, and caches for the life of the process.
 */
export async function getAccountTimezone(): Promise<string | undefined> {
    if (accountTimezoneCache) return accountTimezoneCache
    try {
        const user = await getAccountUser()
        const timezone = user.tzInfo?.timezone
        accountTimezoneCache = timezone ? toIntlTimeZone(timezone) : localTimezone()
    } catch {
        accountTimezoneCache = localTimezone()
    }
    return accountTimezoneCache ?? undefined
}

/**
 * The language the Todoist account writes filter queries in. The API parses a
 * saved filter in it when the request carries no `lang`, and the date keywords
 * that decide a filter's default ordering are localized, so classifying a
 * query needs it. Undefined on a failed lookup, which reads the query as
 * English.
 *
 * No cache of its own: `getAccountUser` already holds the record this reads.
 */
export async function getAccountLanguage(): Promise<string | undefined> {
    try {
        const user = await getAccountUser()
        return user.lang || undefined
    } catch {
        return undefined
    }
}

function localTimezone(): string | null {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null
}

export async function completeTaskForever(taskId: string): Promise<void> {
    const api = await getApi()
    await api.sync({
        commands: [
            createCommand('item_complete', {
                id: taskId,
                completedAt: new Date().toISOString(),
            }),
        ],
    })
}

export function buildRescheduleDate(inputDate: string, existingDue: DueDate): string {
    const isInputDateOnly = !inputDate.includes('T')
    // API v1 sends a timed task's time in `due.date`: `2026-12-10T15:00:00`, or UTC with a `Z`
    // for a task with a fixed timezone.
    const timePart = existingDue.date.substring(10)
    if (isInputDateOnly && timePart) {
        if (timePart.endsWith('Z') && existingDue.timezone) {
            const moved = moveInstantToDay(existingDue.date, inputDate, existingDue.timezone)
            if (moved) return moved
        }
        return inputDate + timePart
    }
    return inputDate
}

/**
 * The `due` an `item_update` sends to move a task to `newDate`. A recurring task keeps its
 * string, which holds its recurrence. A one-off task sends none, so the API writes one for the
 * new date: a string sent with the date is kept as it is, and for a task with a fixed timezone
 * it would show the UTC time, such as `2026-12-13T02:00:00Z`.
 */
export function buildRescheduleDue(newDate: string, existingDue: DueDate) {
    return {
        date: buildRescheduleDate(newDate, existingDue),
        ...(existingDue.isRecurring ? { string: existingDue.string } : {}),
        isRecurring: existingDue.isRecurring,
        timezone: existingDue.timezone ?? undefined,
        lang: existingDue.lang ?? undefined,
    }
}

export async function rescheduleTask(
    taskId: string,
    newDate: string,
    existingDue: DueDate,
): Promise<void> {
    const api = await getApi()
    await api.sync({
        commands: [
            createCommand('item_update', {
                id: taskId,
                due: buildRescheduleDue(newDate, existingDue),
            }),
        ],
    })
}

export function pickDefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
    return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>
}

export type { Task, PersonalProject, WorkspaceProject, Section, User }
