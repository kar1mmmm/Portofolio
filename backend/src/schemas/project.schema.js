import { z } from 'zod';

const slugRegex = /^[a-z0-9-]+$/;

export const listProjectsQuerySchema = z
  .object({
    category: z
      .string()
      .trim()
      .max(60, 'Parameter category terlalu panjang.')
      .regex(slugRegex, 'Format parameter category tidak valid.')
      .optional(),
    featured: z.enum(['true', 'false']).optional(),
    page: z.coerce
      .number()
      .int('Parameter page harus bilangan bulat.')
      .min(1, 'Parameter page minimal 1.')
      .max(100, 'Parameter page maksimal 100.')
      .default(1),
    limit: z.coerce
      .number()
      .int('Parameter limit harus bilangan bulat.')
      .min(1, 'Parameter limit minimal 1.')
      .max(50, 'Parameter limit maksimal 50.')
      .default(20),
  })
  .strict();

export const projectSlugParamsSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(1, 'Slug proyek wajib diisi.')
      .max(100, 'Slug proyek terlalu panjang.')
      .regex(slugRegex, 'Format slug proyek tidak valid.'),
  })
  .strict();
