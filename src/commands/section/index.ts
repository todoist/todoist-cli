import { Command } from 'commander'
import { CURSOR_DESCRIPTION } from '../../lib/constants.js'
import { CliError } from '../../lib/errors.js'
import { failWithUsage } from '../../lib/missing-argument.js'
import type { PaginatedViewOptions } from '../../lib/options.js'
import { parseOrderArg } from '../../lib/order.js'
import { parseLimit } from '../../lib/pagination.js'
import { archiveSection } from './archive.js'
import { listArchivedSections } from './archived.js'
import { browseSection } from './browse.js'
import { createSection } from './create.js'
import { deleteSection } from './delete.js'
import { listSections } from './list.js'
import { reorderSection } from './reorder.js'
import { unarchiveSection } from './unarchive.js'
import { updateSection } from './update.js'

export function registerSectionCommand(program: Command): void {
    const section = program.command('section').description('Manage project sections')

    const listCmd = section
        .command('list [project]')
        .description('List sections in a project, or search by name')
        .option('--project <ref>', 'Project name or id:xxx')
        .option('--search <query>', 'Search sections by name')
        .option('--limit <n>', 'Limit number of results (default: 300)', parseLimit)
        .option('--all', 'Fetch all results (no limit)')
        .option('--json', 'Output as JSON')
        .option('--ndjson', 'Output as newline-delimited JSON')
        .option('--ids-only', 'Output only IDs, one per line')
        .option('--full', 'Include all fields in JSON output')
        .option('--show-urls', 'Show web app URLs for each section')
        .action(
            (
                projectArg: string | undefined,
                options: PaginatedViewOptions & { project?: string; search?: string },
            ) => {
                if (projectArg && options.project) {
                    throw new CliError(
                        'CONFLICTING_OPTIONS',
                        'Cannot specify project both as argument and --project flag',
                    )
                }
                const project = projectArg || options.project
                if (!project && !options.search) {
                    failWithUsage(listCmd)
                    return
                }
                return listSections(project, options)
            },
        )

    const createCmd = section
        .command('create')
        .description('Create a section')
        .option('--name <name>', 'Section name (required)')
        .option('--project <name>', 'Project name or id:xxx (required)')
        .option('--description <text>', 'Section description (markdown)')
        .option('--stdin', 'Read section description from stdin')
        .option('--json', 'Output the created section as JSON')
        .option('--dry-run', 'Preview what would happen without executing')
        .action((options) => {
            if (!options.name || !options.project) {
                failWithUsage(createCmd)
                return
            }
            return createSection(options)
        })

    const deleteCmd = section
        .command('delete [id]')
        .description('Delete a section')
        .option('--yes', 'Confirm deletion')
        .option('--dry-run', 'Preview what would happen without executing')
        .action((id, options) => {
            if (!id) {
                failWithUsage(deleteCmd)
                return
            }
            return deleteSection(id, options)
        })

    const updateCmd = section
        .command('update [id]')
        .description('Update a section')
        .option('--name <name>', 'New section name')
        .option(
            '--description <text>',
            'New description (markdown); pipe empty input via --stdin to clear',
        )
        .option('--stdin', 'Read section description from stdin')
        .option('--json', 'Output the updated section as JSON')
        .option('--dry-run', 'Preview what would happen without executing')
        .action((id, options) => {
            if (!id) {
                failWithUsage(updateCmd)
                return
            }
            return updateSection(id, options)
        })

    const reorderCmd = section
        .command('reorder [ref]')
        .description('Reorder a section within a project')
        .option('--section <ref>', 'Section name or id:xxx')
        .option('--project <ref>', 'Project name or id:xxx (required)')
        .option('--before <ref>', 'Place before this sibling section')
        .option('--after <ref>', 'Place after this sibling section')
        .option('--position <n>', 'Move to a 0-indexed position within the project', parseOrderArg)
        .option('--json', 'Output the new ordering as JSON')
        .option('--dry-run', 'Preview what would happen without executing')
        .addHelpText(
            'after',
            `
Examples:
  td section reorder "Review" --project "Roadmap" --before "Done"
  td section reorder "Review" --project "Roadmap" --after "In Progress"
  td section reorder --section "Review" --project "Roadmap" --position 0 --dry-run
  td section reorder "Review" --project "Roadmap" --position 2 --json`,
        )
        .action((ref, options) => {
            if (ref && options.section) {
                throw new CliError(
                    'CONFLICTING_OPTIONS',
                    'Cannot specify section both as argument and --section flag',
                )
            }
            const sectionRef = ref || options.section
            if (!sectionRef) {
                failWithUsage(reorderCmd)
                return
            }
            return reorderSection(sectionRef, options)
        })

    const archivedCmd = section
        .command('archived [project]')
        .description('List the archived sections of a project')
        .option('--project <ref>', 'Project name or id:xxx')
        .option('--limit <n>', 'Limit number of results (default: 300)', parseLimit)
        .option('--cursor <cursor>', CURSOR_DESCRIPTION)
        .option('--all', 'Fetch all results (no limit)')
        .option('--json', 'Output as JSON')
        .option('--ndjson', 'Output as newline-delimited JSON')
        .option('--ids-only', 'Output only IDs, one per line')
        .option('--full', 'Include all fields in JSON output')
        .option('--show-urls', 'Show web app URLs for each section')
        .addHelpText(
            'after',
            `
Examples:
  td section archived "Roadmap"
  td section archived --project "Roadmap" --json
  td section unarchive "Q3 planning" --project "Roadmap"`,
        )
        .action(
            (
                projectArg: string | undefined,
                options: PaginatedViewOptions & { project?: string },
            ) => {
                if (projectArg && options.project) {
                    throw new CliError(
                        'CONFLICTING_OPTIONS',
                        'Cannot specify project both as argument and --project flag',
                    )
                }
                const project = projectArg || options.project
                if (!project) {
                    failWithUsage(archivedCmd)
                    return
                }
                return listArchivedSections(project, options)
            },
        )

    const archiveCmd = section
        .command('archive [ref]')
        .description('Archive a section by id:xxx, or by name with --project')
        .option('--project <ref>', 'Find the section by name in this project (name or id:xxx)')
        .option('--dry-run', 'Preview what would happen without executing')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(archiveCmd)
                return
            }
            return archiveSection(ref, options)
        })

    const unarchiveCmd = section
        .command('unarchive [ref]')
        .description('Unarchive a section by id:xxx, or by name with --project')
        .option(
            '--project <ref>',
            "Find the section by name among this project's archived sections (name or id:xxx)",
        )
        .option('--dry-run', 'Preview what would happen without executing')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(unarchiveCmd)
                return
            }
            return unarchiveSection(ref, options)
        })

    const browseCmd = section
        .command('browse [id]')
        .description('Open section in browser (requires id:xxx)')
        .action((id) => {
            if (!id) {
                failWithUsage(browseCmd)
                return
            }
            return browseSection(id)
        })
}
