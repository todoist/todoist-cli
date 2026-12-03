import { APP_CLIENT_TYPES } from '@todoist/sdk'
import { Command, Option } from 'commander'
import { withUnvalidatedChoices } from '../../lib/completion.js'
import { failWithUsage } from '../../lib/missing-argument.js'
import { deleteApp } from './delete.js'
import { APP_ICON_SIZES } from './helpers.js'
import { listApps } from './list.js'
import { resetAppSecret } from './reset-secret.js'
import { resetAppVerificationToken } from './reset-verification-token.js'
import { updateApp } from './update.js'
import { viewApp } from './view.js'

export function registerAppsCommand(program: Command): void {
    const apps = program
        .command('apps')
        .description('Manage your registered Todoist developer apps')
        .addHelpText(
            'after',
            `
Examples:
  td apps list
  td apps list --json
  td apps view "Todoist for VS Code"
  td apps view id:9909
  td apps view 9909
  td apps view id:9909 --include-secrets
  td apps view id:9909 --json --include-secrets
  td apps update id:9909 --name "My Renamed App"
  td apps update id:9909 --description "Does a useful thing"
  td apps update id:9909 --add-oauth-redirect https://example.com/callback
  td apps update id:9909 --remove-oauth-redirect https://example.com/callback --yes
  td apps update id:9909 --set-webhook-url https://example.com/webhook
  td apps update id:9909 --name "My App" --description "New blurb" --set-webhook-url https://example.com/webhook
  td apps update id:9909 --client-type public
  td apps update id:9909 --icon ./icon.png
  td apps update id:9909 --icon ./icon-60.png --icon-size small
  td apps reset-secret id:9909 --yes
  td apps reset-secret id:9909 --yes --json
  td apps reset-verification-token id:9909 --yes
  td apps delete id:9909 --yes

In td apps view, sensitive values (client id, client secret, verification
token, test token, distribution token) are hidden by default. Pass
--include-secrets to fetch and reveal them; they are not pulled onto your
machine unless you do. td apps reset-secret and td apps
reset-verification-token are the exceptions: they always print the new value
they create.

Requires authenticating with the dev:app_console scope:
  td auth login --additional-scopes=app-management

A read-only login gets dev:app_console:read instead, which can list and view
apps but not change them or use --include-secrets:
  td auth login --read-only --additional-scopes=app-management`,
        )

    apps.command('list')
        .description('List your registered Todoist apps')
        .option('--json', 'Output as JSON')
        .option('--ndjson', 'Output as newline-delimited JSON')
        .option('--ids-only', 'Output only IDs, one per line')
        .action(listApps)

    apps.command('view [ref]', { isDefault: true })
        .description('View details for a single app (by name, id:N, or raw id)')
        .option('--json', 'Output as JSON')
        .option('--ndjson', 'Output as newline-delimited JSON')
        .option(
            '--include-secrets',
            'Reveal sensitive values (client secret, verification token, test token, distribution token). Hidden by default.',
        )
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(apps)
                return
            }
            return viewApp(ref, options)
        })

    const updateCmd = apps
        .command('update [ref]')
        .description('Update a single app (by name, id:N, or raw id)')
        .option('--name <name>', "Set the app's display name")
        .option('--description <description>', "Set the app's description (empty string clears it)")
        .option('--add-oauth-redirect <url>', 'Add an OAuth redirect URI to the app')
        .option(
            '--remove-oauth-redirect <url>',
            'Remove an OAuth redirect URI from the app (requires --yes)',
        )
        .option('--set-webhook-url <url>', "Set (swap) the app's webhook callback URL")
        .addOption(
            withUnvalidatedChoices(
                new Option(
                    '--client-type <type>',
                    'OAuth client type: confidential (server apps that keep a client secret) or public (native apps, browser extensions, CLIs: PKCE without a secret)',
                ),
                [...APP_CLIENT_TYPES],
            ),
        )
        .option('--icon <path>', "Upload a PNG or JPEG file as the app's icon")
        .addOption(
            withUnvalidatedChoices(
                new Option(
                    '--icon-size <size>',
                    'Icon slot to upload to: small (60×60), medium (300×300, default), or large (600×600)',
                ),
                [...APP_ICON_SIZES],
            ),
        )
        .option('--yes', 'Confirm destructive changes (required for --remove-oauth-redirect)')
        .option('--dry-run', 'Preview what would happen without executing')
        .option('--json', 'Output the updated app/webhook as JSON')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(updateCmd)
                return
            }
            return updateApp(ref, options)
        })

    const resetSecretCmd = apps
        .command('reset-secret [ref]')
        .description(
            "Reset an app's OAuth client secret and print the new one (by name, id:N, or raw id)",
        )
        .option('--yes', 'Confirm the reset (the current secret stops working immediately)')
        .option('--dry-run', 'Preview what would happen without executing')
        .option('--json', 'Output the app and its new client secret as JSON')
        .addHelpText(
            'after',
            `
The current client secret stops working immediately, with no overlap period.
Every service that uses it breaks until it is updated with the new secret.
Without --yes the command only previews the reset and sends nothing.

Only the app's owner can reset its secret. If the reset succeeds but reading
the new secret fails, do not reset again: read it with
  td apps view <ref> --include-secrets

Examples:
  td apps reset-secret id:9909
  td apps reset-secret id:9909 --yes
  td apps reset-secret "Todoist for VS Code" --yes --json`,
        )
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(resetSecretCmd)
                return
            }
            return resetAppSecret(ref, options)
        })

    const resetVerificationTokenCmd = apps
        .command('reset-verification-token [ref]')
        .description(
            "Reset an app's verification token and print the new one (by name, id:N, or raw id)",
        )
        .option('--yes', 'Confirm the reset (the current token stops working immediately)')
        .option('--dry-run', 'Preview what would happen without executing')
        .option('--json', 'Output the app and its new verification token as JSON')
        .addHelpText(
            'after',
            `
Todoist signs the requests it sends to the app's UI extensions with the
verification token. The current token stops working immediately, with no
overlap period: every service that checks those signatures rejects Todoist's
requests until it is updated with the new token. Without --yes the command
only previews the reset and sends nothing.

Only the app's owner can reset its verification token.

Examples:
  td apps reset-verification-token id:9909
  td apps reset-verification-token id:9909 --yes
  td apps reset-verification-token "Todoist for VS Code" --yes --json`,
        )
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(resetVerificationTokenCmd)
                return
            }
            return resetAppVerificationToken(ref, options)
        })

    const deleteCmd = apps
        .command('delete [ref]')
        .description('Delete a single app (by name, id:N, or raw id)')
        .option('--yes', 'Confirm deletion')
        .option('--dry-run', 'Preview what would happen without executing')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(deleteCmd)
                return
            }
            return deleteApp(ref, options)
        })
}
