import { SITE_SECTION_KEYS, defaultSiteContent } from '../data/defaultSiteContent.js';
import { contentSchemasByKey } from '../schemas/cms.schema.js';
import { AppError } from '../utils/errors.js';
import { stripEmDashDeep } from '../utils/textSanitizer.js';

const LEGACY_PROFILE_AVATAR_REGEX = /^\/images\/profile\.svg$/i;

function normalizeProfile(profile) {
  if (!profile || typeof profile !== 'object') {
    return structuredClone(defaultSiteContent.profile);
  }
  const rawAvatar = typeof profile.avatarUrl === 'string' ? profile.avatarUrl.trim() : '';
  return {
    ...profile,
    avatarUrl:
      !rawAvatar || LEGACY_PROFILE_AVATAR_REGEX.test(rawAvatar)
        ? defaultSiteContent.profile.avatarUrl
        : rawAvatar,
  };
}

function filterPublishedPracticumReports(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && typeof item === 'object' && item.published !== false)
    .map((item) => ({
      ...item,
      weeks: Array.isArray(item.weeks)
        ? item.weeks.filter((w) => w && typeof w === 'object' && w.published !== false)
        : [],
    }));
}

function normalizeSkillGroups(groups) {
  if (!Array.isArray(groups)) return [];
  return groups
    .filter((group) => group && typeof group === 'object')
    .map((group) => ({
      group: typeof group.group === 'string' ? group.group : '',
      items: Array.isArray(group.items)
        ? group.items
            .filter((item) => item && typeof item === 'object')
            .map((item) => ({
              name: typeof item.name === 'string' ? item.name : '',
              label: typeof item.label === 'string' ? item.label : '',
              context:
                typeof item.context === 'string'
                  ? item.context
                  : typeof item.tooltip === 'string'
                    ? item.tooltip
                    : '',
            }))
        : [],
    }));
}

export function createContentService(prismaClient) {
  return {
    async getAllContent({ includeDrafts = false } = {}) {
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
        const value = stored ? stored.data : structuredClone(defaultSiteContent[key]);
        if (key === 'practicumReports' && !includeDrafts) {
          content[key] = stripEmDashDeep(filterPublishedPracticumReports(value));
        } else if (key === 'skillGroups') {
          content[key] = stripEmDashDeep(normalizeSkillGroups(value));
        } else if (key === 'profile') {
          content[key] = stripEmDashDeep(normalizeProfile(value));
        } else {
          content[key] = stripEmDashDeep(value);
        }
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
