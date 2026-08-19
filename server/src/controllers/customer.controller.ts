import { Request, Response } from 'express';
import { Customer, Company, Contact, Email, Lead, Opportunity, TechnicalCase, Quotation, FollowUp } from '../models';
import { createAuditLog } from '../utils/auditLogger';
import { asyncHandler, createAppError } from '../middleware/errorHandler';

export const getCustomers = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const search = req.query.search as string;

  const filter: any = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await Customer.countDocuments(filter);
  const customers = await Customer.find(filter)
    .populate('company', 'name')
    .populate('contact', 'firstName lastName email phone')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: customers,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getCustomerById = asyncHandler(async (req: Request, res: Response) => {
  const customer = await Customer.findById(req.params.id)
    .populate('company')
    .populate('contact');

  if (!customer) {
    throw createAppError('Customer not found', 404);
  }

  const emails = await Email.find({ customer: customer._id }).sort({ receivedAt: -1 }).limit(20);
  const leads = await Lead.find({ customer: customer._id }).sort({ createdAt: -1 });
  const opportunities = await Opportunity.find({ customer: customer._id }).sort({ createdAt: -1 });
  const technicalCases = await TechnicalCase.find({ customer: customer._id }).sort({ createdAt: -1 });
  const quotations = await Quotation.find({ customer: customer._id }).sort({ createdAt: -1 });
  const followUps = await FollowUp.find({ customer: customer._id }).sort({ dueDate: -1 });

  res.json({
    success: true,
    data: {
      ...customer.toObject(),
      emails,
      leads,
      opportunities,
      technicalCases,
      quotations,
      followUps,
    },
  });
});

export const createCustomer = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, phone, company, contact, customerType, tags, notes } = req.body;

  const customer = await Customer.create({
    name,
    email: email || '',
    phone: phone || '',
    company: company || null,
    contact: contact || null,
    customerType: customerType || 'commercial',
    tags: tags || [],
    notes: notes || '',
  });

  await createAuditLog({
    action: 'CUSTOMER_CREATED',
    entityType: 'Customer',
    entityId: customer._id,
    newValue: { name, email },
  });

  res.status(201).json({ success: true, data: customer });
});

export const updateCustomer = asyncHandler(async (req: Request, res: Response) => {
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    throw createAppError('Customer not found', 404);
  }

  const previousValue = { ...customer.toObject() };
  Object.assign(customer, req.body);
  await customer.save();

  await createAuditLog({
    action: 'CUSTOMER_UPDATED',
    entityType: 'Customer',
    entityId: customer._id,
    previousValue,
    newValue: req.body,
  });

  res.json({ success: true, data: customer });
});
