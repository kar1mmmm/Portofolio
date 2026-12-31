import { z } from 'zod';

const PLACEHOLDER_SECRET_PATTERNS = [
  /ganti[-_]?dengan/i,
  /ganti[-_]?secret/i,
  /change[-_]?me/i,
  /replace[-_]?me/i,
  /placeholder/i,
  /your[-_]?secret/i,
  /default[-_]?secret/i,
  /example/i,
];

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]']);

function isLocalOrLoopbackHost(hostname) {
  const lower = hostname.toLowerCase();
  return LOCAL_HOSTNAMES.has(lower) || /^127\./.test(lower) || lower.endsWith('.local');
}

function isPlaceholderSecret(secret) {
  if (PLACEHOLDER_SECRET_PATTERNS.some((pattern) => pattern.test(secret))) {
    return true;
  }
  return new Set(secret).size < 8;
}

const baseEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL wajib diisi di file .env')
    .refine(
      (val) => val.startsWith('mysql://') || val.startsWith('mysqls://'),
      'DATABASE_URL harus menggunakan protokol mysql:// atau mysqls://'
    ),
  CORS_ORIGINS: z
    .string()
    .min(1, 'CORS_ORIGINS wajib diisi (daftar origin dipisahkan koma)'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(900000),
  RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(100),
  CONTACT_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(3600000),
  CONTACT_RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(5),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET minimal 32 karakter')
    .refine((val) => val === val.trim(), 'JWT_SECRET tidak boleh diawali atau diakhiri spasi.')
    .refine(
      (val) => !isPlaceholderSecret(val),
      'JWT_SECRET tidak boleh menggunakan nilai placeholder atau entropi rendah.'
    ),
  IP_HASH_SECRET: z.preprocess(
    (val) => (typeof val === 'string' && val.trim() === '' ? undefined : val),
    z.string().min(16, 'IP_HASH_SECRET minimal 16 karakter jika diisi.').optional()
  ),
  AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(900000),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(5),
  SESSION_TTL_SECONDS: z.coerce.number().int().min(300).max(86400).default(7200),
});

export function loadEnv(source = process.env) {
  const parsed = baseEnvSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Konfigurasi environment tidak valid: ${issues}`);
  }

  const isProd = parsed.data.NODE_ENV === 'production';

  if (isProd && /GANTI_PASSWORD/i.test(parsed.data.DATABASE_URL)) {
    throw new Error(
      'Konfigurasi environment tidak valid: DATABASE_URL masih menggunakan placeholder password.'
    );
  }

  const origins = parsed.data.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    throw new Error(
      'Konfigurasi environment tidak valid: CORS_ORIGINS minimal harus berisi 1 origin yang valid.'
    );
  }

  for (const origin of origins) {
    if (origin.includes('*')) {
      throw new Error(
        'Konfigurasi environment tidak valid: CORS_ORIGINS tidak boleh berisi wildcard (*).'
      );
    }

    let url;
    try {
      url = new URL(origin);
    } catch {
      throw new Error(
        `Konfigurasi environment tidak valid: CORS_ORIGINS mengandung origin tidak valid (${origin}).`
      );
    }

    if (
      (url.protocol !== 'http:' && url.protocol !== 'https:') ||
      url.origin !== origin
    ) {
      throw new Error(
        `Konfigurasi environment tidak valid: CORS_ORIGINS harus berupa origin bersih tanpa path/slash (${origin}).`
      );
    }

    if (isProd) {
      if (url.protocol !== 'https:') {
        throw new Error(
          `Konfigurasi environment tidak valid: CORS_ORIGINS wajib HTTPS di mode production (${origin}).`
        );
      }
      if (isLocalOrLoopbackHost(url.hostname)) {
        throw new Error(
          `Konfigurasi environment tidak valid: CORS_ORIGINS tidak boleh localhost/loopback di mode production (${origin}).`
        );
      }
    }
  }

  return {
    ...parsed.data,
    corsOriginsList: origins,
  };
}
