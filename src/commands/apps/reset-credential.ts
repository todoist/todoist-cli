import type { AppWithUserCount, TodoistApi } from '@todoist/sdk'
import chalk from 'chalk'
import { getApi } from '../../lib/api/core.js'
import { CliError } from '../../lib/errors.js'
import { isQuiet } from '../../lib/global-args.js'
import { formatJson, printDryRun, processJsonItem } from '../../lib/output.js'
import { resolveAppRef } from '../../lib/refs.js'

export type ResetAppCredentialOptions = {
    yes?: boolean
    dryRun?: boolean
    json?: boolean
}

export type AppCredentialReset = {
    /** The command as typed, for the confirmation error and the JSON preview. */
    command: string
    /** What the command replaces, in prose: "client secret". */
    credential: string
    /** What breaks once the current value stops working, shown before the reset. */
    warning: string
    /** The key the new value goes under in `--json` output. */
    jsonKey: string
    /** Replaces the credential, answering the app to print and the new value. */
    reset: (
        api: TodoistApi,
        app: AppWithUserCount,
    ) => Promise<{ app: AppWithUserCount; value: string }>
    /** The lines printed between the header and the closing warning. */
    details: (app: AppWithUserCount, value: string) => string[]
    /** The closing warning, shown after the reset. */
    afterReset: string
}

/**
 * Runs a command that replaces one of an app's credentials and prints the new
 * value: the confirmation guard, the previews, the reset itself and the
 * `--json`, `--quiet` and plain output.
 */
export async function resetAppCredential(
    ref: string,
    options: ResetAppCredentialOptions,
    spec: AppCredentialReset,
): Promise<void> {
    // --json and --quiet are for scripts, which would capture a plain-text
    // preview as if it were the result (or, under --quiet, the new value).
    // A missing --yes is an error there rather than a silent no-op.
    if ((options.json || isQuiet()) && !options.yes && !options.dryRun) {
        throw new CliError(
            'CONFIRMATION_REQUIRED',
            `Pass --yes to execute ${spec.command}, or --dry-run to preview it.`,
            [spec.warning],
        )
    }

    const api = await getApi()
    const app = await resolveAppRef(api, ref)
    const preview = `Would reset the ${spec.credential} for: ${app.displayName} (id:${app.id})`

    if (options.dryRun) {
        if (options.json) {
            console.log(
                formatJson({
                    status: 'preview',
                    command: spec.command,
                    messages: [preview, spec.warning],
                }),
            )
            return
        }
        printDryRun(`reset ${spec.credential}`, {
            App: app.displayName,
            ID: app.id,
            Warning: spec.warning,
        })
        return
    }

    if (!options.yes) {
        console.log(preview)
        console.log(spec.warning)
        console.log('Use --yes to confirm.')
        return
    }

    const result = await spec.reset(api, app)

    if (options.json) {
        console.log(
            JSON.stringify(
                { ...processJsonItem(result.app, 'app'), [spec.jsonKey]: result.value },
                null,
                2,
            ),
        )
        return
    }

    if (isQuiet()) {
        console.log(result.value)
        return
    }

    console.log(`Reset the ${spec.credential} for: ${app.displayName} (id:${app.id})`)
    console.log('')
    for (const line of spec.details(result.app, result.value)) {
        console.log(line)
    }
    console.log('')
    console.log(chalk.yellow(spec.afterReset))
}
