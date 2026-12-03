import { type ResetAppCredentialOptions, resetAppCredential } from './reset-credential.js'

export function resetAppVerificationToken(
    ref: string,
    options: ResetAppCredentialOptions,
): Promise<void> {
    return resetAppCredential(ref, options, {
        command: 'td apps reset-verification-token',
        credential: 'verification token',
        warning:
            'The current verification token stops working immediately: every service that checks the signature on requests from Todoist (UI extensions) rejects them until it is updated with the new one.',
        jsonKey: 'verificationToken',
        // The reset answers the new token itself, so unlike reset-secret there
        // is no separate read-back that could fail after the old value is gone.
        async reset(api, app) {
            const { verificationToken } = await api.resetAppVerificationToken(app.id)
            return { app, value: verificationToken }
        },
        details: (_app, verificationToken) => [`  Verification token: ${verificationToken}`],
        afterReset:
            'The previous verification token no longer works. Update every service that checks it with the new one.',
    })
}
