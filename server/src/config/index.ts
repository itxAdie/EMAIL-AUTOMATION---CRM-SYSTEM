import dotenv from 'dotenv';
import path from 'path';

try {
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
} catch {
  // On Vercel, env vars are set in the dashboard, no .env file needed
}

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-email-crm',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

// Debug: log whether env vars are loaded
console.log('[Config] MONGODB_URI is', process.env.MONGODB_URI ? 'SET (length=' + process.env.MONGODB_URI.length + ')' : 'MISSING');
console.log('[Config] CLIENT_URL is', process.env.CLIENT_URL ? 'SET' : 'MISSING');
