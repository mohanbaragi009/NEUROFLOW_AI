import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const ownedWorkspace = async (repository, id, userId) => {
  const workspace = await repository.getOne('workspaces', { id, userId });
  if (!workspace) throw httpError(404, 'Workspace not found');
  return workspace;
};

export const workspaceController = (repository) => ({
  list: asyncHandler(async (req, res) => {
    const workspaces = await repository.getAll('workspaces', { userId: req.user.id }, { createdAt: -1 });
    res.json({ workspaces });
  }),
  create: asyncHandler(async (req, res) => {
    const { name, description = '', color = '#6366f1' } = req.body;
    if (!name?.trim()) throw httpError(400, 'Workspace name is required');
    const workspace = await repository.create('workspaces', { userId: req.user.id, name: name.trim(), description, color });
    res.status(201).json({ workspace });
  }),
  get: asyncHandler(async (req, res) => res.json({ workspace: await ownedWorkspace(repository, req.params.id, req.user.id) })),
  update: asyncHandler(async (req, res) => {
    await ownedWorkspace(repository, req.params.id, req.user.id);
    const { name, description, color } = req.body;
    if (name !== undefined && !name.trim()) throw httpError(400, 'Workspace name cannot be empty');
    const workspace = await repository.updateById('workspaces', req.params.id, { ...(name !== undefined && { name: name.trim() }), ...(description !== undefined && { description }), ...(color !== undefined && { color }) });
    res.json({ workspace });
  }),
  remove: asyncHandler(async (req, res) => {
    await ownedWorkspace(repository, req.params.id, req.user.id);
    await Promise.all(['documents', 'document_chunks', 'workflow_runs'].map((collection) => repository.deleteWhere(collection, { workspaceId: req.params.id, userId: req.user.id })));
    await repository.deleteById('workspaces', req.params.id);
    res.status(204).end();
  })
});
