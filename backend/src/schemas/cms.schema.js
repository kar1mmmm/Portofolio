import { z } from 'zod';
import { SITE_SECTION_KEYS } from '../data/defaultSiteContent.js';

const slugRegex = /^[a-z0-9-]+$/;
const iconClassRegex = /^bi-[a-z0-9-]+$/;

function isSafeHttpUrl(val) {
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isSafeRelativeAssetPath(val) {
  if (typeof val !== 'string') return false;
  if (!val.startsWith('/') || val.startsWith('//')) return false;
  if (val.includes('..')) return false;
  if (/[\x00-\x1f\s]/.test(val)) return false;
  return true;
}

function isSafeMailtoUrl(val) {
  if (typeof val !== 'string' || !val.toLowerCase().startsWith('mailto:')) return false;
  const emailPart = val.slice(7).trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailPart);
}

export const safeWebUrl = z
  .string()
  .trim()
  .min(1, 'URL wajib diisi.')
  .max(255, 'URL maksimal 255 karakter.')
  .refine(isSafeHttpUrl, 'URL harus menggunakan protokol http:// atau https:// yang valid.');

export const safeAssetOrWebUrl = z
  .string()
  .trim()
  .min(1, 'Path atau URL gambar wajib diisi.')
  .max(255, 'Path atau URL gambar maksimal 255 karakter.')
  .refine(
    (val) => isSafeHttpUrl(val) || isSafeRelativeAssetPath(val),
    'URL gambar harus berupa URL http(s):// atau path lokal yang diawali / (tanpa ..).'
  );

export const safeSocialUrl = z
  .string()
  .trim()
  .min(1, 'URL sosial media wajib diisi.')
  .max(255, 'URL sosial media maksimal 255 karakter.')
  .refine(
    (val) => isSafeHttpUrl(val) || isSafeMailtoUrl(val),
    'URL harus menggunakan protokol http://, https://, atau mailto: yang valid.'
  );

export const safeIconClass = z
  .string()
  .trim()
  .max(60, 'Kelas ikon maksimal 60 karakter.')
  .regex(iconClassRegex, 'Ikon harus berupa kelas Bootstrap Icons (contoh: bi-code-slash).');

export const idParamsSchema = z
  .object({
    id: z.coerce
      .number({ error: 'ID harus berupa angka.' })
      .int('ID harus berupa bilangan bulat.')
      .positive('ID harus lebih dari 0.'),
  })
  .strict();

export const categoryBodySchema = z
  .object({
    slug: z
      .string({ error: 'Slug kategori wajib diisi.' })
      .trim()
      .min(1, 'Slug kategori minimal 1 karakter.')
      .max(60, 'Slug kategori maksimal 60 karakter.')
      .regex(slugRegex, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung (-).'),
    name: z
      .string({ error: 'Nama kategori wajib diisi.' })
      .trim()
      .min(2, 'Nama kategori minimal 2 karakter.')
      .max(80, 'Nama kategori maksimal 80 karakter.'),
    sortOrder: z.coerce
      .number()
      .int('Urutan harus bilangan bulat.')
      .min(0, 'Urutan minimal 0.')
      .max(999, 'Urutan maksimal 999.')
      .default(0),
  })
  .strict();

export const projectImageInputSchema = z
  .object({
    url: safeAssetOrWebUrl,
    alt: z
      .string({ error: 'Teks alternatif gambar wajib diisi.' })
      .trim()
      .min(1, 'Teks alternatif gambar minimal 1 karakter.')
      .max(200, 'Teks alternatif gambar maksimal 200 karakter.'),
    caption: z
      .union([z.string().trim().max(255, 'Keterangan gambar maksimal 255 karakter.'), z.literal(''), z.null()])
      .optional()
      .transform((val) => (val ? val : null)),
    sortOrder: z.coerce
      .number()
      .int('Urutan gambar harus bilangan bulat.')
      .min(0)
      .max(99)
      .default(0),
  })
  .strict();

export const projectBodySchema = z
  .object({
    slug: z
      .string({ error: 'Slug proyek wajib diisi.' })
      .trim()
      .min(1, 'Slug proyek minimal 1 karakter.')
      .max(100, 'Slug proyek maksimal 100 karakter.')
      .regex(slugRegex, 'Slug proyek hanya boleh huruf kecil, angka, dan tanda hubung (-).'),
    title: z
      .string({ error: 'Judul proyek wajib diisi.' })
      .trim()
      .min(2, 'Judul proyek minimal 2 karakter.')
      .max(150, 'Judul proyek maksimal 150 karakter.'),
    shortDescription: z
      .string({ error: 'Deskripsi singkat wajib diisi.' })
      .trim()
      .min(5, 'Deskripsi singkat minimal 5 karakter.')
      .max(320, 'Deskripsi singkat maksimal 320 karakter.'),
    fullDescription: z
      .string({ error: 'Deskripsi lengkap wajib diisi.' })
      .trim()
      .min(10, 'Deskripsi lengkap minimal 10 karakter.')
      .max(8000, 'Deskripsi lengkap maksimal 8000 karakter.'),
    role: z
      .string({ error: 'Peran proyek wajib diisi.' })
      .trim()
      .min(2, 'Peran minimal 2 karakter.')
      .max(100, 'Peran maksimal 100 karakter.'),
    year: z.coerce
      .number({ error: 'Tahun proyek wajib berupa angka.' })
      .int('Tahun harus bilangan bulat.')
      .min(2000, 'Tahun minimal 2000.')
      .max(2100, 'Tahun maksimal 2100.'),
    featured: z.boolean().default(false),
    sortOrder: z.coerce
      .number()
      .int('Urutan harus bilangan bulat.')
      .min(0)
      .max(999)
      .default(0),
    repoUrl: safeWebUrl,
    liveUrl: z
      .union([safeWebUrl, z.literal(''), z.null()])
      .optional()
      .transform((val) => (val ? val : null)),
    thumbnailUrl: safeAssetOrWebUrl,
    thumbnailAlt: z
      .string({ error: 'Alt teks thumbnail wajib diisi.' })
      .trim()
      .min(2, 'Alt teks thumbnail minimal 2 karakter.')
      .max(200, 'Alt teks thumbnail maksimal 200 karakter.'),
    techStack: z
      .array(z.string().trim().min(1, 'Item tech stack tidak boleh kosong.').max(50))
      .min(1, 'Minimal 1 teknologi pada tech stack.')
      .max(20, 'Maksimal 20 item tech stack.'),
    highlights: z
      .array(z.string().trim().min(2, 'Poin highlight minimal 2 karakter.').max(400))
      .min(1, 'Minimal 1 poin highlight.')
      .max(15, 'Maksimal 15 poin highlight.'),
    categoryId: z.coerce
      .number({ error: 'Kategori wajib dipilih.' })
      .int('ID kategori harus bilangan bulat.')
      .positive('ID kategori tidak valid.'),
    images: z.array(projectImageInputSchema).max(10, 'Maksimal 10 gambar galeri.').optional().default([]),
  })
  .strict();

export const contentKeyParamsSchema = z
  .object({
    key: z.enum(SITE_SECTION_KEYS, {
      error: 'Kunci seksi konten tidak dikenal.',
    }),
  })
  .strict();

const profileContentSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120),
    shortName: z.string().trim().min(2).max(60),
    monogram: z.string().trim().min(1).max(6),
    role: z.string().trim().min(2).max(150),
    campus: z.string().trim().min(2).max(150),
    nim: z.string().trim().min(2).max(40),
    cohort: z.string().trim().min(2).max(100),
    location: z.string().trim().min(2).max(150),
    address: z.string().trim().min(5).max(300),
    email: z.string().trim().toLowerCase().email('Format email profil tidak valid.').max(150),
    phone: z.string().trim().min(3).max(80),
    careerTarget: z.string().trim().min(2).max(100),
    longTermTarget: z.string().trim().min(2).max(100),
    avatarUrl: safeAssetOrWebUrl,
    avatarAlt: z.string().trim().min(2).max(200),
    tagline: z.string().trim().min(10).max(500),
    aboutSummary: z.string().trim().min(10).max(2000),
    vision: z.string().trim().min(10).max(1000),
    missions: z.array(z.string().trim().min(5).max(400)).min(1).max(10),
    socials: z
      .array(
        z
          .object({
            label: z.string().trim().min(1).max(40),
            handle: z.string().trim().min(1).max(120),
            url: safeSocialUrl,
            icon: safeIconClass,
          })
          .strict()
      )
      .max(10),
    mapEmbedUrl: safeWebUrl,
  })
  .strict();

