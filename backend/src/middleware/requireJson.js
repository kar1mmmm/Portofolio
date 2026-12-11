import { AppError } from '../utils/errors.js';

export function requireJson(req, _res, next) {
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    const contentType = req.headers['content-type'] || '';
    if (!contentType.toLowerCase().includes('application/json')) {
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
