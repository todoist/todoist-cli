process.env.TZ = 'UTC'

import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        globals: true,
        root: 'src',
        // Only the package's own tests: publishing runs them. The agent tooling's tests have their
        // own config, vitest.agents.config.ts (`npm run test:agents`).
        include: ['**/*.test.ts'],
        restoreMocks: true,
        // Inline @todoist/cli-core so vitest's module mocks (e.g. vi.doMock for
        // 'node:fs/promises' in auth.test.ts) reach its compiled imports.
        // Without this, vitest treats it as external and Node's native
        // resolver bypasses the mock substitution.
        server: {
            deps: {
                inline: ['@todoist/cli-core'],
            },
        },
    },
})
