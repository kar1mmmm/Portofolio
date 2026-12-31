import cors from 'cors';
import { AppError } from '../utils/errors.js';

export function createCorsMiddleware(allowedOrigins, securityLogger = null) {
  const allowSet = new Set(allowedOrigins);

  const corsHandler = cors({
    origin(origin, callback) {
      // Request server-to-server / curl tanpa Origin header tetap diizinkan
      if (!origin || allowSet.has(origin)) {
        return callback(null, true);
      }
      return callback(
        new AppError(403, 'CORS_FORBIDDEN', 'Origin tidak diizinkan mengakses API ini.')
      );
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'X-CSRF-Token'],
    credentials: true,
    maxAge: 600,
  });

  return (req, res, next) => {
    corsHandler(req, res, (err) => {
      if (err?.code === 'CORS_FORBIDDEN') {
        securityLogger?.log('CORS_FORBIDDEN', req, {
          origin: req.headers.origin,
        });
      }
      next(err);
    });
  };
}
