import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { createRepository } from './data/repository.js';
import { createApp } from './app.js';

const database = await connectDatabase();
const repository = createRepository(database.connected);
const app = createApp(repository);

app.listen(env.port, () => console.log(`NeuroFlow API running on http://localhost:${env.port} (${repository.mode} mode)`));
