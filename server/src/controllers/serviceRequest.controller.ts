import { Request, Response } from 'express';
import { ServiceRequest } from '../models';
import { createAuditLog } from '../utils/auditLogger';
import { asyncHandler, createAppError } from '../middleware/errorHandler';

export const getServiceRequests = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string;

  const filter: any = {};
  if (status) filter.status = status;

  const total = await ServiceRequest.countDocuments(filter);
  const requests = await ServiceRequest.find(filter)
    .populate('customer', 'name email company')
    .populate('company', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: requests,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getServiceRequestById = asyncHandler(async (req: Request, res: Response) => {
  const request = await ServiceRequest.findById(req.params.id)
    .populate('customer')
    .populate('company')
    .populate('technicalCase')
    .populate('assignedTechnicians', 'name email');

  if (!request) {
    throw createAppError('Service request not found', 404);
  }

  res.json({ success: true, data: request });
});

export const createServiceRequest = asyncHandler(async (req: Request, res: Response) => {
  const request = await ServiceRequest.create(req.body);

  await createAuditLog({
    action: 'SERVICE_REQUEST_CREATED',
    entityType: 'ServiceRequest',
    entityId: request._id,
    newValue: { title: request.title, serviceType: request.serviceType, status: request.status },
  });

  res.status(201).json({ success: true, data: request });
});

export const updateServiceRequest = asyncHandler(async (req: Request, res: Response) => {
  const request = await ServiceRequest.findById(req.params.id);

  if (!request) {
    throw createAppError('Service request not found', 404);
  }

  const previousValue = { status: request.status };
  Object.assign(request, req.body);
  await request.save();

  await createAuditLog({
    action: 'SERVICE_REQUEST_UPDATED',
    entityType: 'ServiceRequest',
    entityId: request._id,
    previousValue,
    newValue: req.body,
  });

  res.json({ success: true, data: request });
});
