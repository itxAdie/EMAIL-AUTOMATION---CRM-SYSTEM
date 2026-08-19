import { Request, Response } from 'express';
import { TechnicalCase } from '../models';
import { createAuditLog } from '../utils/auditLogger';
import { asyncHandler, createAppError } from '../middleware/errorHandler';

export const getTechnicalCases = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string;
  const priority = req.query.priority as string;

  const filter: any = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const total = await TechnicalCase.countDocuments(filter);
  const cases = await TechnicalCase.find(filter)
    .populate('customer', 'name email company')
    .populate('company', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: cases,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getTechnicalCaseById = asyncHandler(async (req: Request, res: Response) => {
  const techCase = await TechnicalCase.findById(req.params.id)
    .populate('customer')
    .populate('company')
    .populate('email')
    .populate('assignedTo', 'name email');

  if (!techCase) {
    throw createAppError('Technical case not found', 404);
  }

  res.json({ success: true, data: techCase });
});

export const createTechnicalCase = asyncHandler(async (req: Request, res: Response) => {
  const techCase = await TechnicalCase.create(req.body);

  await createAuditLog({
    action: 'TECHNICAL_CASE_CREATED',
    entityType: 'TechnicalCase',
    entityId: techCase._id,
    newValue: { title: techCase.title, status: techCase.status, priority: techCase.priority },
  });

  res.status(201).json({ success: true, data: techCase });
});

export const updateTechnicalCase = asyncHandler(async (req: Request, res: Response) => {
  const techCase = await TechnicalCase.findById(req.params.id);

  if (!techCase) {
    throw createAppError('Technical case not found', 404);
  }

  const previousValue = { status: techCase.status };
  Object.assign(techCase, req.body);
  await techCase.save();

  await createAuditLog({
    action: 'TECHNICAL_CASE_UPDATED',
    entityType: 'TechnicalCase',
    entityId: techCase._id,
    previousValue,
    newValue: req.body,
  });

  res.json({ success: true, data: techCase });
});

export const getTechnicalCaseStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await TechnicalCase.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const priorityStats = await TechnicalCase.aggregate([
    { $group: { _id: '$priority', count: { $sum: 1 } } },
  ]);

  res.json({
    success: true,
    data: {
      byStatus: stats,
      byPriority: priorityStats,
      total: await TechnicalCase.countDocuments(),
      open: await TechnicalCase.countDocuments({ status: { $nin: ['RESOLVED', 'CLOSED'] } }),
    },
  });
});
