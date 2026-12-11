export function createContentController(contentService) {
  return {
    async getAll(_req, res) {
      const { content, updatedAtByKey } = await contentService.getAllContent();
      return res.status(200).json({
        success: true,
        data: content,
        meta: { updatedAtByKey },
      });
    },
  };
}
