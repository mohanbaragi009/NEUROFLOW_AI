import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const workspaceFor = async (repository, workspaceId, userId) => {
  const workspace = await repository.getOne('workspaces', { id: workspaceId, userId });
  if (!workspace) throw httpError(404, 'Workspace not found');
  return workspace;
};
const documentFor = async (repository, id, userId) => {
  const document = await repository.getOne('documents', { id, userId });
  if (!document) throw httpError(404, 'Document not found');
  return document;
};

export const documentController = (repository, ingestion) => ({
  list: asyncHandler(async (req, res) => {
    await workspaceFor(repository, req.params.workspaceId, req.user.id);
    res.json({ documents: await repository.getAll('documents', { workspaceId: req.params.workspaceId, userId: req.user.id }, { createdAt: -1 }) });
  }),
  upload: asyncHandler(async (req, res) => {
    await workspaceFor(repository, req.params.workspaceId, req.user.id);
    if (!req.file) throw httpError(400, 'A supported file is required');
    const extension = req.file.originalname.split('.').pop().toLowerCase();
    const fileType = ['txt', 'md', 'csv'].includes(extension) ? extension : extension === 'pdf' ? 'pdf' : extension === 'docx' ? 'docx' : 'image';
    const document = await repository.create('documents', { userId: req.user.id, workspaceId: req.params.workspaceId, originalName: req.file.originalname, storedName: req.file.filename, mimeType: req.file.mimetype, size: req.file.size, fileType, metadata: { filePath: req.file.path } });
    try { res.status(201).json({ document: await ingestion.process(document) }); } catch { res.status(201).json({ document: await documentFor(repository, document.id, req.user.id) }); }
  }),
  get: asyncHandler(async (req, res) => res.json({ document: await documentFor(repository, req.params.id, req.user.id) })),
  reprocess: asyncHandler(async (req, res) => res.json({ document: await ingestion.process(await documentFor(repository, req.params.id, req.user.id)) })),
  remove: asyncHandler(async (req, res) => {
    const document = await documentFor(repository, req.params.id, req.user.id);
    await repository.deleteWhere('document_chunks', { documentId: document.id, userId: req.user.id });
    await repository.deleteById('documents', document.id);
    res.status(204).end();
  })
});
