import { printDryRun } from '@todoist/cli-core'
import { getApi } from '../../lib/api/core.js'
import { CliError } from '../../lib/errors.js'
import { openLocalFileAsBlob } from '../../lib/local-file.js'
import { formatImportResult } from '../../lib/output.js'
import { resolveProjectRef } from '../../lib/refs.js'

export interface ImportOptions extends SourceOptions {
    project?: string
    json?: boolean
    dryRun?: boolean
}

/** The options every command with `--from-csv` and `--from-template` shares. */
export interface SourceOptions {
    fromCsv?: string
    fromTemplate?: string
    fileName?: string
    locale?: string
}

/**
 * Checks the rules every command with `--from-csv` and `--from-template` shares:
 * at most one source, no empty source (such as an unset shell variable), and
 * each source-specific option only with its source.
 */
export function validateSourceOptions(options: SourceOptions): void {
    if (options.fromCsv !== undefined && options.fromTemplate !== undefined) {
        throw new CliError(
            'CONFLICTING_OPTIONS',
            'Use either --from-csv or --from-template, not both',
        )
    }
    if (options.fromCsv !== undefined && !options.fromCsv.trim()) {
        throw new CliError('INVALID_OPTIONS', '--from-csv needs the path to a CSV file')
    }
    if (options.fromTemplate !== undefined && !options.fromTemplate.trim()) {
        throw new CliError('INVALID_OPTIONS', '--from-template needs a template ID')
    }
    if (options.fileName !== undefined && options.fromCsv === undefined) {
        throw new CliError('INVALID_OPTIONS', '--file-name only applies with --from-csv')
    }
    if (options.locale !== undefined && options.fromTemplate === undefined) {
        throw new CliError('INVALID_OPTIONS', '--locale only applies with --from-template')
    }
}

/**
 * Checks that exactly one source is given, and that each source-specific option
 * comes with its source, before anything is read or sent.
 */
export function validateImportSource(options: ImportOptions): void {
    if (options.fromCsv === undefined && options.fromTemplate === undefined) {
        throw new CliError(
            'INVALID_OPTIONS',
            'Specify what to import: --from-csv or --from-template',
            [
                'td project import "Roadmap" --from-csv roadmap.csv',
                'td project import "Roadmap" --from-template product-launch',
            ],
        )
    }
    validateSourceOptions(options)
}

type ImportSource =
    | { kind: 'csv'; csv: Awaited<ReturnType<typeof openLocalFileAsBlob>> }
    | { kind: 'template'; templateId: string }

/** Validates the options and opens the CSV, if that is the source, before any API call. */
async function loadImportSource(options: ImportOptions): Promise<ImportSource> {
    validateImportSource(options)
    if (options.fromCsv !== undefined) {
        return {
            kind: 'csv',
            csv: await openLocalFileAsBlob({ file: options.fromCsv, fileName: options.fileName }),
        }
    }
    return { kind: 'template', templateId: options.fromTemplate ?? '' }
}

export async function importIntoProject(projectRef: string, options: ImportOptions): Promise<void> {
    const source = await loadImportSource(options)

    if (options.dryRun) {
        if (source.kind === 'csv') {
            printDryRun('import CSV into project', {
                Project: projectRef,
                CSV: source.csv.filePath,
                'File name': options.fileName,
            })
        } else {
            printDryRun('import template into project', {
                Project: projectRef,
                Template: source.templateId,
                Locale: options.locale,
            })
        }
        return
    }

    const api = await getApi()
    const project = await resolveProjectRef(api, projectRef)

    const result =
        source.kind === 'csv'
            ? await api.importCsvIntoProject({
                  projectId: project.id,
                  file: source.csv.blob,
                  fileName: source.csv.fileName,
              })
            : await api.importTemplateFromId({
                  projectId: project.id,
                  templateId: source.templateId,
                  locale: options.locale,
              })

    if (options.json) {
        console.log(JSON.stringify(result, null, 2))
        return
    }

    console.log(`Imported into: ${project.name}`)
    formatImportResult(result, 'Nothing imported: no tasks, sections or comments')
}
