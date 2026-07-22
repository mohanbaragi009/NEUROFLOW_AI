import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';

export function createAuthRoutes(controller) {
  const router = Router();
  router.post('/register', controller.register);
  router.post('/login', controller.login);
  router.get('/me', authenticate, controller.me);
  return router;
}
