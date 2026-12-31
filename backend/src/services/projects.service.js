import { AppError } from '../utils/errors.js';
import { stripEmDashDeep } from '../utils/textSanitizer.js';

const projectSummarySelect = {
  id: true,
  slug: true,
  title: true,
  shortDescription: true,
  thumbnailUrl: true,
  thumbnailAlt: true,
  year: true,
  featured: true,
  repoUrl: true,
  liveUrl: true,
  techStack: true,
  category: {
    select: {
      slug: true,
      name: true,
    },
  },
};

const projectDetailSelect = {
  ...projectSummarySelect,
  fullDescription: true,
  role: true,
  highlights: true,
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

export function createProjectsService(prismaClient) {
  return {
    async listProjects({ category, featured, page = 1, limit = 20 }) {
      const where = {};
      if (category && category !== 'all') {
        where.category = { slug: category };
      }
      if (featured === 'true') {
        where.featured = true;
      } else if (featured === 'false') {
        where.featured = false;
      }

      const skip = (page - 1) * limit;

      const [items, total, categories] = await Promise.all([
        prismaClient.project.findMany({
          where,
          select: projectSummarySelect,
          orderBy: [{ sortOrder: 'asc' }, { year: 'desc' }],
          skip,
          take: limit,
        }),
        prismaClient.project.count({ where }),
        prismaClient.category.findMany({
          select: {
            slug: true,
            name: true,
            _count: {
              select: { projects: true },
            },
          },
          orderBy: { sortOrder: 'asc' },
        }),
      ]);

      return {
        items: items.map(stripEmDashDeep),
        meta: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
          categories: categories.map((cat) =>
            stripEmDashDeep({
              slug: cat.slug,
              name: cat.name,
              count: cat._count.projects,
            })
          ),
        },
      };
    },

    async getProjectBySlug(slug) {
      const project = await prismaClient.project.findUnique({
        where: { slug },
        select: projectDetailSelect,
      });

      if (!project) {
        throw new AppError(404, 'NOT_FOUND', 'Proyek tidak ditemukan.');
      }

      return stripEmDashDeep(project);
    },
  };
}
