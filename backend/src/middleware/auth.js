import crypto from 'node:crypto';
import { AppError } from '../utils/errors.js';
import { SESSION_COOKIE_NAME, parseCookies } from '../utils/cookies.js';
import { verifyJwt } from '../utils/jwt.js';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function timingSafeMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length === 0 || b.length === 0) {
    return false;
  }
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createRequireAdminAuth(jwtSecret) {
  return (req, _res, next) => {
    const cookies = parseCookies(req.headers.cookie || '');
    const token = cookies[SESSION_COOKIE_NAME];
    const payload = verifyJwt(token, jwtSecret);

    if (!payload || !payload.sub || !payload.username || !payload.csrf) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Sesi admin tidak valid atau telah berakhir.'));
    }

    if (MUTATING_METHODS.has(req.method)) {
      const headerToken = req.headers['x-csrf-token'];
      if (!timingSafeMatch(headerToken, payload.csrf)) {
        return next(
          new AppError(403, 'CSRF_INVALID', 'Token CSRF tidak valid atau tidak ditemukan.')
        );
      }
    }

    req.admin = {
      id: payload.sub,
      username: payload.username,
      displayName: payload.displayName || payload.username,
      csrf: payload.csrf,
    };

    return next();
  };
}
