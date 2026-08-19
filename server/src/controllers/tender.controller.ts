import { Request, Response } from 'express';
import { Tender } from '../models';
import { createAuditLog } from '../utils/auditLogger';
import { asyncHandler, createAppError } from '../middleware/errorHandler';

export const getTenders = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string;

  const filter: any = {};
  if (status) filter.status = status;

  const total = await Tender.countDocuments(filter);
  const tenders = await Tender.find(filter)
    .populate('customer', 'name email company')
    .populate('company', 'name')
    .sort({ deadline: 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: tenders,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getTenderById = asyncHandler(async (req: Request, res: Response) => {
  const tender = await Tender.findById(req.params.id)
    .populate('customer')
    .populate('company')
    .populate('email')
    .populate('opportunity');

  if (!tender) {
    throw createAppError('Tender not found', 404);
  }

  res.json({ success: true, data: tender });
});

export const createTender = asyncHandler(async (req: Request, res: Response) => {
  const tender = await Tender.create(req.body);

  await createAuditLog({
    action: 'TENDER_CREATED',
    entityType: 'Tender',
    entityId: tender._id,
    newValue: { title: tender.title, deadline: tender.deadline, status: tender.status },
  });

  res.status(201).json({ success: true, data: tender });
});

export const updateTender = asyncHandler(async (req: Request, res: Response) => {
  const tender = await Tender.findById(req.params.id);

  if (!tender) {
    throw createAppError('Tender not found', 404);
  }

  const previousValue = { status: tender.status };
  Object.assign(tender, req.body);
  await tender.save();

  await createAuditLog({
    action: 'TENDER_UPDATED',
    entityType: 'Tender',
    entityId: tender._id,
    previousValue,
    newValue: req.body,
  });

  res.json({ success: true, data: tender });
});
