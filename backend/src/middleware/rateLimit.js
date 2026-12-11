import rateLimit from 'express-rate-limit';

export function createGlobalLimiter({ windowMs, max }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler(_req, res) {
      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Terlalu banyak permintaan. Silakan coba lagi beberapa saat.',
        },
      });
    },
  });
}

export function createContactLimiter({ windowMs, max }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler(_req, res) {
      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Batas pengiriman pesan tercapai (maksimal 5 pesan per jam). Silakan coba lagi nanti.',
        },
      });
    },
  });
}

export function createAuthLimiter({ windowMs, max }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler(_req, res) {
      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Terlalu banyak percobaan login. Silakan coba lagi nanti.',
        },
      });
    },
  });
}
