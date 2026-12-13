/**
 * Formats a concise domain or repository chrome label for project viewport headers.
 */
export function getMediaChromeLabel(project) {
  if (project?.liveUrl) {
    return project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }
  if (project?.repoUrl) {
    return project.repoUrl.replace(/^https?:\/\/github\.com\//, '');
  }
  return project?.slug || '';
}
