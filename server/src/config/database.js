import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase() {
  if (!env.mongoUri) return { connected: false, reason: 'MONGODB_URI is not configured' };

  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 3500 });
    return { connected: true };
  } catch (error) {
    console.warn(`MongoDB unavailable; using memory repository. ${error.message}`);
    return { connected: false, reason: error.message };
  }
}
