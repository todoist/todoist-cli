import { getApi } from '../../lib/api/core.js'
import { isQuiet } from '../../lib/global-args.js'
import { printDryRun } from '../../lib/output.js'
import { lenientIdRef } from '../../lib/refs.js'
import { resolveSectionInProject } from './helpers.js'

export async function unarchiveSection(
    sectionRef: string,
    options: { project?: string; dryRun?: boolean },
): Promise<void> {
    const id = options.project ? undefined : lenientIdRef(sectionRef, 'section')
    const api = await getApi()
    const section = id
        ? await api.getSection(id)
        : await resolveSectionInProject(api, sectionRef, options.project!, 'archived')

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
