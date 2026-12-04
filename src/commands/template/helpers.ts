import type { Template } from '@todoist/sdk'
import chalk from 'chalk'
import { isQuiet } from '../../lib/global-args.js'
import { formatJson } from '../../lib/output.js'

/**
 * Warns on stderr that a template command moved, so stdout (and `--json`) stays clean.
 * The old commands stay for one release as hidden aliases.
 */
export function warnDeprecated(oldCommand: string, replacement: string): void {
    console.error(
        chalk.yellow('Warning:'),
        `\`${oldCommand}\` is deprecated and will be removed in a future release. Use \`${replacement}\` instead.`,
    )
}

type TemplateKind = 'gallery' | 'personal' | 'workspace'

function templateKind(template: Template): TemplateKind {
    if (template.templateSource === 'todoist') {
        return 'gallery'
    }
    return template.workspaceId ? 'workspace' : 'personal'
}

function sharedNote(template: Template): string {
    return template.workspaceId && template.sharedWithWorkspaceMembers
        ? ', shared with members'
        : ''
}

/** Where a template comes from, as the CLI names it: gallery, personal or workspace. */
export function describeTemplateSource(template: Template): string {
    return `${templateKind(template)}${sharedNote(template)}`
}

export function printSavedTemplate(template: Template, label = 'Saved template'): void {
    const kind = templateKind(template)
    console.log(`${label}: ${template.name}`)
    console.log(chalk.dim(`ID: ${template.id}`))
    console.log(
        chalk.dim(`${kind[0].toUpperCase()}${kind.slice(1)} template${sharedNote(template)}`),
    )
}

/**
 * Prints a template a command just saved: as JSON with `--json`, only its ID
 * with `--quiet`, and otherwise its name, ID and where it was saved.
 */
export function printSavedTemplateResult(
    template: Template,
    options: { json?: boolean; full?: boolean; label?: string },
): void {
    if (options.json) {
        console.log(formatJson(template, 'template', options.full))
        return
    }
    if (isQuiet()) {
        console.log(template.id)
        return
    }
    printSavedTemplate(template, options.label)
}
