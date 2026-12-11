import { Router } from 'express';
import { requireJson } from '../middleware/requireJson.js';
import { validate } from '../middleware/validate.js';
import { createContactSchema } from '../schemas/contact.schema.js';

export function createContactRouter(contactController, contactLimiter) {
  const router = Router();

  router.post(
    '/',
    contactLimiter,
    requireJson,
    validate({ body: createContactSchema }),
    contactController.submit
  );

  return router;
}
