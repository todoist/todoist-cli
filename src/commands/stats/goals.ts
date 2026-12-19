import { printDryRun } from '@todoist/cli-core'
import type { Command } from 'commander'
import { updateGoals } from '../../lib/api/stats.js'
import { failWithUsage } from '../../lib/missing-argument.js'

interface GoalsOptions {
    daily?: number
    weekly?: number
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
        args.dailyGoal = options.daily
    }

    if (options.weekly !== undefined) {
        args.weeklyGoal = options.weekly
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
