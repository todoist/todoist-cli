import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./auth.js', () => ({
    getAuthMetadata: vi.fn(),
}))

import { getAuthMetadata } from './auth.js'
import {
    READ_ONLY_ERROR_MESSAGE,
    clearPermissionsCache,
    ensureWriteAllowed,
    isMutatingApiMethod,
    isMutatingSyncPayload,
} from './permissions.js'

const mockGetAuthMetadata = vi.mocked(getAuthMetadata)

describe('permissions', () => {
    beforeEach(() => {
        clearPermissionsCache()
        vi.clearAllMocks()
    })

    it('blocks writes in read-only mode', async () => {
        mockGetAuthMetadata.mockResolvedValue({
            authMode: 'read-only',
            authScope: 'data:read',
            source: 'secure-store',
        })

        await expect(ensureWriteAllowed()).rejects.toThrow(READ_ONLY_ERROR_MESSAGE)
    })

    it('allows writes in read-write mode', async () => {
        mockGetAuthMetadata.mockResolvedValue({
            authMode: 'read-write',
            authScope: 'data:read_write,data:delete,project:delete',
            source: 'secure-store',
        })

        await expect(ensureWriteAllowed()).resolves.toBeUndefined()
    })

    it('allows writes when mode is unknown', async () => {
        mockGetAuthMetadata.mockResolvedValue({
            authMode: 'unknown',
            source: 'env',
        })

        await expect(ensureWriteAllowed()).resolves.toBeUndefined()
    })

    it('caches auth metadata across calls', async () => {
        mockGetAuthMetadata.mockResolvedValue({
            authMode: 'read-write',
            source: 'secure-store',
        })

        await ensureWriteAllowed()
        await ensureWriteAllowed()

        expect(mockGetAuthMetadata).toHaveBeenCalledTimes(1)
    })

    it('identifies mutating API methods', () => {
        expect(isMutatingApiMethod('addTask')).toBe(true)
        expect(isMutatingApiMethod('updateTask')).toBe(true)
        expect(isMutatingApiMethod('deleteTask')).toBe(true)
        expect(isMutatingApiMethod('closeTask')).toBe(true)
        expect(isMutatingApiMethod('addProject')).toBe(true)
        expect(isMutatingApiMethod('archiveProject')).toBe(true)
    })

    it('blocks deleteTemplate for read-only logins', () => {
        expect(isMutatingApiMethod('deleteTemplate')).toBe(true)
    })

    it('blocks exportTemplateAsUrl for read-only logins, since it publishes a public link', () => {
        expect(isMutatingApiMethod('exportTemplateAsUrl')).toBe(true)
    })

    it('identifies read-only API methods', () => {
        expect(isMutatingApiMethod('getTasks')).toBe(false)
        expect(isMutatingApiMethod('getTask')).toBe(false)
        expect(isMutatingApiMethod('getProjects')).toBe(false)
        expect(isMutatingApiMethod('getUser')).toBe(false)
        expect(isMutatingApiMethod('getLabels')).toBe(false)
        expect(isMutatingApiMethod('getSections')).toBe(false)
        expect(isMutatingApiMethod('getComments')).toBe(false)
        expect(isMutatingApiMethod('viewAttachment')).toBe(false)
        expect(isMutatingApiMethod('exportProjectAsCsv')).toBe(false)
        expect(isMutatingApiMethod('getReminders')).toBe(false)
        expect(isMutatingApiMethod('getWorkspaceInsights')).toBe(false)
        expect(isMutatingApiMethod('getBackups')).toBe(false)
        expect(isMutatingApiMethod('downloadBackup')).toBe(false)
        expect(isMutatingApiMethod('sync')).toBe(false)
    })

    it('lets a read-only login list and view templates, but not update them', () => {
        expect(isMutatingApiMethod('getTemplates')).toBe(false)
        expect(isMutatingApiMethod('getTemplate')).toBe(false)
        expect(isMutatingApiMethod('getTemplateContent')).toBe(false)
        expect(isMutatingApiMethod('updateTemplate')).toBe(true)
    })

    it('treats billing read methods as non-mutating', () => {
        // getSubscriptionInfo is a POST but read-only — it must be on the
        // allowlist so the proxy never routes it through ensureWriteAllowed and
        // blocks it under a data:read token.
        expect(isMutatingApiMethod('getSubscriptionInfo')).toBe(false)
        expect(isMutatingApiMethod('getProPlanDetails')).toBe(false)
        expect(isMutatingApiMethod('getPrices')).toBe(false)
        expect(isMutatingApiMethod('getPricing')).toBe(false)
    })

    it('treats every read `td apps view` makes as non-mutating', () => {
        // A `--read-only --additional-scopes=app-management` login has no write
        // access, so any of these left off the allowlist makes `td apps view`
        // fail with the read-only error.
        expect(isMutatingApiMethod('getApps')).toBe(false)
        expect(isMutatingApiMethod('getApp')).toBe(false)
        expect(isMutatingApiMethod('getAppWebhook')).toBe(false)
        expect(isMutatingApiMethod('getUiExtensionsForApp')).toBe(false)
        expect(isMutatingApiMethod('getAppDistributionToken')).toBe(false)
    })

    it('treats the reads `td filter view` makes as non-mutating', () => {
        // getViewOptions reads the filter's saved sort through sync. Left off the
        // allowlist, a read-only login gets the read-only error, which
        // `td filter view` swallows and prints the filter unsorted.
        expect(isMutatingApiMethod('getTasksByFilter')).toBe(false)
        expect(isMutatingApiMethod('getViewOptions')).toBe(false)
        expect(isMutatingApiMethod('setViewOptions')).toBe(true)
        expect(isMutatingApiMethod('deleteViewOptions')).toBe(true)
    })

    it('defaults to mutating for unknown methods', () => {
        expect(isMutatingApiMethod('brandNewApiMethod')).toBe(true)
    })

    it('exempts Object.prototype methods', () => {
        expect(isMutatingApiMethod('toString')).toBe(false)
        expect(isMutatingApiMethod('valueOf')).toBe(false)
        expect(isMutatingApiMethod('hasOwnProperty')).toBe(false)
    })

    it('detects mutating sync payloads', () => {
        expect(isMutatingSyncPayload([{ commands: [{ type: 'item_add' }] }])).toBe(true)
    })

    it('detects read-only sync payloads', () => {
        expect(isMutatingSyncPayload([{ resourceTypes: ['items'], syncToken: '*' }])).toBe(false)
    })

    it('treats empty args as non-mutating', () => {
        expect(isMutatingSyncPayload([])).toBe(false)
    })

    it('treats empty commands array as non-mutating', () => {
        expect(isMutatingSyncPayload([{ commands: [] }])).toBe(false)
    })
})
