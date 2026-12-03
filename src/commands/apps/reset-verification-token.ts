import chalk from 'chalk'
import { getApi } from '../../lib/api/core.js'
import { CliError } from '../../lib/errors.js'
import { isQuiet } from '../../lib/global-args.js'
import { formatJson, printDryRun, processJsonItem } from '../../lib/output.js'
import { resolveAppRef } from '../../lib/refs.js'

export type ResetAppVerificationTokenOptions = {
    yes?: boolean
    dryRun?: boolean
    json?: boolean
}

const COMMAND = 'td apps reset-verification-token'

const OLD_TOKEN_WARNING =
    'The current verification token stops working immediately: every service that checks the signature on requests from Todoist (UI extensions) rejects them until it is updated with the new one.'

export async function resetAppVerificationToken(
    ref: string,
    options: ResetAppVerificationTokenOptions,
): Promise<void> {
    // --json and --quiet are for scripts, which would capture a plain-text
    // preview as if it were the result (or, under --quiet, the new token).
    // A missing --yes is an error there rather than a silent no-op.
    if ((options.json || isQuiet()) && !options.yes && !options.dryRun) {
        throw new CliError(
            'CONFIRMATION_REQUIRED',
            `Pass --yes to execute ${COMMAND}, or --dry-run to preview it.`,
            [OLD_TOKEN_WARNING],
        )
    }

    const api = await getApi()
    const app = await resolveAppRef(api, ref)

    if (options.dryRun) {
        if (options.json) {
            console.log(
                formatJson({
                    status: 'preview',
                    command: COMMAND,
                    messages: [
                        `Would reset the verification token for: ${app.displayName} (id:${app.id})`,
                        OLD_TOKEN_WARNING,
                    ],
                }),
            )
            return
        }
        printDryRun('reset verification token', {
            App: app.displayName,
            ID: app.id,
            Warning: OLD_TOKEN_WARNING,
        })
        return
    }

    if (!options.yes) {
        console.log(`Would reset the verification token for: ${app.displayName} (id:${app.id})`)
        console.log(OLD_TOKEN_WARNING)
        console.log('Use --yes to confirm.')
        return
    }

    // The reset answers the new token itself, so unlike reset-secret there is
    // no separate read-back that could fail after the old value is gone.
    const { verificationToken } = await api.resetAppVerificationToken(app.id)

    if (options.json) {
        console.log(JSON.stringify({ ...processJsonItem(app, 'app'), verificationToken }, null, 2))
        return
    }

    if (isQuiet()) {
        console.log(verificationToken)
        return
    }

    console.log(`Reset the verification token for: ${app.displayName} (id:${app.id})`)
    console.log('')
    console.log(`  Verification token: ${verificationToken}`)
    console.log('')
    console.log(
        chalk.yellow(
            'The previous verification token no longer works. Update every service that checks it with the new one.',
        ),
    )
}
