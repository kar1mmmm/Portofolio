export function createProjectsController(projectsService) {
  return {
    async list(req, res) {
      const { items, meta } = await projectsService.listProjects(req.validated.query);
      return res.status(200).json({
        success: true,
        data: items,
        meta,
      });
    },

    async detail(req, res) {
      const project = await projectsService.getProjectBySlug(req.validated.params.slug);
      return res.status(200).json({
        success: true,
        data: project,
      });
    },
  };
}
