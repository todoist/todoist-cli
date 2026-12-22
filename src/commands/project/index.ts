import { Command, Option } from 'commander'
import { withCaseInsensitiveChoices } from '../../lib/completion.js'
import { CURSOR_DESCRIPTION } from '../../lib/constants.js'
import { CliError } from '../../lib/errors.js'
import { failWithUsage } from '../../lib/missing-argument.js'
import { parseOrderArg } from '../../lib/order.js'
import { parseLimit } from '../../lib/pagination.js'
import { wholeNumberParser } from '../../lib/whole-number.js'
import { showProjectActivityStats } from './activity-stats.js'
import { analyzeHealth } from './analyze-health.js'
import { archiveProject } from './archive.js'
import { archivedCount } from './archived-count.js'
import { listArchivedProjects } from './archived.js'
import { browseProject } from './browse.js'
import { listCollaborators } from './collaborators.js'
import { createProjectFrom, hasCreateSource, validateCreateFrom } from './create-from.js'
import { createProject } from './create.js'
import { deleteProject } from './delete.js'
import { exportProject, type ExportOptions } from './export.js'
import { showProjectHealth } from './health.js'
import { ICON_CHOICES, VIEW_STYLE_CHOICES } from './helpers.js'
import { importIntoProject, type ImportOptions } from './import.js'
import { joinProjectCmd } from './join.js'
import { listProjects } from './list.js'
import { moveProject } from './move.js'
import { showPermissions } from './permissions.js'
import { showProjectProgress } from './progress.js'
import { reorderProject } from './reorder.js'
import {
    saveProjectAsTemplate,
    TEMPLATE_COLOR_KEYS,
    type SaveAsTemplateOptions,
} from './save-as-template.js'
import { shareProject } from './share.js'
import { unarchiveProject } from './unarchive.js'
import { updateProject } from './update.js'
import { viewProject } from './view.js'

export { viewProject } from './view.js'

