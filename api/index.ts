import { VercelRequest, VercelResponse } from '@vercel/node';
import mongoose from 'mongoose';

let isConnected = false;

async function connectToDatabase() {
  if (isConnected) return;

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) throw new Error('MONGODB_URI not configured');

  await mongoose.connect(mongoUri);
  isConnected = true;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    await connectToDatabase();
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { message: 'Database connection failed' },
    });
  }

  const app = require('../server/dist/app').default;
  return app(req, res);
}
