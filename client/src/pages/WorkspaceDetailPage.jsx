import { useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { Upload } from 'lucide-react';
import api from '../api/client';

export function WorkspaceDetailPage() {
  const { workspaceId } = useParams(); const client = useQueryClient(); const input = useRef();
  const workspace = useQuery({ queryKey: ['workspace', workspaceId], queryFn: () => api.get(`/workspaces/${workspaceId}`).then((r) => r.data.workspace) });
  const documents = useQuery({ queryKey: ['documents', workspaceId], queryFn: () => api.get(`/workspaces/${workspaceId}/documents`).then((r) => r.data.documents) });
  const upload = useMutation({ mutationFn: (file) => { const body = new FormData(); body.append('file', file); return api.post(`/workspaces/${workspaceId}/documents/upload`, body); }, onSuccess: () => { client.invalidateQueries({ queryKey: ['documents', workspaceId] }); client.invalidateQueries({ queryKey: ['dashboard'] }); } });
  if (workspace.isLoading) return <p>Loading workspace…</p>;
  return <section><div className="page-heading"><div><p className="eyebrow">WORKSPACE</p><h1>{workspace.data?.name}</h1><p>{workspace.data?.description || 'A focused collection of documents and workflow outputs.'}</p></div></div><div className="workspace-layout"><section className="panel"><div className="section-heading"><h2>Documents</h2><button className="button" onClick={() => input.current.click()}><Upload size={17} /> Upload file</button><input ref={input} className="hidden" type="file" accept=".txt,.md,.csv,.pdf,.docx,.png,.jpg,.jpeg,.webp" onChange={(event) => event.target.files?.[0] && upload.mutate(event.target.files[0])} /></div>{upload.isPending && <p>Uploading and processing document…</p>}{documents.data?.length ? <div className="document-list">{documents.data.map((document) => <article key={document.id}><div><strong>{document.originalName}</strong><p>{document.summary || document.processingError || 'Processing document…'}</p></div><span className={`status ${document.status}`}>{document.status}</span></article>)}</div> : <p className="empty">Upload TXT, Markdown, or CSV files to begin building searchable context.</p>}</section><section className="panel"><h2>Workflow actions</h2><p className="empty">Ask, summarize, compare, action items, and research brief workflows will appear here in the next backend increment.</p></section></div></section>;
}
