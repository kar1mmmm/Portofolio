import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { listProjectsQuerySchema, projectSlugParamsSchema } from '../schemas/project.schema.js';

export function createProjectsRouter(projectsController) {
  const router = Router();

  router.get('/', validate({ query: listProjectsQuerySchema }), projectsController.list);
  router.get('/:slug', validate({ params: projectSlugParamsSchema }), projectsController.detail);

  return router;
}
