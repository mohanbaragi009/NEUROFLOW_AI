import { asyncHandler } from '../utils/asyncHandler.js';

export const dashboardController = (repository) => asyncHandler(async (req, res) => {
  const filter = { userId: req.user.id };
  const [workspaceCount, documentCount, readyDocumentCount, runCount, recentRuns] = await Promise.all([
    repository.count('workspaces', filter), repository.count('documents', filter),
    repository.count('documents', { ...filter, status: 'ready' }), repository.count('workflow_runs', filter),
    repository.getAll('workflow_runs', filter, { createdAt: -1 })
  ]);
  res.json({ stats: { workspaceCount, documentCount, readyDocumentCount, runCount }, recentRuns: recentRuns.slice(0, 8) });
});
