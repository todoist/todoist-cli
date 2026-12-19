import chalk from 'chalk'
import { getAccountTimezone, getApi } from '../../lib/api/core.js'
import { formatDateTime } from '../../lib/dates.js'
import { formatHealthStatus } from '../../lib/output.js'
import { resolveProjectRef } from '../../lib/refs.js'
import { assertHealthProject } from './helpers.js'

export async function showProjectHealth(ref: string, options: { json?: boolean }): Promise<void> {
    const api = await getApi()
    const project = await resolveProjectRef(api, ref, { includeUnjoined: true })
    assertHealthProject(project, [
        `For its progress, run: td project progress id:${project.id} (needs Pro, not Pro Legacy)`,
    ])
    const health = await api.getProjectHealth(project.id)

    if (options.json) {
        console.log(JSON.stringify(health, null, 2))
        return
    }

    console.log(chalk.bold(project.name))
    console.log('')

    let statusLine = `Health: ${formatHealthStatus(health.status)}`
    if (health.isStale) {
        statusLine += chalk.dim(
            `  (stale - run 'td project analyze-health "${project.name}"' to refresh)`,
        )
    }
    if (health.updateInProgress) {
        statusLine += chalk.dim('  (analysis in progress...)')
    }
    console.log(statusLine)

    if (health.updatedAt) {
        const timeZone = await getAccountTimezone()
        console.log(`  Updated: ${formatDateTime(health.updatedAt, timeZone)}`)
    }

    if (health.description) {
        console.log('')
        console.log('  Summary:')
        console.log(`  ${health.description}`)
    }
}
