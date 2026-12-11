import { Router } from 'express';
import { requireJson } from '../middleware/requireJson.js';
import { validate } from '../middleware/validate.js';
import { loginBodySchema } from '../schemas/auth.schema.js';

export function createAuthRouter(authController, authLimiter, requireAdminAuth) {
  const router = Router();

  router.post(
    '/login',
    authLimiter,
    requireJson,
    validate({ body: loginBodySchema }),
    authController.login
  );

  router.get('/me', requireAdminAuth, authController.me);
  router.post('/logout', requireAdminAuth, authController.logout);

  return router;
}
