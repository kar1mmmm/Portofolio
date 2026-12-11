import { z } from 'zod';

export const loginBodySchema = z
  .object({
    username: z
      .string({ error: 'Username wajib diisi.' })
      .trim()
      .min(2, 'Username minimal 2 karakter.')
      .max(60, 'Username maksimal 60 karakter.'),
    password: z
      .string({ error: 'Password wajib diisi.' })
      .min(1, 'Password wajib diisi.')
      .max(128, 'Password maksimal 128 karakter.'),
  })
  .strict();
