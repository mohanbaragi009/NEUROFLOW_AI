import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../api/client';

export function WorkspacesPage() {
  const client = useQueryClient(); const { register, handleSubmit, reset } = useForm();
  const query = useQuery({ queryKey: ['workspaces'], queryFn: () => api.get('/workspaces').then((r) => r.data.workspaces) });
  const create = useMutation({ mutationFn: (values) => api.post('/workspaces', values), onSuccess: () => { reset(); client.invalidateQueries({ queryKey: ['workspaces'] }); client.invalidateQueries({ queryKey: ['dashboard'] }); } });
  return <section><div className="page-heading"><div><p className="eyebrow">ORGANIZE KNOWLEDGE</p><h1>Workspaces</h1><p>Keep documents, conversations, and workflow runs together.</p></div></div><form className="inline-form panel" onSubmit={handleSubmit((values) => create.mutate(values))}><input placeholder="New workspace name" {...register('name', { required: true })} /><input placeholder="Optional description" {...register('description')} /><button disabled={create.isPending}>Create workspace</button></form><div className="workspace-grid">{query.data?.map((workspace) => <Link className="workspace-card" to={`/workspaces/${workspace.id}`} key={workspace.id} style={{ borderTopColor: workspace.color }}><h2>{workspace.name}</h2><p>{workspace.description || 'No description yet.'}</p></Link>)}</div></section>;
}
