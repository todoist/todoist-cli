import { getApi } from '../../lib/api/core.js'
import { isQuiet } from '../../lib/global-args.js'
import { printDryRun } from '../../lib/output.js'
import { lenientIdRef, resolveSectionInProject } from '../../lib/refs.js'

export async function unarchiveSection(
    sectionRef: string,
    options: { project?: string; dryRun?: boolean },
): Promise<void> {
    const api = await getApi()
    const section = options.project
        ? await resolveSectionInProject(api, sectionRef, options.project, 'archived')
        : await api.getSection(lenientIdRef(sectionRef, 'section'))

    if (!section.isArchived) {
        console.log('Section is not archived.')
        return
    }

    if (options.dryRun) {
        printDryRun('unarchive section', { Section: section.name })
        return
    }

    await api.unarchiveSection(section.id)
    if (!isQuiet()) console.log(`Unarchived: ${section.name} (id:${section.id})`)
}
