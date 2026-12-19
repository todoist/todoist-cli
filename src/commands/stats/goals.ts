import { printDryRun } from '@todoist/cli-core'
import type { Command } from 'commander'
import { updateGoals } from '../../lib/api/stats.js'
import { CliError } from '../../lib/errors.js'
import { failWithUsage } from '../../lib/missing-argument.js'

interface GoalsOptions {
    daily?: string
    weekly?: string
    dryRun?: boolean
}

export async function goalsCommand(options: GoalsOptions, command: Command): Promise<void> {
    const hasOptions = options.daily !== undefined || options.weekly !== undefined
    if (!hasOptions) {
        failWithUsage(command)
        return
    }

    const args: Parameters<typeof updateGoals>[0] = {}

    if (options.daily !== undefined) {
        const daily = Number(options.daily)
        if (!/^\d+$/.test(options.daily) || !Number.isSafeInteger(daily)) {
            throw new CliError('INVALID_GOAL', 'Daily goal must be a non-negative number.', [
                'Use a whole number of tasks, such as 5',
            ])
        }
        args.dailyGoal = daily
    }

    if (options.weekly !== undefined) {
        const weekly = Number(options.weekly)
        if (!/^\d+$/.test(options.weekly) || !Number.isSafeInteger(weekly)) {
            throw new CliError('INVALID_GOAL', 'Weekly goal must be a non-negative number.', [
                'Use a whole number of tasks, such as 5',
            ])
        }
        args.weeklyGoal = weekly
    }

    if (options.dryRun) {
        printDryRun('update goals', {
            Daily: args.dailyGoal?.toString(),
            Weekly: args.weeklyGoal?.toString(),
        })
        return
    }

    await updateGoals(args)
    console.log('Goals updated.')
}
