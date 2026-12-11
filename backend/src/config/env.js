import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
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
    .min(1, 'CORS_ORIGINS wajib diisi (daftar origin dipisahkan koma)')
    .refine((val) => !val.split(',').some((o) => o.trim() === '*'), 'CORS_ORIGINS tidak boleh berisi wildcard (*)'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(900000),
  RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(100),
  CONTACT_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(3600000),
  CONTACT_RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(5),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET minimal 32 karakter'),
  AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(900000),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(5),
  SESSION_TTL_SECONDS: z.coerce.number().int().min(300).max(86400).default(7200),
});

export function loadEnv(source = process.env) {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Konfigurasi environment tidak valid: ${issues}`);
  }

  const origins = parsed.data.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    ...parsed.data,
    corsOriginsList: origins,
  };
}

export const env = loadEnv();
