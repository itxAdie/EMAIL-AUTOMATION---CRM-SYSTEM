import { Request, Response } from 'express';
import { FollowUp } from '../models';
import { createAuditLog } from '../utils/auditLogger';
import { asyncHandler, createAppError } from '../middleware/errorHandler';

export const getFollowUps = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string;
  const type = req.query.type as string;

  const filter: any = {};
  if (status) filter.status = status;
  if (type) filter.type = type;

  const total = await FollowUp.countDocuments(filter);
  const followUps = await FollowUp.find(filter)
    .populate('customer', 'name email company')
    .populate('company', 'name')
    .populate('assignedTo', 'name email')
    .sort({ dueDate: 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: followUps,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getFollowUpById = asyncHandler(async (req: Request, res: Response) => {
  const followUp = await FollowUp.findById(req.params.id)
    .populate('customer')
    .populate('company')
    .populate('assignedTo', 'name email');

  if (!followUp) {
    throw createAppError('Follow-up not found', 404);
  }

  res.json({ success: true, data: followUp });
});

export const createFollowUp = asyncHandler(async (req: Request, res: Response) => {
  const followUp = await FollowUp.create(req.body);

  await createAuditLog({
    action: 'FOLLOWUP_CREATED',
    entityType: 'FollowUp',
    entityId: followUp._id,
    newValue: { title: followUp.title, dueDate: followUp.dueDate, type: followUp.type },
  });

  res.status(201).json({ success: true, data: followUp });
});

export const completeFollowUp = asyncHandler(async (req: Request, res: Response) => {
  const followUp = await FollowUp.findById(req.params.id);

  if (!followUp) {
    throw createAppError('Follow-up not found', 404);
  }

  followUp.status = 'COMPLETED';
  followUp.completedAt = new Date();
  if (req.body.notes) followUp.notes = req.body.notes;
  await followUp.save();

  await createAuditLog({
    action: 'FOLLOWUP_COMPLETED',
    entityType: 'FollowUp',
    entityId: followUp._id,
    newValue: { status: 'COMPLETED' },
  });

  res.json({ success: true, data: followUp });
});

export const cancelFollowUp = asyncHandler(async (req: Request, res: Response) => {
  const followUp = await FollowUp.findById(req.params.id);

  if (!followUp) {
    throw createAppError('Follow-up not found', 404);
  }

  followUp.status = 'CANCELLED';
  await followUp.save();

  res.json({ success: true, data: followUp });
});

export const updateFollowUp = asyncHandler(async (req: Request, res: Response) => {
  const followUp = await FollowUp.findById(req.params.id);

  if (!followUp) {
    throw createAppError('Follow-up not found', 404);
  }

  Object.assign(followUp, req.body);
  await followUp.save();

  res.json({ success: true, data: followUp });
});

export const getFollowUpStats = asyncHandler(async (_req: Request, res: Response) => {
  const now = new Date();

  const overdue = await FollowUp.countDocuments({
    status: 'PENDING',
    dueDate: { $lt: now },
  });

  const dueToday = await FollowUp.countDocuments({
    status: 'PENDING',
    dueDate: {
      $gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
      $lt: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
    },
  });

  const dueThisWeek = await FollowUp.countDocuments({
    status: 'PENDING',
    dueDate: {
      $gte: now,
      $lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  const completed = await FollowUp.countDocuments({ status: 'COMPLETED' });
  const pending = await FollowUp.countDocuments({ status: 'PENDING' });

  res.json({
    success: true,
    data: { overdue, dueToday, dueThisWeek, completed, pending },
  });
});
