import { Router } from 'express';
import multer from 'multer';
import { mkdirSync } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { authenticate } from '../middleware/authMiddleware.js';

const allowed = new Set(['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'text/markdown', 'text/csv', 'image/png', 'image/jpeg', 'image/webp']);
const storage = multer.diskStorage({
  destination: (req, file, cb) => { const destination = path.resolve('uploads', req.user.id, req.params.workspaceId); mkdirSync(destination, { recursive: true }); cb(null, destination); },
  filename: (req, file, cb) => cb(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (req, file, cb) => cb(null, allowed.has(file.mimetype)) });

export function createDocumentRoutes(controller) {
  const workspaceRouter = Router(); const documentRouter = Router();
  workspaceRouter.use(authenticate);
  workspaceRouter.get('/:workspaceId/documents', controller.list);
  workspaceRouter.post('/:workspaceId/documents/upload', upload.single('file'), controller.upload);
  documentRouter.use(authenticate);
  documentRouter.get('/:id', controller.get);
  documentRouter.post('/:id/reprocess', controller.reprocess);
  documentRouter.delete('/:id', controller.remove);
  return { workspaceRouter, documentRouter };
}
