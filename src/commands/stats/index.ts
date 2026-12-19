import { Command } from 'commander'
import { wholeNumberParser } from '../../lib/whole-number.js'
import { goalsCommand } from './goals.js'
import { vacationCommand } from './vacation.js'
import { viewStats } from './view.js'

const GOAL_HINT = 'Use a whole number of tasks, such as 5'

export function registerStatsCommand(program: Command): void {
    const stats = program
        .command('stats')
        .description('View productivity stats and karma')
        .option('--json', 'Output as JSON')
        .option('--full', 'Include all fields in JSON output')
        .action(viewStats)

    stats
        .command('goals')
        .description('Update daily/weekly goals')
        .option(
            '--daily <n>',
            'Set daily goal (tasks per day)',
            wholeNumberParser({ code: 'INVALID_GOAL', name: 'daily goal', hint: GOAL_HINT }),
        )
        .option(
            '--weekly <n>',
            'Set weekly goal (tasks per week)',
            wholeNumberParser({ code: 'INVALID_GOAL', name: 'weekly goal', hint: GOAL_HINT }),
        )
        .option('--dry-run', 'Preview what would happen without executing')
        .action(goalsCommand)

    stats
        .command('vacation')
        .description('Toggle vacation mode')
        .option('--on', 'Enable vacation mode')
        .option('--off', 'Disable vacation mode')
        .option('--dry-run', 'Preview what would happen without executing')
        .action(vacationCommand)
}
