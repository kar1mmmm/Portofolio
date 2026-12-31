import crypto from 'node:crypto';
import { AppError } from '../utils/errors.js';
import {
  getSessionCookieName,
  isSecureRequest,
  parseCookies,
} from '../utils/cookies.js';
import { computePasswordFingerprint, verifyJwt } from '../utils/jwt.js';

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

export function createRequireAdminAuth(optionsOrSecret) {
  const options =
    typeof optionsOrSecret === 'string'
      ? { jwtSecret: optionsOrSecret }
      : optionsOrSecret || {};

  const {
    jwtSecret,
    config = {},
    prismaClient = null,
    tokenRevocationStore = null,
    securityLogger = null,
  } = options;

  return async (req, _res, next) => {
    const secure = isSecureRequest(req, config);
    const cookieName = getSessionCookieName({ isSecure: secure });
    const cookies = parseCookies(req.headers.cookie || '');
    const token = cookies[cookieName];
    const payload = verifyJwt(token, jwtSecret);

    if (
      !payload ||
      !payload.sub ||
      !payload.username ||
      !payload.csrf ||
      !payload.jti ||
      typeof payload.pwh !== 'string'
    ) {
      securityLogger?.log('AUTH_INVALID_SESSION', req, {
        reason: 'invalid_or_expired_token',
      });
      return next(new AppError(401, 'UNAUTHORIZED', 'Sesi admin tidak valid atau telah berakhir.'));
    }

    if (tokenRevocationStore) {
      let revoked = false;
      try {
        revoked = await tokenRevocationStore.isRevoked(payload.jti);
      } catch (err) {
        return next(err);
      }
      if (revoked) {
        securityLogger?.log('AUTH_INVALID_SESSION', req, {
          reason: 'revoked_token',
          username: payload.username,
        });
        return next(
          new AppError(401, 'UNAUTHORIZED', 'Sesi admin tidak valid atau telah berakhir.')
        );
      }
    }

    let resolvedDisplayName = payload.displayName || payload.username;

    if (prismaClient && prismaClient.adminUser && typeof prismaClient.adminUser.findUnique === 'function') {
      let adminUser;
      try {
        adminUser = await prismaClient.adminUser.findUnique({
          where: { username: payload.username },
          select: {
            id: true,
            username: true,
            displayName: true,
            passwordHash: true,
          },
        });
      } catch (err) {
        return next(err);
      }

      if (
        !adminUser ||
        adminUser.id !== payload.sub ||
        typeof adminUser.passwordHash !== 'string' ||
        !timingSafeMatch(
          computePasswordFingerprint(adminUser.passwordHash, jwtSecret),
          payload.pwh
        )
      ) {
        securityLogger?.log('AUTH_INVALID_SESSION', req, {
          reason: 'account_missing_or_password_changed',
          username: payload.username,
        });
        return next(new AppError(401, 'UNAUTHORIZED', 'Sesi admin tidak valid atau telah berakhir.'));
      }

      resolvedDisplayName = adminUser.displayName || adminUser.username;
    }

    if (MUTATING_METHODS.has(req.method)) {
      const headerToken = req.headers['x-csrf-token'];
      if (!timingSafeMatch(headerToken, payload.csrf)) {
        securityLogger?.log('CSRF_INVALID', req, {
          username: payload.username,
        });
        return next(
          new AppError(403, 'CSRF_INVALID', 'Token CSRF tidak valid atau tidak ditemukan.')
        );
      }
    }

    req.admin = {
      id: payload.sub,
      username: payload.username,
      displayName: resolvedDisplayName,
      csrf: payload.csrf,
      jti: payload.jti,
      exp: payload.exp,
    };

    return next();
  };
}
