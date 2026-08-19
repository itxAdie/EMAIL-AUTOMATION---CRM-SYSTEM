import { Request, Response } from 'express';
import { Quotation } from '../models';
import { createAuditLog } from '../utils/auditLogger';
import { asyncHandler, createAppError } from '../middleware/errorHandler';

export const getQuotations = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string;

  const filter: any = {};
  if (status) filter.status = status;

  const total = await Quotation.countDocuments(filter);
  const quotations = await Quotation.find(filter)
    .populate('customer', 'name email company')
    .populate('company', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: quotations,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getQuotationById = asyncHandler(async (req: Request, res: Response) => {
  const quotation = await Quotation.findById(req.params.id)
    .populate('customer')
    .populate('company')
    .populate('opportunity')
    .populate('lead')
    .populate('email')
    .populate('approvedBy', 'name email');

  if (!quotation) {
    throw createAppError('Quotation not found', 404);
  }

  res.json({ success: true, data: quotation });
});

export const createQuotation = asyncHandler(async (req: Request, res: Response) => {
  const quotation = await Quotation.create(req.body);

  await createAuditLog({
    action: 'QUOTE_DRAFT_CREATED',
    entityType: 'Quotation',
    entityId: quotation._id,
    newValue: { quoteNumber: quotation.quoteNumber, status: quotation.status, total: quotation.total },
  });

  res.status(201).json({ success: true, data: quotation });
});

export const updateQuotation = asyncHandler(async (req: Request, res: Response) => {
  const quotation = await Quotation.findById(req.params.id);

  if (!quotation) {
    throw createAppError('Quotation not found', 404);
  }

  const previousValue = { status: quotation.status, total: quotation.total };
  Object.assign(quotation, req.body);
  await quotation.save();

  await createAuditLog({
    action: 'QUOTE_UPDATED',
    entityType: 'Quotation',
    entityId: quotation._id,
    previousValue,
    newValue: req.body,
  });

  res.json({ success: true, data: quotation });
});

export const submitForApproval = asyncHandler(async (req: Request, res: Response) => {
  const quotation = await Quotation.findById(req.params.id);

  if (!quotation) {
    throw createAppError('Quotation not found', 404);
  }

  quotation.status = 'PENDING_APPROVAL';
  await quotation.save();

  await createAuditLog({
    action: 'APPROVAL_REQUESTED',
    entityType: 'Quotation',
    entityId: quotation._id,
    newValue: { status: 'PENDING_APPROVAL' },
  });

  res.json({ success: true, data: quotation });
});
