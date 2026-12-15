/**
 * Formats a concise domain or repository path label from real project metadata.
 */
export function getMediaChromeLabel(project) {
  if (project?.liveUrl) {
    return project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }
  if (project?.repoUrl) {
    return project.repoUrl.replace(/^https?:\/\/(www\.)?github\.com\//i, '').replace(/\/$/, '');
  }
  return project?.slug || '';
}

export function getRepoPath(project) {
  if (project?.repoUrl) {
    const cleaned = project.repoUrl
      .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
      .replace(/\/+$/, '');
    if (cleaned) return cleaned;
  }
  return project?.slug || '';
}

export function getProjectRefId(project) {
  if (project?.id !== undefined && project?.id !== null && project?.id !== '') {
    const num = Number(project.id);
    if (Number.isFinite(num)) {
      return `ID.${String(num).padStart(2, '0')}`;
    }
    return `ID.${project.id}`;
  }
  return project?.slug || '';
}
