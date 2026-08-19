import { Request, Response } from 'express';
import { ApprovalRequest } from '../models';
import { createAuditLog } from '../utils/auditLogger';
import { asyncHandler, createAppError } from '../middleware/errorHandler';

export const getApprovals = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string;

  const filter: any = {};
  if (status) filter.status = status;
  else filter.status = 'PENDING';

  const total = await ApprovalRequest.countDocuments(filter);
  const approvals = await ApprovalRequest.find(filter)
    .populate('requestedBy', 'name email')
    .populate('approvedBy', 'name email')
    .sort({ requestedAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: approvals,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getApprovalById = asyncHandler(async (req: Request, res: Response) => {
  const approval = await ApprovalRequest.findById(req.params.id)
    .populate('requestedBy', 'name email')
    .populate('approvedBy', 'name email');

  if (!approval) {
    throw createAppError('Approval request not found', 404);
  }

  res.json({ success: true, data: approval });
});

export const createApproval = asyncHandler(async (req: Request, res: Response) => {
  const approval = await ApprovalRequest.create({
    ...req.body,
    requestedAt: new Date(),
    status: 'PENDING',
  });

  await createAuditLog({
    action: 'APPROVAL_REQUESTED',
    entityType: 'ApprovalRequest',
    entityId: approval._id,
    newValue: { type: approval.type, title: approval.title },
  });

  res.status(201).json({ success: true, data: approval });
});

export const approveRequest = asyncHandler(async (req: Request, res: Response) => {
  const approval = await ApprovalRequest.findById(req.params.id);

  if (!approval) {
    throw createAppError('Approval request not found', 404);
  }

  if (approval.status !== 'PENDING') {
    throw createAppError('This request has already been processed', 400);
  }

  approval.status = 'APPROVED';
  approval.approvedAt = new Date();
  approval.comments = req.body.comments || '';
  await approval.save();

  await createAuditLog({
    action: 'QUOTE_APPROVED',
    entityType: 'ApprovalRequest',
    entityId: approval._id,
    newValue: { status: 'APPROVED', comments: approval.comments },
  });

  res.json({ success: true, data: approval });
});

export const rejectRequest = asyncHandler(async (req: Request, res: Response) => {
  const approval = await ApprovalRequest.findById(req.params.id);

  if (!approval) {
    throw createAppError('Approval request not found', 404);
  }

  if (approval.status !== 'PENDING') {
    throw createAppError('This request has already been processed', 400);
  }

  approval.status = 'REJECTED';
  approval.rejectionReason = req.body.reason || 'No reason provided';
  approval.comments = req.body.comments || '';
  await approval.save();

  await createAuditLog({
    action: 'QUOTE_REJECTED',
    entityType: 'ApprovalRequest',
    entityId: approval._id,
    newValue: { status: 'REJECTED', reason: approval.rejectionReason },
  });

  res.json({ success: true, data: approval });
});

export const requestModification = asyncHandler(async (req: Request, res: Response) => {
  const approval = await ApprovalRequest.findById(req.params.id);

  if (!approval) {
    throw createAppError('Approval request not found', 404);
  }

  if (approval.status !== 'PENDING') {
    throw createAppError('This request has already been processed', 400);
  }

  approval.status = 'MODIFICATION_REQUESTED';
  approval.modifications = req.body.modifications || '';
  approval.comments = req.body.comments || '';
  await approval.save();

  await createAuditLog({
    action: 'APPROVAL_MODIFICATION_REQUESTED',
    entityType: 'ApprovalRequest',
    entityId: approval._id,
    newValue: { status: 'MODIFICATION_REQUESTED', modifications: approval.modifications },
  });

  res.json({ success: true, data: approval });
});
