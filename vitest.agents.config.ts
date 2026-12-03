import { defineConfig } from 'vitest/config'

// The agent tooling's tests (`npm run test:agents`), apart from the package's own tests in
// vitest.config.ts, so publishing never runs them. CI runs them on every pull request, and
// `npm run verify` when something they read changed.
export default defineConfig({
    test: {
        include: ['.agents/scripts/**/*.test.ts'],
    },
})
