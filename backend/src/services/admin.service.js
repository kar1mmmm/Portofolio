import { AppError } from '../utils/errors.js';

const adminProjectSelect = {
  id: true,
  slug: true,
  title: true,
  shortDescription: true,
  fullDescription: true,
  role: true,
  year: true,
  featured: true,
  sortOrder: true,
  repoUrl: true,
  liveUrl: true,
  thumbnailUrl: true,
  thumbnailAlt: true,
  techStack: true,
  highlights: true,
  categoryId: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: {
      id: true,
      slug: true,
      name: true,
    },
  },
  images: {
    select: {
      id: true,
      url: true,
      alt: true,
      caption: true,
      sortOrder: true,
    },
    orderBy: { sortOrder: 'asc' },
  },
};

export function createAdminService(prismaClient) {
  const runInTransaction = async (fn) => {
    if (typeof prismaClient.$transaction === 'function') {
      return prismaClient.$transaction(fn);
    }
    return fn(prismaClient);
  };

  return {
    async getStats() {
      const [projectsCount, categoriesCount, totalMessages, unreadMessages, latestSections] =
        await Promise.all([
          prismaClient.project.count(),
          prismaClient.category.count(),
          prismaClient.contactMessage.count(),
          prismaClient.contactMessage.count({ where: { isRead: false } }),
          prismaClient.siteSection.findMany({
            select: { updatedAt: true },
            orderBy: { updatedAt: 'desc' },
            take: 1,
          }),
        ]);

      return {
        projectsCount,
        categoriesCount,
        totalMessages,
        unreadMessages,
        lastContentUpdatedAt: latestSections[0]?.updatedAt
          ? latestSections[0].updatedAt.toISOString()
          : null,
      };
    },

    async listAllProjects() {
      return prismaClient.project.findMany({
        select: adminProjectSelect,
        orderBy: [{ sortOrder: 'asc' }, { year: 'desc' }, { id: 'asc' }],
      });
    },

    async createProject(payload) {
      const category = await prismaClient.category.findUnique({
        where: { id: payload.categoryId },
        select: { id: true },
      });
      if (!category) {
        throw new AppError(404, 'NOT_FOUND', 'Kategori proyek tidak ditemukan.');
      }

      const { images = [], ...projectFields } = payload;

      return runInTransaction(async (tx) => {
        const created = await tx.project.create({
          data: projectFields,
          select: { id: true },
        });

        if (images.length > 0) {
          await tx.projectImage.createMany({
            data: images.map((img, index) => ({
              projectId: created.id,
              url: img.url,
              alt: img.alt,
              caption: img.caption ?? null,
              sortOrder: img.sortOrder ?? index + 1,
            })),
          });
        }

        return tx.project.findUnique({
          where: { id: created.id },
          select: adminProjectSelect,
        });
      });
    },

    async updateProject(id, payload) {
      const [existing, category] = await Promise.all([
        prismaClient.project.findUnique({ where: { id }, select: { id: true } }),
        prismaClient.category.findUnique({ where: { id: payload.categoryId }, select: { id: true } }),
      ]);

      if (!existing) {
        throw new AppError(404, 'NOT_FOUND', 'Proyek tidak ditemukan.');
      }
      if (!category) {
        throw new AppError(404, 'NOT_FOUND', 'Kategori proyek tidak ditemukan.');
      }

      const { images = [], ...projectFields } = payload;

      return runInTransaction(async (tx) => {
        await tx.project.update({
          where: { id },
          data: projectFields,
          select: { id: true },
        });

        await tx.projectImage.deleteMany({ where: { projectId: id } });

        if (images.length > 0) {
          await tx.projectImage.createMany({
            data: images.map((img, index) => ({
              projectId: id,
              url: img.url,
              alt: img.alt,
              caption: img.caption ?? null,
              sortOrder: img.sortOrder ?? index + 1,
            })),
          });
        }

        return tx.project.findUnique({
          where: { id },
          select: adminProjectSelect,
        });
      });
    },

    async deleteProject(id) {
      const existing = await prismaClient.project.findUnique({
        where: { id },
        select: { id: true },
      });
      if (!existing) {
        throw new AppError(404, 'NOT_FOUND', 'Proyek tidak ditemukan.');
      }

      await prismaClient.project.delete({ where: { id } });
      return { deletedId: id };
    },

    async listCategories() {
      const categories = await prismaClient.category.findMany({
        select: {
          id: true,
          slug: true,
          name: true,
          sortOrder: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: { projects: true },
          },
        },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      });

      return categories.map((cat) => ({
        id: cat.id,
        slug: cat.slug,
        name: cat.name,
        sortOrder: cat.sortOrder,
        projectCount: cat._count.projects,
        createdAt: cat.createdAt,
        updatedAt: cat.updatedAt,
      }));
    },

    async createCategory(payload) {
      const created = await prismaClient.category.create({
        data: payload,
        select: {
          id: true,
          slug: true,
          name: true,
          sortOrder: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      return { ...created, projectCount: 0 };
    },

    async updateCategory(id, payload) {
      const existing = await prismaClient.category.findUnique({
        where: { id },
        select: { id: true },
      });
      if (!existing) {
        throw new AppError(404, 'NOT_FOUND', 'Kategori tidak ditemukan.');
      }

      const updated = await prismaClient.category.update({
        where: { id },
        data: payload,
        select: {
          id: true,
          slug: true,
          name: true,
          sortOrder: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: { projects: true },
          },
        },
      });

      return {
        id: updated.id,
        slug: updated.slug,
        name: updated.name,
        sortOrder: updated.sortOrder,
        projectCount: updated._count.projects,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      };
    },

    async deleteCategory(id) {
      const existing = await prismaClient.category.findUnique({
        where: { id },
        select: {
          id: true,
          _count: {
            select: { projects: true },
          },
        },
      });
      if (!existing) {
        throw new AppError(404, 'NOT_FOUND', 'Kategori tidak ditemukan.');
      }
      if (existing._count.projects > 0) {
        throw new AppError(
          409,
          'CATEGORY_IN_USE',
          'Kategori tidak dapat dihapus karena masih digunakan oleh proyek.'
        );
      }

      await prismaClient.category.delete({ where: { id } });
      return { deletedId: id };
    },

    async listMessages({ page = 1, limit = 20, unreadOnly }) {
      const where = {};
      if (unreadOnly === 'true') {
        where.isRead = false;
      } else if (unreadOnly === 'false') {
        where.isRead = true;
      }

      const skip = (page - 1) * limit;

      const [items, total, unreadCount] = await Promise.all([
        prismaClient.contactMessage.findMany({
          where,
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            subject: true,
            message: true,
            isRead: true,
            createdAt: true,
          },
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
          skip,
          take: limit,
        }),
        prismaClient.contactMessage.count({ where }),
        prismaClient.contactMessage.count({ where: { isRead: false } }),
      ]);

      return {
        items,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
          unreadCount,
        },
      };
    },

    async updateMessageReadStatus(id, isRead) {
      const existing = await prismaClient.contactMessage.findUnique({
        where: { id },
        select: { id: true },
      });
      if (!existing) {
        throw new AppError(404, 'NOT_FOUND', 'Pesan kontak tidak ditemukan.');
      }

      return prismaClient.contactMessage.update({
        where: { id },
        data: { isRead },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          subject: true,
          message: true,
          isRead: true,
          createdAt: true,
        },
      });
    },

    async deleteMessage(id) {
      const existing = await prismaClient.contactMessage.findUnique({
        where: { id },
        select: { id: true },
      });
      if (!existing) {
        throw new AppError(404, 'NOT_FOUND', 'Pesan kontak tidak ditemukan.');
      }

      await prismaClient.contactMessage.delete({ where: { id } });
      return { deletedId: id };
    },
  };
}
