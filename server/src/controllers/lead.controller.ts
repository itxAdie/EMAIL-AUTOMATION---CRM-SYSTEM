import { Request, Response } from 'express';
import { Lead, Opportunity } from '../models';
import { createAuditLog } from '../utils/auditLogger';
import { asyncHandler, createAppError } from '../middleware/errorHandler';

export const getLeads = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string;

  const filter: any = {};
  if (status) filter.status = status;

  const total = await Lead.countDocuments(filter);
  const leads = await Lead.find(filter)
    .populate('customer', 'name email company')
    .populate('company', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: leads,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getLeadById = asyncHandler(async (req: Request, res: Response) => {
  const lead = await Lead.findById(req.params.id)
    .populate('customer')
    .populate('company')
    .populate('email');

  if (!lead) {
    throw createAppError('Lead not found', 404);
  }

  res.json({ success: true, data: lead });
});

export const createLead = asyncHandler(async (req: Request, res: Response) => {
  const lead = await Lead.create(req.body);

  await createAuditLog({
    action: 'LEAD_CREATED',
    entityType: 'Lead',
    entityId: lead._id,
    newValue: { title: lead.title, status: lead.status, value: lead.value },
  });

  res.status(201).json({ success: true, data: lead });
});

export const updateLead = asyncHandler(async (req: Request, res: Response) => {
  const lead = await Lead.findById(req.params.id);

  if (!lead) {
    throw createAppError('Lead not found', 404);
  }

  const previousValue = { status: lead.status, value: lead.value };
  Object.assign(lead, req.body);
  await lead.save();

  await createAuditLog({
    action: 'LEAD_UPDATED',
    entityType: 'Lead',
    entityId: lead._id,
    previousValue,
    newValue: req.body,
  });

  res.json({ success: true, data: lead });
});

export const getOpportunities = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string;

  const filter: any = {};
  if (status) filter.status = status;

  const total = await Opportunity.countDocuments(filter);
  const opportunities = await Opportunity.find(filter)
    .populate('customer', 'name email company')
    .populate('company', 'name')
    .populate('lead', 'title')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: opportunities,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getOpportunityById = asyncHandler(async (req: Request, res: Response) => {
  const opportunity = await Opportunity.findById(req.params.id)
    .populate('customer')
    .populate('company')
    .populate('lead');

  if (!opportunity) {
    throw createAppError('Opportunity not found', 404);
  }

  res.json({ success: true, data: opportunity });
});

export const createOpportunity = asyncHandler(async (req: Request, res: Response) => {
  const opportunity = await Opportunity.create(req.body);

  await createAuditLog({
    action: 'OPPORTUNITY_CREATED',
    entityType: 'Opportunity',
    entityId: opportunity._id,
    newValue: { title: opportunity.title, status: opportunity.status, value: opportunity.value },
  });

  res.status(201).json({ success: true, data: opportunity });
});

export const updateOpportunity = asyncHandler(async (req: Request, res: Response) => {
  const opportunity = await Opportunity.findById(req.params.id);

  if (!opportunity) {
    throw createAppError('Opportunity not found', 404);
  }

  const previousValue = { status: opportunity.status, value: opportunity.value };
  Object.assign(opportunity, req.body);
  await opportunity.save();

  await createAuditLog({
    action: 'OPPORTUNITY_UPDATED',
    entityType: 'Opportunity',
    entityId: opportunity._id,
    previousValue,
    newValue: req.body,
  });

  res.json({ success: true, data: opportunity });
});
