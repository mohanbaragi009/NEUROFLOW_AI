import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';

export function createWorkspaceRoutes(controller) {
  const router = Router();
  router.use(authenticate);
  router.get('/', controller.list);
  router.post('/', controller.create);
  router.get('/:id', controller.get);
  router.patch('/:id', controller.update);
  router.delete('/:id', controller.remove);
  return router;
}
