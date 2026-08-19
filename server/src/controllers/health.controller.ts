import { Request, Response } from 'express';
import mongoose from 'mongoose';

export const healthCheck = async (_req: Request, res: Response): Promise<void> => {
  const dbState = mongoose.connection.readyState;
  const states: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.json({
    success: true,
    data: {
      status: dbState === 1 ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      database: states[dbState] || 'unknown',
      uptime: process.uptime(),
    },
  });
};
