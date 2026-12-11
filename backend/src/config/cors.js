import cors from 'cors';
import { AppError } from '../utils/errors.js';

export function createCorsMiddleware(allowedOrigins) {
  const allowSet = new Set(allowedOrigins);

  return cors({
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
}
