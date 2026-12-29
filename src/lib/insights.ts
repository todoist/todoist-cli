import { CliError } from './errors.js'

export const PROJECT_HEALTH_PLAN = 'Project health needs a workspace project on a Business plan'

export const PROJECT_INSIGHTS_PLAN =
    'Project insights need Pro (not Pro Legacy) for a personal project, or Business for a workspace project'

/** The refusal for health on a personal project, naming the project when known. */
export function personalProjectHealthError(projectName?: string, hints: string[] = []): CliError {
    const project = projectName ? `"${projectName}"` : 'this'
    return new CliError(
        'INSIGHTS_UNAVAILABLE',
        `Project health only covers workspace projects, and ${project} is a personal project.`,
        [PROJECT_HEALTH_PLAN, ...hints],
    )
}
