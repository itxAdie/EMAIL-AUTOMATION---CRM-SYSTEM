import { Request, Response } from 'express';
import { AuditLog } from '../models';
import { asyncHandler } from '../middleware/errorHandler';

export const getAuditLogs = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 50;
  const entityType = req.query.entityType as string;
  const action = req.query.action as string;
  const isAIGenerated = req.query.isAIGenerated as string;

  const filter: any = {};
  if (entityType) filter.entityType = entityType;
  if (action) filter.action = action;
  if (isAIGenerated !== undefined) filter.isAIGenerated = isAIGenerated === 'true';

  const total = await AuditLog.countDocuments(filter);
  const logs = await AuditLog.find(filter)
    .sort({ timestamp: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: logs,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});
