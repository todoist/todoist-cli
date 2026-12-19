import { Command } from 'commander'
import { getApi } from '../lib/api/core.js'
import { CliError } from '../lib/errors.js'
import {
    classifyTodoistUrl,
    extractId,
    findIdKind,
    isCurrentId,
    isIdRef,
    type TodoistRoute,
} from '../lib/refs.js'
import { usageTracking } from '../lib/usage-tracking.js'

function looksLikeTodoistAppUrl(token: string): boolean {
    return /^https?:\/\/app\.todoist\.com\/app\/\S+/.test(token)
}

function looksLikeViewId(token: string): boolean {
    return isCurrentId(isIdRef(token) ? token.slice(3) : token)
}

function extractViewInvocation(
    command: Command,
    parsedUrl: string,
    parsedArgs: string[],
): { url: string; passthroughArgs: string[] } {
    const parent = command.parent as (Command & { rawArgs?: string[] }) | null
    const rawArgs = parent?.rawArgs
    if (!rawArgs) return { url: parsedUrl, passthroughArgs: parsedArgs }

    const viewIndex = rawArgs.findIndex(
        (token: string, index: number) => index >= 2 && token === command.name(),
    )
    if (viewIndex === -1) return { url: parsedUrl, passthroughArgs: parsedArgs }

    const tokensAfterView = rawArgs.slice(viewIndex + 1)
    const urlIndex = tokensAfterView.findIndex(looksLikeTodoistAppUrl)
    const refIndex = urlIndex === -1 ? tokensAfterView.findIndex(looksLikeViewId) : urlIndex
    if (refIndex === -1) return { url: parsedUrl, passthroughArgs: parsedArgs }

    return {
        url: tokensAfterView[refIndex],
        passthroughArgs: [
            ...tokensAfterView.slice(0, refIndex),
            ...tokensAfterView.slice(refIndex + 1),
        ],
    }
}

async function runRoutedCommand(
    loadRegister: () => Promise<(program: Command) => void>,
    argv: string[],
    commandPath: string,
): Promise<void> {
    const proxy = new Command()
    proxy.exitOverride()
    const register = await loadRegister()
    register(proxy)
    // `src/index.ts` already recorded the top-level `view` command on the main
    // program. Override it here so downstream API requests are attributed to
    // the routed target command (`task:view`, `today`, etc.) instead.
    usageTracking.setCommand(commandPath)
    await proxy.parseAsync(['node', 'td', ...argv])
}

type ViewRoute = TodoistRoute | { kind: 'entity'; entityType: 'comment'; id: string }

/** The view for what a bare or `id:` ID names: a task, project or comment. */
async function routeForId(ref: string): Promise<ViewRoute> {
    const id = isIdRef(ref) ? extractId(ref) : ref
    if (!isCurrentId(id)) {
        throw new CliError('INVALID_URL', `Not a recognized Todoist URL or ID: ${ref}`, [
            'Pass a Todoist app URL, or a 16-character ID such as id:6Jf8VQXxpwv56VQ7',
        ])
    }
    const kind = await findIdKind(await getApi(), id)
    if (!kind) {
        throw new CliError('NOT_FOUND', `No task, project or comment you can see has the ID ${id}.`)
    }
    if (kind === 'section') {
        throw new CliError('INVALID_REF', `${id} is the ID of a section, which td view can't show.`)
    }
    return { kind: 'entity', entityType: kind, id }
}

export function registerViewCommand(program: Command): void {
    program
        .command('view <url-or-id> [args...]')
        .description('View a Todoist entity or page by URL, or a task, project or comment by ID')
        .allowUnknownOption(true)
        .addHelpText(
            'after',
            `
Route mapping:
  /app/task/...       -> td task view <ref>
  /app/project/...    -> td project view <ref>
  /app/label/...      -> td label view <ref>
  /app/filter/...     -> td filter show <ref>
  /app/today          -> td today
  /app/upcoming       -> td upcoming
  <id> or id:<id>     -> td task view, td project view or td comment view,
                         whichever the 16-character ID names

Examples:
  td view https://app.todoist.com/app/task/buy-milk-abc123
  td view 6Jf8VQXxpwv56VQ7 --json
  td view https://app.todoist.com/app/filter/work-tasks-def456 --json
  td view https://app.todoist.com/app/filter/work-tasks-def456 --limit 25 --ndjson`,
        )
        .action(async (url: string, args: string[], _options: unknown, command: Command) => {
            const invocation = extractViewInvocation(command, url, args)
            const route: ViewRoute =
                classifyTodoistUrl(invocation.url) ?? (await routeForId(invocation.url))

            if (route.kind === 'view') {
                switch (route.view) {
                    case 'today':
                        return runRoutedCommand(
                            async () => (await import('./today.js')).registerTodayCommand,
                            ['today', ...invocation.passthroughArgs],
                            'today',
                        )
                    case 'upcoming':
                        return runRoutedCommand(
                            async () => (await import('./upcoming.js')).registerUpcomingCommand,
                            ['upcoming', ...invocation.passthroughArgs],
                            'upcoming',
                        )
                }
            }

            const ref = `id:${route.id}`
            switch (route.entityType) {
                case 'task':
                    return runRoutedCommand(
                        async () => (await import('./task/index.js')).registerTaskCommand,
                        ['task', 'view', ref, ...invocation.passthroughArgs],
                        'task:view',
                    )
                case 'project':
                    return runRoutedCommand(
                        async () => (await import('./project/index.js')).registerProjectCommand,
                        ['project', 'view', ref, ...invocation.passthroughArgs],
                        'project:view',
                    )
                case 'label':
                    return runRoutedCommand(
                        async () => (await import('./label/index.js')).registerLabelCommand,
                        ['label', 'view', ref, ...invocation.passthroughArgs],
                        'label:view',
                    )
                case 'filter':
                    return runRoutedCommand(
                        async () => (await import('./filter/index.js')).registerFilterCommand,
                        ['filter', 'show', ref, ...invocation.passthroughArgs],
                        'filter:show',
                    )
                case 'comment':
                    return runRoutedCommand(
                        async () => (await import('./comment/index.js')).registerCommentCommand,
                        ['comment', 'view', ref, ...invocation.passthroughArgs],
                        'comment:view',
                    )
            }
        })
}
