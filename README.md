# NeuroFlow AI

NeuroFlow AI is a workspace-based document intelligence application. Users can create workspaces, upload documents, turn them into searchable chunks, and run grounded AI workflows with citations, run history, and execution traces.

> This is a document intelligence workspace, not a generic chatbot.

## Architecture

```
client/  React 18 + Vite application
server/  Express API, ingestion, retrieval, and agent workflows
```

The app uses JavaScript throughout. The server is designed to use MongoDB when available and transparently fall back to an in-memory repository when it is not.

## Current implementation

Implemented:

- JWT registration, login, and session persistence
- User-scoped workspace CRUD
- Dashboard statistics and recent workflow data endpoint
- Document upload, document lookup, deletion, and reprocessing endpoints
- Disk uploads at `server/uploads/{userId}/{workspaceId}/`
- TXT, Markdown, and CSV text extraction
- Text cleanup, deterministic summary generation, paragraph-aware chunking, and chunk persistence
- MongoDB/Mongoose repository mode with automatic in-memory fallback
- React client shell, auth pages, dashboard, workspace listing/creation, workspace details, and upload UI

In progress:

- PDF, DOCX, and image/OCR extraction
- Retrieval, Ollama integration, and deterministic workflow fallbacks
- Ask, summarize, compare, meeting action-item, and research-brief workflows
- Run details, citations, trace visualisation, chat, demo seeding, and complete UI workflow actions

## Technology stack

| Layer | Technology |
| --- | --- |
| Client | React 18, Vite, React Router, React Query, Zustand, Axios, react-hook-form, lucide-react |
| Server | Node.js, Express, Mongoose, Multer, bcryptjs, jsonwebtoken |
| Storage | MongoDB when configured; in-memory repository otherwise |
| AI | Ollama (`llama3.1:8b`, `nomic-embed-text`) with deterministic local fallback |

## Prerequisites

- Node.js 20 or newer
- npm
- Optional: MongoDB at `mongodb://localhost:27017`
- Optional: Ollama at `http://localhost:11434`

MongoDB and Ollama are optional. The application must remain usable without either service.

## Setup

### 1. Configure the server

```powershell
Copy-Item server/.env.example server/.env
cd server
npm.cmd install
npm.cmd run dev
```

The API runs at `http://localhost:3001`.

### 2. Configure the client

```powershell
Copy-Item client/.env.example client/.env
cd client
npm.cmd install
npm.cmd run dev
```

The Vite client runs at `http://localhost:5173`.

## Environment variables

Server configuration (`server/.env`):

```env
PORT=3001
CLIENT_URL=http://localhost:5173
MONGODB_URI=
JWT_SECRET=change-this-in-production
JWT_EXPIRES_IN=7d
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_CHAT_MODEL=llama3.1:8b
OLLAMA_EMBED_MODEL=nomic-embed-text
SEED_SAMPLE_DATA=true
```

Client configuration (`client/.env`):

```env
VITE_API_BASE_URL=http://localhost:3001/api
```

## API endpoints

### Health and auth

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API health and active repository mode |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in and receive a JWT |
| GET | `/api/auth/me` | Get the authenticated user |

### Workspaces and dashboard

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET/POST | `/api/workspaces` | List or create workspaces |
| GET/PATCH/DELETE | `/api/workspaces/:id` | Read, update, or delete a workspace |
| GET | `/api/dashboard` | Counts and recent workflow activity |

### Documents

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/workspaces/:workspaceId/documents` | List workspace documents |
| POST | `/api/workspaces/:workspaceId/documents/upload` | Upload and ingest a file (`file` form field) |
| GET | `/api/documents/:id` | Read a document |
| POST | `/api/documents/:id/reprocess` | Re-run ingestion |
| DELETE | `/api/documents/:id` | Delete document and chunks |

All protected endpoints require `Authorization: Bearer <token>`.

## Ingestion flow

```
Upload → Save to disk → Create document → Extract text → Clean text
       → Create summary → Chunk (~1200 chars / ~200 overlap) → Save chunks → Ready
```

TXT, Markdown, and CSV are currently extracted end to end. The remaining formats will use `pdf-parse`, `mammoth`, and `tesseract.js` as specified.

## Planned workflow pipeline

```
Planner → Retriever → Task → Writer → Evaluator → Save WorkflowRun
```

Every workflow will save structured output, citations, evaluation, stage trace, and status. When Ollama is unavailable, deterministic retrieval and workflow logic will provide a local fallback.

## Security and reliability

- Passwords are hashed with bcryptjs.
- JWTs protect all user resources.
- Workspace and document queries are user-scoped.
- Uploads are restricted by MIME type and limited to 10 MB.
- MongoDB connection failures fall back to memory mode rather than stopping the API.
- API errors use `{ "message": "..." }` responses.

## Development roadmap

1. Complete all document extractors and embedding/retrieval services.
2. Implement the five workflow types and workflow-run persistence.
3. Add chat threads/messages, citations, run details, and workflow graph UI.
4. Add demo seed data and complete end-to-end validation.

