import express, { Router } from 'express';
import { requireJson } from '../middleware/requireJson.js';
import { validate } from '../middleware/validate.js';
import {
  categoryBodySchema,
  contentKeyParamsSchema,
  idParamsSchema,
  listMessagesQuerySchema,
  projectBodySchema,
  updateContentBodySchema,
  updateMessageBodySchema,
} from '../schemas/cms.schema.js';

export function createAdminRouter(
  adminController,
  requireAdminAuth,
  jsonParser = express.json({ limit: '150kb' })
) {
  const router = Router();

  router.use(requireAdminAuth);

  router.get('/stats', adminController.getStats);

  // Projects CRUD
  router.get('/projects', adminController.listProjects);
  router.post(
    '/projects',
    requireJson,
    jsonParser,
    validate({ body: projectBodySchema }),
    adminController.createProject
  );
  router.put(
    '/projects/:id',
    requireJson,
    jsonParser,
    validate({ params: idParamsSchema, body: projectBodySchema }),
    adminController.updateProject
  );
  router.delete('/projects/:id', validate({ params: idParamsSchema }), adminController.deleteProject);

  // Categories CRUD
  router.get('/categories', adminController.listCategories);
  router.post(
    '/categories',
    requireJson,
    jsonParser,
    validate({ body: categoryBodySchema }),
    adminController.createCategory
  );
  router.put(
    '/categories/:id',
    requireJson,
    jsonParser,
    validate({ params: idParamsSchema, body: categoryBodySchema }),
    adminController.updateCategory
  );
  router.delete(
    '/categories/:id',
    validate({ params: idParamsSchema }),
    adminController.deleteCategory
  );

  // Site Content CMS
  router.get('/content', adminController.getContent);
  router.put(
    '/content/:key',
    requireJson,
    jsonParser,
    validate({ params: contentKeyParamsSchema, body: updateContentBodySchema }),
    adminController.updateContent
  );

  // Contact Messages Inbox
  router.get(
    '/messages',
    validate({ query: listMessagesQuerySchema }),
    adminController.listMessages
  );
  router.patch(
    '/messages/:id',
    requireJson,
    jsonParser,
    validate({ params: idParamsSchema, body: updateMessageBodySchema }),
    adminController.updateMessage
  );
  router.delete('/messages/:id', validate({ params: idParamsSchema }), adminController.deleteMessage);

  return router;
}