const focusAreasContentSchema = z
  .array(
    z
      .object({
        id: z.string().trim().min(1).max(60).regex(slugRegex, 'ID area fokus tidak valid.'),
        icon: safeIconClass,
        title: z.string().trim().min(2).max(100),
        description: z.string().trim().min(5).max(400),
        proof: z.string().trim().min(2).max(150),
      })
      .strict()
  )
  .min(1, 'Minimal 1 bidang fokus.')
  .max(8, 'Maksimal 8 bidang fokus.');

const educationTimelineContentSchema = z
  .array(
    z
      .object({
        period: z.string().trim().min(2).max(60),
        institution: z.string().trim().min(2).max(150),
        title: z.string().trim().min(2).max(150),
        details: z.string().trim().min(5).max(1000),
      })
      .strict()
  )
  .max(20);

const experienceTimelineContentSchema = z
  .array(
    z
      .object({
        period: z.string().trim().min(2).max(60),
        organization: z.string().trim().min(2).max(150),
        title: z.string().trim().min(2).max(150),
        details: z.string().trim().min(5).max(1000),
      })
      .strict()
  )
  .max(30);

const achievementTimelineContentSchema = z
  .array(
    z
      .object({
        period: z.string().trim().min(2).max(60),
        title: z.string().trim().min(2).max(150),
        details: z.string().trim().min(5).max(1000),
      })
      .strict()
  )
  .max(30);

const skillGroupsContentSchema = z
  .array(
    z
      .object({
        group: z.string().trim().min(2).max(100),
        items: z
          .array(
            z
              .object({
                name: z.string().trim().min(1).max(100),
                level: z.coerce.number().int().min(0).max(100),
                label: z.string().trim().min(1).max(60),
                tooltip: z.string().trim().min(3).max(400),
              })
              .strict()
          )
          .min(1, 'Setiap grup skill minimal memiliki 1 item.')
          .max(20),
      })
      .strict()
  )
  .min(1, 'Minimal 1 kelompok skill.')
  .max(8);

export const contentSchemasByKey = {
  profile: profileContentSchema,
  focusAreas: focusAreasContentSchema,
  educationTimeline: educationTimelineContentSchema,
  experienceTimeline: experienceTimelineContentSchema,
  achievementTimeline: achievementTimelineContentSchema,
  skillGroups: skillGroupsContentSchema,
};

export const updateContentBodySchema = z
  .object({
    data: z.unknown(),
  })
  .strict();

export const listMessagesQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(100).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    unreadOnly: z.enum(['true', 'false']).optional(),
  })
  .strict();

export const updateMessageBodySchema = z
  .object({
    isRead: z.boolean({ error: 'Status isRead wajib berupa boolean.' }),
  })
  .strict();
