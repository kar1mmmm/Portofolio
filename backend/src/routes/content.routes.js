import { Router } from 'express';

export function createContentRouter(contentController) {
  const router = Router();
  router.get('/', contentController.getAll);
  return router;
}
