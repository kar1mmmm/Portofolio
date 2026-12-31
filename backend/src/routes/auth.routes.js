import express, { Router } from 'express';
import { requireJson } from '../middleware/requireJson.js';
import { validate } from '../middleware/validate.js';
import { loginBodySchema } from '../schemas/auth.schema.js';

export function createAuthRouter(
  authController,
  authLimiters,
  requireAdminAuth,
  jsonParser = express.json({ limit: '10kb' })
) {
  const router = Router();
  const ipLimiter = typeof authLimiters === 'function' ? authLimiters : authLimiters?.ipLimiter;
  const usernameLimiter =
    typeof authLimiters === 'function' ? null : authLimiters?.usernameLimiter;

  const loginMiddlewares = [
    ipLimiter,
    requireJson,
    jsonParser,
    validate({ body: loginBodySchema }),
    usernameLimiter,
  ].filter(Boolean);

  router.post('/login', ...loginMiddlewares, authController.login);

  router.get('/me', requireAdminAuth, authController.me);
  router.post('/logout', requireAdminAuth, authController.logout);

  return router;
}