export function registerProjectCommand(program: Command): void {
    const project = program
        .command('project')
        .description('Manage projects')
        .addHelpText(
            'after',
            `
Examples:
  td project list
  td project create --name "New Project" --color blue
  td project view "Roadmap" --detailed`,
        )

    project
        .command('list')
        .description('List all projects, or search by name')
        .option('--search <query>', 'Search projects by name')
        .option('--limit <n>', 'Limit number of results (default: 50)', parseLimit)
        .option('--cursor <cursor>', CURSOR_DESCRIPTION)
        .option('--all', 'Fetch all results (no limit)')
        .option('--personal', 'Show only personal projects')
        .option('--json', 'Output as JSON')
        .option('--ndjson', 'Output as newline-delimited JSON')
        .option('--ids-only', 'Output only IDs, one per line')
        .option('--full', 'Include all fields in JSON output')
        .option('--show-urls', 'Show web app URLs for each project')
        .action(listProjects)

    project
        .command('view [ref]', { isDefault: true })
        .description('View project details')
        .option('--json', 'Output as JSON')
        .option('--ndjson', 'Output as newline-delimited JSON')
        .option('--full', 'Include all fields in JSON output')
        .option('--detailed', 'Include sections, collaborators, notes, and comment count')
        .option('--raw', 'Disable markdown rendering')
        .option('--show-urls', 'Show web app URLs for each task')
        .option(
            '--include-children',
            'List direct sub-projects, flagging which have sub-projects of their own',
        )
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(project)
                return
            }
            return viewProject(ref, options)
        })

    const collaboratorsCmd = project
        .command('collaborators [ref]')
        .description('List project collaborators')
        .option('--json', 'Output as JSON')
        .option('--ndjson', 'Output as newline-delimited JSON')
        .option('--ids-only', 'Output only IDs, one per line')
        .option('--full', 'Include all fields in JSON output')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(collaboratorsCmd)
                return
            }
            return listCollaborators(ref, options)
        })

    const deleteCmd = project
        .command('delete [ref]')
        .description('Delete a project (must have no uncompleted tasks)')
        .option('--yes', 'Confirm deletion')
        .option('--dry-run', 'Preview what would happen without executing')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(deleteCmd)
                return
            }
            return deleteProject(ref, options)
        })

    const createCmd = project
        .command('create')
        .description('Create a project, empty or from a CSV file or a template')
        .option('--name <name>', 'Project name (required, except with --from-template)')
        .option('--color <color>', 'Project color')
        .addOption(
            withCaseInsensitiveChoices(new Option('--icon <icon>', 'Project icon'), ICON_CHOICES),
        )
        .option('--favorite', 'Mark as favorite')
        .option('--parent <ref>', 'Parent project (name or id:xxx)')
        .addOption(
            withCaseInsensitiveChoices(
                new Option('--view-style <style>', 'View style (list, board, calendar, or table)'),
                VIEW_STYLE_CHOICES,
            ),
        )
        .option('--description <text>', 'Project description (markdown)')
        .option('--stdin', 'Read project description from stdin')
        .option('--from-csv <path>', 'Create the project from a CSV file')
        .option(
            '--from-template <id>',
            'Create the project from a template: a gallery slug or a UT_ template ID. Named after the template unless --name is given',
        )
        .option('--file-name <name>', 'Override the file name sent to the API (--from-csv only)')
        .option('--locale <locale>', 'Language of the template content (--from-template only)')
        .option(
            '--workspace <ref>',
            'Workspace to create the project in (--from-csv or --from-template only)',
        )
        .option('--folder <ref>', 'Workspace folder (--from-template with --workspace only)')
        .option('--json', 'Output the created project as JSON')
        .option('--dry-run', 'Preview what would happen without executing')
        .addHelpText(
            'after',
            `
Examples:
  td project create --name "New Project" --color blue
  td project create --name "Q2 plan" --from-csv plan.csv
  td project create --from-template product-launch --workspace "Acme" --folder "Marketing"`,
        )
        .action((options) => {
            if (hasCreateSource(options)) {
                return createProjectFrom(options)
            }
            validateCreateFrom(options)
            if (!options.name) {
                failWithUsage(createCmd)
                return
            }
            return createProject(options)
        })

    const updateCmd = project
        .command('update [ref]')
        .description('Update a project')
        .option('--name <name>', 'New name')
        .option('--color <color>', 'New color')
        .addOption(
            withCaseInsensitiveChoices(new Option('--icon <icon>', 'New icon'), ICON_CHOICES),
        )
        .option('--no-icon', 'Restore the default icon')
        .option('--favorite', 'Mark as favorite')
        .option('--no-favorite', 'Remove from favorites')
        .option('--folder <ref>', 'Move into a folder by name or id:xxx (workspace projects only)')
        .option('--no-folder', 'Remove from folder (workspace projects only)')
        .option('--parent <ref>', 'Re-nest under a personal parent project (name or id:xxx)')
        .option('--no-parent', 'Move to top level (no parent)')
        .addOption(
            withCaseInsensitiveChoices(
                new Option('--view-style <style>', 'View style (list, board, calendar, or table)'),
                VIEW_STYLE_CHOICES,
            ),
        )
        .option(
            '--description <text>',
            'New description (markdown); pipe empty input via --stdin to clear',
        )
        .option('--stdin', 'Read project description from stdin')
        .option('--json', 'Output the updated project as JSON')
        .option('--dry-run', 'Preview what would happen without executing')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(updateCmd)
                return
            }
            return updateProject(ref, options)
        })

    const exportCmd = project
        .command('export [ref]')
        .description('Export a project as a CSV file, like the app\'s "Export as CSV"')
        .option('--project <ref>', 'Project reference (name or id:xxx)')
        .option('--relative-dates', 'Use relative dates in the export')
        .option('--output <path>', 'Write to file instead of stdout')
        .option('--json', 'Output as JSON')
        .addHelpText(
            'after',
            `
Examples:
  td project export "Roadmap" --output roadmap.csv
  td project export "Roadmap" --relative-dates > roadmap.csv`,
        )
        .action((ref: string | undefined, options: ExportOptions) => {
            if (ref && options.project) {
                throw new CliError(
                    'CONFLICTING_OPTIONS',
                    'Cannot specify project both as argument and --project flag',
                )
            }
            const projectRef = ref || options.project
            if (!projectRef) {
                failWithUsage(exportCmd)
                return
            }
            return exportProject(projectRef, options)
        })

    const importCmd = project
        .command('import [ref]')
        .description('Import a CSV file or a template into an existing project')
        .option('--project <ref>', 'Project reference (name or id:xxx)')
        .option('--from-csv <path>', 'CSV file to import, like the app\'s "Import from CSV"')
        .option('--from-template <id>', 'Template to import: a gallery slug or a UT_ template ID')
        .option('--file-name <name>', 'Override the file name sent to the API (--from-csv only)')
        .option('--locale <locale>', 'Language of the template content (--from-template only)')
        .option('--json', 'Output as JSON')
        .option('--dry-run', 'Preview what would happen without executing')
        .addHelpText(
            'after',
            `
Examples:
  td project import "Roadmap" --from-csv roadmap.csv
  td project import "Roadmap" --from-template product-launch --locale fr`,
        )
        .action((ref: string | undefined, options: ImportOptions) => {
            if (ref && options.project) {
                throw new CliError(
                    'CONFLICTING_OPTIONS',
                    'Cannot specify project both as argument and --project flag',
                )
            }
            const projectRef = ref || options.project
            if (!projectRef) {
                failWithUsage(importCmd)
                return
            }
            return importIntoProject(projectRef, options)
        })

    const saveAsTemplateCmd = project
        .command('save-as-template [ref]')
        .description('Save a project as a template, like the app\'s "Save as template"')
        .option('--project <ref>', 'Project reference (name or id:xxx)')
        .option('--name <name>', "Template name (default: the project's name)")
        .requiredOption('--description <text>', 'Description shown with the template')
        .addOption(
            withCaseInsensitiveChoices(
                new Option('--color <color>', "Template color (default: the project's color)"),
                [...TEMPLATE_COLOR_KEYS],
            ),
        )
        .option(
            '--for-workspace',
            "Save to the project's workspace, keeping assignees (the default for a workspace project)",
        )
        .option('--personal', 'Save to your personal templates instead of the workspace')
        .option('--share', 'Share a workspace template with its members (the default)')
        .option('--no-share', "Don't share a workspace template with its members")
        .option('--json', 'Output the saved template as JSON')
        .option('--dry-run', 'Preview what would happen without executing')
        .addHelpText(
            'after',
            `
A workspace project's template is saved to its workspace and shared with its
members, unless the project is restricted. A guest of the workspace can't save
its projects as templates, and nothing is saved if your role in it can't be read.
A personal project's template is saved to your personal templates.

Each run saves a new template. Delete one with td template delete <id>.

Examples:
  td project save-as-template "Onboarding" --description "Steps for a new hire"
  td project save-as-template "Launch plan" --name "Launch" --description "Our launch steps" --no-share
  td project save-as-template "Launch plan" --description "My launch steps" --personal`,
        )
        .action((ref: string | undefined, options: SaveAsTemplateOptions) => {
            if (ref && options.project) {
                throw new CliError(
                    'CONFLICTING_OPTIONS',
                    'Cannot specify project both as argument and --project flag',
                )
            }
            const projectRef = ref || options.project
            if (!projectRef) {
                failWithUsage(saveAsTemplateCmd)
                return
            }
            return saveProjectAsTemplate(projectRef, options)
        })

    const archiveCmd = project
        .command('archive [ref]')
        .description('Archive a project')
        .option('--dry-run', 'Preview what would happen without executing')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(archiveCmd)
                return
            }
            return archiveProject(ref, options)
        })

    const unarchiveCmd = project
        .command('unarchive [ref]')
        .description('Unarchive a project')
        .option('--dry-run', 'Preview what would happen without executing')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(unarchiveCmd)
                return
            }
            return unarchiveProject(ref, options)
        })

    const browseCmd = project
        .command('browse [ref]')
        .description('Open project in browser')
        .action((ref) => {
            if (!ref) {
                failWithUsage(browseCmd)
                return
            }
            return browseProject(ref)
        })

    const moveCmd = project
        .command('move [ref]')
        .description('Move project between personal and workspace')
        .option('--to-workspace <ref>', 'Target workspace (name or id:xxx)')
        .option('--to-personal', 'Move to personal')
        .option('--folder <ref>', 'Target folder in workspace (name or id:xxx)')
        .option('--visibility <level>', 'Access visibility (restricted, team, public)')
        .option('--yes', 'Confirm move')
        .option('--dry-run', 'Preview what would happen without executing')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(moveCmd)
                return
            }
            return moveProject(ref, options)
        })

    const reorderCmd = project
        .command('reorder [ref]')
        .description('Reorder a personal project among its siblings')
        .option('--before <ref>', 'Place before this sibling (name or id:xxx)')
        .option('--after <ref>', 'Place after this sibling (name or id:xxx)')
        .option('--position <n>', 'Move to a 0-indexed position among siblings', parseOrderArg)
        .option('--json', 'Output the new ordering as JSON')
        .option('--dry-run', 'Preview what would happen without executing')
        .addHelpText(
            'after',
            `
Examples:
  td project reorder "Roadmap" --before "Marketing"
  td project reorder "Roadmap" --after "Marketing"
  td project reorder "Roadmap" --position 0`,
        )
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(reorderCmd)
                return
            }
            return reorderProject(ref, options)
        })

    project
        .command('archived')
        .description('List archived projects')
        .option('--limit <n>', 'Limit number of results (default: 50)', parseLimit)
        .option('--cursor <cursor>', CURSOR_DESCRIPTION)
        .option('--all', 'Fetch all results (no limit)')
        .option('--json', 'Output as JSON')
        .option('--ndjson', 'Output as newline-delimited JSON')
        .option('--ids-only', 'Output only IDs, one per line')
        .option('--full', 'Include all fields in JSON output')
        .option('--show-urls', 'Show web app URLs for each project')
        .action(listArchivedProjects)

    project
        .command('archived-count')
        .description('Count archived projects')
        .option('--workspace <ref>', 'Filter to a workspace (name or id:xxx)')
        .option('--joined', 'Count only joined projects')
        .option('--json', 'Output as JSON')
        .action(archivedCount)

    project
        .command('permissions')
        .description('Show project permission mappings by role')
        .option('--json', 'Output as JSON')
        .action(showPermissions)

    project
        .command('join <id>')
        .description('Join a shared project')
        .option('--json', 'Output the joined project as JSON')
        .option('--dry-run', 'Preview what would happen without executing')
        .action((id, options) => {
            return joinProjectCmd(id, options)
        })

    const shareCmd = project
        .command('share [project] [email]')
        .description('Invite a collaborator to a project')
        .option('--project <ref>', 'Project name or id:xxx (alias for the positional project)')
        .addOption(
            withCaseInsensitiveChoices(
                new Option(
                    '--role <role>',
                    'Workspace role (workspace projects only; default: member)',
                ),
                ['guest', 'member', 'admin'],
            ),
        )
        .option('--message <msg>', 'Optional invitation message')
        .option(
            '--auto-invite',
            'If the email is not yet a workspace member, invite them to the workspace first (workspace projects only)',
        )
        .option('--json', 'Output the result as JSON')
        .option('--dry-run', 'Preview what would happen without executing')
        .addHelpText(
            'after',
            `
Examples:
  td project share "Roadmap" alice@example.com
  td project share --project "Roadmap" alice@example.com
  td project share "Team Plan" bob@example.com --role guest --auto-invite`,
        )
        .action((projectArg, emailArg, options) => {
            // The project is provided either positionally or via --project, never both.
            // In --project mode the sole positional is the collaborator email.
            let projectRef: string | undefined
            let email: string | undefined
            if (options.project !== undefined) {
                if (emailArg !== undefined) {
                    throw new CliError(
                        'CONFLICTING_OPTIONS',
                        'Cannot specify the project both positionally and via --project.',
                    )
                }
                projectRef = options.project
                email = projectArg
            } else {
                projectRef = projectArg
                email = emailArg
            }

            if (projectRef === undefined) {
                failWithUsage(shareCmd)
                return
            }
            if (email === undefined) {
                throw new CliError(
                    'MISSING_EMAIL',
                    'Specify the email of the collaborator to invite.',
                    ['Usage: td project share <project> <email>'],
                )
            }
            return shareProject(projectRef, email, options)
        })

    const progressCmd = project
        .command('progress [ref]')
        .description('Show project completion progress')
        .option('--json', 'Output as JSON')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(progressCmd)
                return
            }
            return showProjectProgress(ref, options)
        })

    const healthCmd = project
        .command('health [ref]')
        .description('Show project health status and recommendations')
        .option('--json', 'Output as JSON')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(healthCmd)
                return
            }
            return showProjectHealth(ref, options)
        })

    const activityStatsCmd = project
        .command('activity-stats [ref]')
        .description('Show project activity statistics')
        .option('--json', 'Output as JSON')
        .option(
            '--weeks <n>',
            'Number of weeks of data (1-12)',
            wholeNumberParser({
                code: 'INVALID_WEEKS',
                name: 'number of weeks',
                hint: 'Use a whole number of weeks from 1 to 12',
                min: 1,
                max: 12,
            }),
        )
        .option('--include-weekly', 'Include weekly rollup counts')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(activityStatsCmd)
                return
            }
            return showProjectActivityStats(ref, options)
        })

    const analyzeHealthCmd = project
        .command('analyze-health [ref]')
        .description('Trigger a new health analysis for a project')
        .option('--json', 'Output as JSON')
        .option('--dry-run', 'Preview what would happen without executing')
        .action((ref, options) => {
            if (!ref) {
                failWithUsage(analyzeHealthCmd)
                return
            }
            return analyzeHealth(ref, options)
        })
}
