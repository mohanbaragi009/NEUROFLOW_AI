import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';

export function createDashboardRoutes(controller) {
  const router = Router();
  router.get('/', authenticate, controller);
  return router;
}
