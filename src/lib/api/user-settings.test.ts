import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./core.js', () => ({ getApi: vi.fn() }))

import { getApi } from './core.js'
import { fetchUserSettings } from './user-settings.js'

const sync = vi.fn()

describe('fetchUserSettings', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        vi.mocked(getApi).mockResolvedValue({ sync } as never)
    })

    it('reads the language from the Sync user resource', async () => {
        sync.mockResolvedValue({ user: { lang: 'pt_BR' }, userSettings: {} })
        expect((await fetchUserSettings()).lang).toBe('pt_BR')
        expect(sync).toHaveBeenCalledWith({
            resourceTypes: ['user', 'user_settings'],
            syncToken: '*',
        })
    })

    it('reads English when the user resource has no language', async () => {
        sync.mockResolvedValue({ user: {}, userSettings: {} })
        expect((await fetchUserSettings()).lang).toBe('en')
    })
})
