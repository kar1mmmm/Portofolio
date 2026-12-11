import { SITE_SECTION_KEYS, defaultSiteContent } from '../data/defaultSiteContent.js';
import { contentSchemasByKey } from '../schemas/cms.schema.js';
import { AppError } from '../utils/errors.js';

export function createContentService(prismaClient) {
  return {
    async getAllContent() {
      const rows = await prismaClient.siteSection.findMany({
        select: {
          key: true,
          data: true,
          updatedAt: true,
        },
      });

      const byKey = new Map(rows.map((row) => [row.key, row]));
      const content = {};
      const updatedAtByKey = {};

      for (const key of SITE_SECTION_KEYS) {
        const stored = byKey.get(key);
        content[key] = stored ? stored.data : structuredClone(defaultSiteContent[key]);
        updatedAtByKey[key] = stored?.updatedAt ? stored.updatedAt.toISOString() : null;
      }

      return { content, updatedAtByKey };
    },

    async updateSection(key, rawData) {
      const schema = contentSchemasByKey[key];
      if (!schema) {
        throw new AppError(422, 'VALIDATION_ERROR', 'Kunci seksi konten tidak dikenal.');
      }

      const parsed = schema.safeParse(rawData);
      if (!parsed.success) {
        const details = parsed.error.issues.map((issue) => ({
          field: issue.path.length > 0 ? issue.path.join('.') : 'data',
          message: issue.message,
        }));
        throw new AppError(422, 'VALIDATION_ERROR', 'Data konten CMS tidak valid.', details);
      }

      const saved = await prismaClient.siteSection.upsert({
        where: { key },
        update: { data: parsed.data },
        create: { key, data: parsed.data },
        select: {
          key: true,
          data: true,
          updatedAt: true,
        },
      });

      return {
        key: saved.key,
        data: saved.data,
        updatedAt: saved.updatedAt ? saved.updatedAt.toISOString() : new Date().toISOString(),
      };
    },
  };
}
