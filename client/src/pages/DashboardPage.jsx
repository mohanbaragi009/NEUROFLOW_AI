import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../api/client';

export function DashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: () => api.get('/dashboard').then((r) => r.data) });
  if (isLoading) return <p>Loading dashboard…</p>;
  const stats = data?.stats || {};
  return <section><div className="page-heading"><div><p className="eyebrow">DOCUMENT INTELLIGENCE</p><h1>Your workspace dashboard</h1><p>Upload knowledge, retrieve context, and run grounded workflows.</p></div><Link className="button" to="/workspaces">Manage workspaces</Link></div><div className="stat-grid">{[['Workspaces', stats.workspaceCount], ['Documents', stats.documentCount], ['Ready to search', stats.readyDocumentCount], ['Workflow runs', stats.runCount]].map(([label, value]) => <article className="stat-card" key={label}><span>{label}</span><strong>{value || 0}</strong></article>)}</div><section className="panel"><h2>Recent workflow activity</h2>{data?.recentRuns?.length ? <div className="run-list">{data.recentRuns.map((run) => <Link to={`/runs/${run.id}`} key={run.id}><span>{run.title || run.type}</span><small>{run.status}</small></Link>)}</div> : <p className="empty">No workflow runs yet. Create a workspace, upload a document, then run an analysis.</p>}</section></section>;
}
