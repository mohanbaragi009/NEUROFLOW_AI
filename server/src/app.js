import cors from 'cors';
import express from 'express';
import { createAuthService } from './services/authService.js';
import { authController } from './controllers/authController.js';
import { createAuthRoutes } from './routes/authRoutes.js';
import { workspaceController } from './controllers/workspaceController.js';
import { dashboardController } from './controllers/dashboardController.js';
import { createWorkspaceRoutes } from './routes/workspaceRoutes.js';
import { createDashboardRoutes } from './routes/dashboardRoutes.js';
import { createIngestionService } from './services/ingestionService.js';
import { documentController } from './controllers/documentController.js';
import { createDocumentRoutes } from './routes/documentRoutes.js';
import { errorMiddleware, notFound } from './middleware/errorMiddleware.js';

export function createApp(repository) {
  const app = express();
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.get('/api/health', (req, res) => res.json({ status: 'ok', repository: repository.mode }));
  const auth = createAuthService(repository);
  app.use('/api/auth', createAuthRoutes(authController(auth)));
  app.use('/api/workspaces', createWorkspaceRoutes(workspaceController(repository)));
  app.use('/api/dashboard', createDashboardRoutes(dashboardController(repository)));
  const ingestion = createIngestionService(repository);
  const documents = createDocumentRoutes(documentController(repository, ingestion));
  app.use('/api/workspaces', documents.workspaceRouter);
  app.use('/api/documents', documents.documentRouter);
  app.use(notFound);
  app.use(errorMiddleware);
  return app;
}
