/** Shared name that links a project's cover in the list to its project-page hero image. */
export function coverTransitionName(projectId: string): string {
  return `cover-${projectId.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}
