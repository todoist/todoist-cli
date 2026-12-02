import { describe, expect, it } from 'vitest'
import { buildReloginCommand } from './auth-flags.js'
import type { AuthMetadata } from './auth.js'

function metadata(overrides: Partial<AuthMetadata> = {}): AuthMetadata {
    return {
        authMode: 'read-write',
        source: 'config-file',
        ...overrides,
    }
}

describe('buildReloginCommand', () => {
    it('returns a bare re-login command when authFlags is undefined', () => {
        expect(buildReloginCommand(metadata(), 'backups')).toBe(
            'td auth login --additional-scopes=backups',
        )
    })

    it('returns a bare re-login command when authFlags is an empty array', () => {
        expect(buildReloginCommand(metadata({ authFlags: [] }), 'backups')).toBe(
            'td auth login --additional-scopes=backups',
        )
    })

    it('preserves a prior --read-only flag', () => {
        expect(buildReloginCommand(metadata({ authFlags: ['read-only'] }), 'backups')).toBe(
            'td auth login --read-only --additional-scopes=backups',
        )
    })

    it('honours a read-only authMode even when authFlags is unset (migrated v1 config)', () => {
        expect(
            buildReloginCommand(
                metadata({ authMode: 'read-only', authFlags: undefined }),
                'billing',
            ),
        ).toBe('td auth login --read-only --additional-scopes=billing')
    })

    it('does not duplicate the required flag if it is already present', () => {
        expect(buildReloginCommand(metadata({ authFlags: ['backups'] }), 'backups')).toBe(
            'td auth login --additional-scopes=backups',
        )
    })

    it('emits flags in a canonical order regardless of the stored order', () => {
        expect(
            buildReloginCommand(
                metadata({ authFlags: ['app-management', 'read-only'] }),
                'backups',
            ),
        ).toBe('td auth login --read-only --additional-scopes=app-management,backups')
    })

    it('drops read-only, from the mode and the stored flags, when read-write is asked for', () => {
        expect(
            buildReloginCommand(
                metadata({ authMode: 'read-only', authFlags: ['read-only', 'backups'] }),
                'app-management',
                { readWrite: true },
            ),
        ).toBe('td auth login --additional-scopes=app-management,backups')
    })
})
