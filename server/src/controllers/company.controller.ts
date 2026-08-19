import { Request, Response } from 'express';
import { Company, Contact } from '../models';
import { createAuditLog } from '../utils/auditLogger';
import { asyncHandler, createAppError } from '../middleware/errorHandler';

export const getCompanies = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const search = req.query.search as string;

  const filter: any = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { industry: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await Company.countDocuments(filter);
  const companies = await Company.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: companies,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getCompanyById = asyncHandler(async (req: Request, res: Response) => {
  const company = await Company.findById(req.params.id);

  if (!company) {
    throw createAppError('Company not found', 404);
  }

  const contacts = await Contact.find({ company: company._id });

  res.json({
    success: true,
    data: { ...company.toObject(), contacts },
  });
});

export const createCompany = asyncHandler(async (req: Request, res: Response) => {
  const company = await Company.create(req.body);

  await createAuditLog({
    action: 'COMPANY_CREATED',
    entityType: 'Company',
    entityId: company._id,
    newValue: { name: company.name },
  });

  res.status(201).json({ success: true, data: company });
});

export const updateCompany = asyncHandler(async (req: Request, res: Response) => {
  const company = await Company.findById(req.params.id);

  if (!company) {
    throw createAppError('Company not found', 404);
  }

  const previousValue = { ...company.toObject() };
  Object.assign(company, req.body);
  await company.save();

  await createAuditLog({
    action: 'COMPANY_UPDATED',
    entityType: 'Company',
    entityId: company._id,
    previousValue,
    newValue: req.body,
  });

  res.json({ success: true, data: company });
});
