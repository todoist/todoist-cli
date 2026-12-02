import chalk from 'chalk'
import { getApi } from '../../lib/api/core.js'
import { CliError } from '../../lib/errors.js'
import { isQuiet } from '../../lib/global-args.js'
import { printDryRun } from '../../lib/output.js'
import { describeTemplateSource } from './helpers.js'

export interface DeleteTemplateOptions {
    yes?: boolean
    dryRun?: boolean
}

export async function deleteTemplate(id: string, options: DeleteTemplateOptions): Promise<void> {
    if (!id.startsWith('UT_')) {
        throw new CliError(
            'INVALID_REF',
            `"${id}" is not a saved template. Only saved templates (UT_ IDs) can be deleted, not gallery templates.`,
            ['Find your saved templates with: td template list --source personal'],
        )
    }

    const api = await getApi()
    const template = await api.getTemplate(id)
    const source = describeTemplateSource(template)

    if (options.dryRun) {
        printDryRun('delete template', { Template: template.name, Source: source })
        return
    }

    if (!options.yes) {
        console.log(`Would delete: ${template.name}`)
        console.log(chalk.dim(`Source: ${source}`))
        console.log("This can't be undone. Use --yes to confirm.")
        return
    }

    await api.deleteTemplate(template.id)
    if (!isQuiet()) console.log(`Deleted: ${template.name} (id:${template.id})`)
}
