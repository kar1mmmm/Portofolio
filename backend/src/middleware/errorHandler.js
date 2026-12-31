import { AppError } from '../utils/errors.js';
import { sanitizeLogValue } from './logger.js';

function redactSensitiveMessage(message) {
  return sanitizeLogValue(message, 240)
    .replace(/[a-z]+:\/\/[^@\s]+@/gi, '[REDACTED_URL_CREDENTIALS]@')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/(password|secret|token|cookie)\s*[:=]\s*[^\s,;]+/gi, '$1=[REDACTED]')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[REDACTED_EMAIL]');
}

export function notFoundHandler(_req, _res, next) {
  next(new AppError(404, 'NOT_FOUND', 'Endpoint tidak ditemukan.'));
}

export function createErrorHandler(config = {}) {
  return function errorHandler(err, req, res, _next) {
    const nodeEnv = config?.NODE_ENV ?? process.env.NODE_ENV;
    const isProd = nodeEnv === 'production';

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
      if (err.code === 'P2000') {
        return res.status(422).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Nilai input melebihi panjang maksimal yang diizinkan.',
          },
        });
      }
      if (err.code === 'P2002') {
        return res.status(409).json({
          success: false,
          error: {
            code: 'CONFLICT',
            message: 'Data yang sama sudah terdaftar.',
          },
        });
      }
      if (err.code === 'P2003') {
        return res.status(409).json({
          success: false,
          error: {
            code: 'REFERENCE_CONSTRAINT',
            message: 'Operasi ditolak karena keterkaitan referensi data.',
          },
        });
      }
      if (err.code === 'P2023') {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_PARAMETER',
            message: 'Format parameter atau ID tidak valid.',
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

    const logEntry = {
      type: 'INTERNAL_ERROR',
      timestamp: new Date().toISOString(),
      method: sanitizeLogValue(req?.method || '-', 12),
      path: sanitizeLogValue(String(req?.originalUrl || req?.url || '-').split('?')[0], 200),
      errorName: sanitizeLogValue(err?.name || 'UnknownError', 80),
      errorCode: typeof err?.code === 'string' ? sanitizeLogValue(err.code, 40) : undefined,
      message: redactSensitiveMessage(err?.message || ''),
    };

    if (typeof config?.onInternalError === 'function') {
      config.onInternalError(logEntry);
    }

    if (process.env.NODE_ENV !== 'test' && nodeEnv !== 'test') {
      console.error(JSON.stringify(logEntry));
    }

    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Terjadi kesalahan pada server. Silakan coba lagi nanti.',
      },
    });
  };
}

export const errorHandler = createErrorHandler();
