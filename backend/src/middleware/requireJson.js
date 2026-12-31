import { AppError } from '../utils/errors.js';

const BODY_METHODS = new Set(['POST', 'PUT', 'PATCH']);

export function requireJson(req, _res, next) {
  if (BODY_METHODS.has(req.method)) {
    const rawContentType = req.headers['content-type'];
    const mediaType =
      typeof rawContentType === 'string'
        ? rawContentType.split(';')[0].trim().toLowerCase()
        : '';

    if (mediaType !== 'application/json' || req.is('application/json') === false) {
      return next(
        new AppError(
          415,
          'UNSUPPORTED_MEDIA_TYPE',
          'Header Content-Type harus berupa application/json.'
        )
      );
    }
  }
  return next();
}
