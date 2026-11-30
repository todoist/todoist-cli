import { getApi } from '../../lib/api/core.js'
import { isQuiet } from '../../lib/global-args.js'
import { printDryRun } from '../../lib/output.js'
import { lenientIdRef, resolveSectionInProject } from '../../lib/refs.js'

export async function archiveSection(
    sectionRef: string,
    options: { project?: string; dryRun?: boolean },
): Promise<void> {
    const api = await getApi()
    const section = options.project
        ? await resolveSectionInProject(api, sectionRef, options.project, 'active')
        : await api.getSection(lenientIdRef(sectionRef, 'section'))

    if (section.isArchived) {
        console.log('Section already archived.')
        return
    }

    if (options.dryRun) {
        printDryRun('archive section', { Section: section.name })
        return
    }

    await api.archiveSection(section.id)
    if (!isQuiet()) console.log(`Archived: ${section.name} (id:${section.id})`)
}
