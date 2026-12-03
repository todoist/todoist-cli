import { getErrorMessage } from '@todoist/cli-core'
import { CliError } from '../../lib/errors.js'
import { type ResetAppCredentialOptions, resetAppCredential } from './reset-credential.js'

export function resetAppSecret(ref: string, options: ResetAppCredentialOptions): Promise<void> {
    return resetAppCredential(ref, options, {
        command: 'td apps reset-secret',
        credential: 'client secret',
        warning:
            'The current client secret stops working immediately: every service using it breaks until it is updated with the new one.',
        jsonKey: 'clientSecret',
        async reset(api, app) {
            const updatedApp = await api.resetAppClientSecret(app.id)

            // The reset has already happened, so a failure here must not read
            // as if nothing changed: running the command again would rotate
            // the secret a second time.
            try {
                const { clientSecret } = await api.getAppSecrets(app.id)
                return { app: updatedApp, value: clientSecret }
            } catch (error) {
                throw new CliError(
                    'PARTIAL_FAILURE',
                    `The client secret for ${app.displayName} (id:${app.id}) was reset, but reading the new secret failed: ${getErrorMessage(error)}`,
                    [
                        'The old secret no longer works. Do not reset it again.',
                        `Read the new secret with: td apps view id:${app.id} --include-secrets`,
                    ],
                )
            }
        },
        details: (app, clientSecret) => [
            `  Client ID:          ${app.clientId}`,
            `  Client secret:      ${clientSecret}`,
        ],
        afterReset:
            'The previous secret no longer works. Update every service that uses it with the new one.',
    })
}
