import { AppError } from '../utils/errors.js';

export function notFoundHandler(_req, _res, next) {
  next(new AppError(404, 'NOT_FOUND', 'Endpoint tidak ditemukan.'));
}

export function errorHandler(err, _req, res, _next) {
  const isProd = process.env.NODE_ENV === 'production';

  // Payload melebihi batas express.json
  if (err && (err.type === 'entity.too.large' || err.status === 413)) {
    return res.status(413).json({
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Ukuran data melebihi batas maksimal yang diizinkan.',
      },
    });
  }

  // JSON body rusak / tidak valid
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Format JSON pada request tidak valid.',
      },
    });
  }

  // Error terstruktur aplikasi
  if (err instanceof AppError) {
    const payload = {
      code: err.code,
      message: err.message,
    };
    if (err.details && err.details.length > 0) {
      payload.details = err.details;
    }
    return res.status(err.statusCode).json({
      success: false,
      error: payload,
    });
  }

  // Error Prisma umum tanpa membocorkan nama tabel / kolom
  if (err && typeof err.code === 'string' && err.code.startsWith('P')) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        success: false,
        error: {
          code: 'CONFLICT',
          message: 'Data yang sama sudah terdaftar.',
        },
      });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Data tidak ditemukan.',
        },
      });
    }
  }

  if (!isProd && process.env.NODE_ENV !== 'test') {
    console.error('[ERROR]', err?.name || 'UnknownError', err?.message || '');
  }

  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Terjadi kesalahan pada server. Silakan coba lagi nanti.',
    },
  });
}
