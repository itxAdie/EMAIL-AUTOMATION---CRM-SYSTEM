import { Request, Response } from 'express';
import { KnowledgeDocument } from '../models';
import { createAuditLog } from '../utils/auditLogger';
import { asyncHandler, createAppError } from '../middleware/errorHandler';

export const getKnowledgeDocuments = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const category = req.query.category as string;
  const status = req.query.status as string;
  const search = req.query.search as string;

  const filter: any = {};
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  const total = await KnowledgeDocument.countDocuments(filter);
  const docs = await KnowledgeDocument.find(filter)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .sort({ updatedAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: docs,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getKnowledgeDocumentById = asyncHandler(async (req: Request, res: Response) => {
  const doc = await KnowledgeDocument.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email');

  if (!doc) {
    throw createAppError('Knowledge document not found', 404);
  }

  res.json({ success: true, data: doc });
});

export const createKnowledgeDocument = asyncHandler(async (req: Request, res: Response) => {
  const doc = await KnowledgeDocument.create({
    ...req.body,
    version: 1,
  });

  await createAuditLog({
    action: 'KNOWLEDGE_DOC_CREATED',
    entityType: 'KnowledgeDocument',
    entityId: doc._id,
    newValue: { title: doc.title, category: doc.category, status: doc.status },
  });

  res.status(201).json({ success: true, data: doc });
});

export const updateKnowledgeDocument = asyncHandler(async (req: Request, res: Response) => {
  const doc = await KnowledgeDocument.findById(req.params.id);

  if (!doc) {
    throw createAppError('Knowledge document not found', 404);
  }

  const previousStatus = doc.status;
  Object.assign(doc, req.body);
  if (doc.status !== previousStatus) {
    doc.version = doc.version + 1;
  }
  await doc.save();

  await createAuditLog({
    action: 'KNOWLEDGE_DOC_UPDATED',
    entityType: 'KnowledgeDocument',
    entityId: doc._id,
    previousValue: { status: previousStatus },
    newValue: { status: doc.status, version: doc.version },
  });

  res.json({ success: true, data: doc });
});

export const approveKnowledgeDocument = asyncHandler(async (req: Request, res: Response) => {
  const doc = await KnowledgeDocument.findById(req.params.id);

  if (!doc) {
    throw createAppError('Knowledge document not found', 404);
  }

  doc.status = 'APPROVED';
  doc.approved = true;
  await doc.save();

  await createAuditLog({
    action: 'KNOWLEDGE_DOC_APPROVED',
    entityType: 'KnowledgeDocument',
    entityId: doc._id,
    newValue: { status: 'APPROVED', approved: true },
  });

  res.json({ success: true, data: doc });
});
