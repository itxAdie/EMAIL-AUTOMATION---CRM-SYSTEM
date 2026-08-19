const { build } = require('esbuild');
const path = require('path');
const fs = require('fs');

const apiDir = path.join(__dirname, 'api');
const serverDir = path.join(__dirname, 'server');

// Ensure api directory exists
fs.mkdirSync(apiDir, { recursive: true });

// Clean up any previous handler.ts
const handlerPath = path.join(apiDir, 'handler.ts');
if (fs.existsSync(handlerPath)) fs.unlinkSync(handlerPath);

const entryPoint = handlerPath;
fs.writeFileSync(entryPoint, `
import mongoose from 'mongoose';
import app from '../server/src/app';

let isConnected = false;

async function connectDB() {
  if (isConnected) return;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI not set');
  await mongoose.connect(uri);
  isConnected = true;
}

export default async function handler(req: any, res: any) {
  try {
    await connectDB();
  } catch (e: any) {
    return res.status(500).json({ success: false, error: { message: 'DB: ' + e.message } });
  }
  try {
    return app(req, res);
  } catch (e: any) {
    return res.status(500).json({ success: false, error: { message: 'App: ' + e.message } });
  }
}
`);

build({
  entryPoints: [entryPoint],
  bundle: true,
  platform: 'node',
  target: 'node20',
  outfile: path.join(apiDir, 'index.js'),
  format: 'cjs',
  sourcemap: false,
  minify: false,
  logLevel: 'info',
  nodePaths: [
    path.join(serverDir, 'node_modules'),
  ],
}).then(() => {
  console.log('Bundled successfully to api/index.js');
  if (fs.existsSync(entryPoint)) fs.unlinkSync(entryPoint);
}).catch((err) => {
  console.error('Bundle failed:', err);
  process.exit(1);
});
