import { Command } from 'commander'
import { CURSOR_DESCRIPTION } from '../../lib/constants.js'
import { parseLimit } from '../../lib/pagination.js'
import { listCompleted } from './list.js'

export function registerCompletedCommand(program: Command): void {
    const completed = program
        .command('completed')
        .description('Show completed tasks')
        .addHelpText(
            'after',
            `
Examples:
  td completed list
  td completed list --since 2024-01-01 --until 2024-01-31
  td completed list --since 2026-12-10T09:00 --until 2026-12-10T17:30
  td completed list --search "meeting notes"`,
        )

    completed
        .command('list', { isDefault: true })
        .description('List completed tasks, or search by query')
        .option('--search <query>', 'Search completed tasks by query')
        .option(
            '--since <date>',
            'First day (YYYY-MM-DD) or moment (ISO 8601) to include, default: today',
        )
        .option(
            '--until <date>',
            'Day or moment to stop before, default: tomorrow. A range over 3 months searches its last 92 days',
        )
        .option('--project <name>', 'Filter by project')
        .option('--limit <n>', 'Limit number of results (default: 300)', parseLimit)
        .option('--cursor <cursor>', CURSOR_DESCRIPTION)
        .option('--all', 'Fetch all results (no limit)')
        .option('--json', 'Output as JSON')
        .option('--ndjson', 'Output as newline-delimited JSON')
        .option('--ids-only', 'Output only IDs, one per line')
        .option('--full', 'Include all fields in JSON output')
        .option('--show-urls', 'Show web app URLs for each task')
        .action(listCompleted)
}
