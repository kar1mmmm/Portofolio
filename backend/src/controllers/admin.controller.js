export function createAdminController(adminService, contentService) {
  return {
    async getStats(_req, res) {
      const stats = await adminService.getStats();
      return res.status(200).json({ success: true, data: stats });
    },

    async listProjects(_req, res) {
      const projects = await adminService.listAllProjects();
      return res.status(200).json({ success: true, data: projects });
    },

    async createProject(req, res) {
      const created = await adminService.createProject(req.validated.body);
      return res.status(201).json({ success: true, data: created });
    },

    async updateProject(req, res) {
      const updated = await adminService.updateProject(req.validated.params.id, req.validated.body);
      return res.status(200).json({ success: true, data: updated });
    },

    async deleteProject(req, res) {
      const result = await adminService.deleteProject(req.validated.params.id);
      return res.status(200).json({ success: true, data: result });
    },

    async listCategories(_req, res) {
      const categories = await adminService.listCategories();
      return res.status(200).json({ success: true, data: categories });
    },

    async createCategory(req, res) {
      const created = await adminService.createCategory(req.validated.body);
      return res.status(201).json({ success: true, data: created });
    },

    async updateCategory(req, res) {
      const updated = await adminService.updateCategory(
        req.validated.params.id,
        req.validated.body
      );
      return res.status(200).json({ success: true, data: updated });
    },

    async deleteCategory(req, res) {
      const result = await adminService.deleteCategory(req.validated.params.id);
      return res.status(200).json({ success: true, data: result });
    },

    async getContent(_req, res) {
      const { content, updatedAtByKey } = await contentService.getAllContent({
        includeDrafts: true,
      });
      return res.status(200).json({
        success: true,
        data: content,
        meta: { updatedAtByKey },
      });
    },

    async updateContent(req, res) {
      const updated = await contentService.updateSection(
        req.validated.params.key,
        req.validated.body.data
      );
      return res.status(200).json({ success: true, data: updated });
    },

    async listMessages(req, res) {
      const { items, meta } = await adminService.listMessages(req.validated.query);
      return res.status(200).json({ success: true, data: items, meta });
    },

    async updateMessage(req, res) {
      const updated = await adminService.updateMessageReadStatus(
        req.validated.params.id,
        req.validated.body.isRead
      );
      return res.status(200).json({ success: true, data: updated });
    },

    async deleteMessage(req, res) {
      const result = await adminService.deleteMessage(req.validated.params.id);
      return res.status(200).json({ success: true, data: result });
    },
  };
}
