import mongoose from 'mongoose';
import type { IncomingMessage, ServerResponse } from 'http';

let isConnected = false;

async function connectToDatabase() {
  if (isConnected) return;

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) throw new Error('MONGODB_URI not configured');

  await mongoose.connect(mongoUri);
  isConnected = true;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    await connectToDatabase();
  } catch (error: any) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      success: false,
      error: { message: 'Database connection failed' },
    }));
  }

  const app = require('../server/dist/app').default;
  return app(req, res);
}
