import express, { Router } from 'express';
import { requireJson } from '../middleware/requireJson.js';
import { validate } from '../middleware/validate.js';
import { createContactSchema } from '../schemas/contact.schema.js';

export function createContactRouter(
  contactController,
  contactLimiter,
  jsonParser = express.json({ limit: '10kb' })
) {
  const router = Router();

  router.post(
    '/',
    contactLimiter,
    requireJson,
    jsonParser,
    validate({ body: createContactSchema }),
    contactController.submit
  );

  return router;
}
