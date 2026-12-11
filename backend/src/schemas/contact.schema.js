import { z } from 'zod';

export const ALLOWED_SUBJECTS = ['kolaborasi', 'rekrutmen', 'konsultasi', 'lainnya'];

export const createContactSchema = z
  .object({
    name: z
      .string({ error: 'Nama wajib diisi.' })
      .trim()
      .min(2, 'Nama minimal 2 karakter.')
      .max(100, 'Nama maksimal 100 karakter.'),
    email: z
      .string({ error: 'Email wajib diisi.' })
      .trim()
      .toLowerCase()
      .email('Format email tidak valid.')
      .max(150, 'Email maksimal 150 karakter.'),
    phone: z
      .string({ error: 'Nomor telepon wajib diisi.' })
      .trim()
      .min(8, 'Nomor telepon minimal 8 karakter.')
      .max(20, 'Nomor telepon maksimal 20 karakter.')
      .regex(
        /^[0-9+\-\s()]+$/,
        'Nomor telepon hanya boleh berisi angka, +, -, spasi, atau tanda kurung.'
      ),
    subject: z.enum(ALLOWED_SUBJECTS, {
      error: 'Subjek yang dipilih tidak valid.',
    }),
    message: z
      .string({ error: 'Pesan wajib diisi.' })
      .trim()
      .min(10, 'Pesan minimal 10 karakter.')
      .max(2000, 'Pesan maksimal 2000 karakter.'),
    agreeTerms: z.literal(true, {
      error: 'Anda harus menyetujui syarat dan ketentuan.',
    }),
    // Honeypot anti-spam: disembunyikan dari manusia; bot sering mengisinya
    website: z.string().max(200).optional().default(''),
  })
  .strict();
