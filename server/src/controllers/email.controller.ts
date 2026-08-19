import { Request, Response } from 'express';
import { Email, Customer, Company } from '../models';
import { analyzeEmail, getRelevantKnowledge } from '../services/ai/email-analysis.service';
import { createAuditLog } from '../utils/auditLogger';
import { asyncHandler, createAppError } from '../middleware/errorHandler';

function generateMessageId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export const getEmails = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string;
  const category = req.query.category as string;
  const search = req.query.search as string;

  const filter: any = {};
  if (status) filter.status = status;
  if (category) filter['classification.category'] = category;
  if (search) {
    filter.$or = [
      { subject: { $regex: search, $options: 'i' } },
      { sender: { $regex: search, $options: 'i' } },
      { senderName: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await Email.countDocuments(filter);
  const emails = await Email.find(filter)
    .populate('customer', 'name email company')
    .populate('company', 'name')
    .sort({ receivedAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: emails,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

export const getEmailById = asyncHandler(async (req: Request, res: Response) => {
  const email = await Email.findById(req.params.id)
    .populate('customer')
    .populate('company')
    .populate('assignedTo', 'name email');

  if (!email) {
    throw createAppError('Email not found', 404);
  }

  res.json({ success: true, data: email });
});

export const createEmail = asyncHandler(async (req: Request, res: Response) => {
  const { sender, senderName, recipient, subject, body, receivedAt } = req.body;

  const email = await Email.create({
    messageId: generateMessageId(),
    sender,
    senderName: senderName || '',
    recipient: recipient || 'inbox@company.ca',
    subject,
    body,
    receivedAt: receivedAt ? new Date(receivedAt) : new Date(),
    status: 'NEW',
  });

  await createAuditLog({
    action: 'EMAIL_RECEIVED',
    entityType: 'Email',
    entityId: email._id,
    newValue: { sender, subject, status: 'NEW' },
  });

  res.status(201).json({ success: true, data: email });
});

export const analyzeEmailById = asyncHandler(async (req: Request, res: Response) => {
  const email = await Email.findById(req.params.id).populate('customer');

  if (!email) {
    throw createAppError('Email not found', 404);
  }

  let customerContext = '';
  if (email.customer) {
    const customer = email.customer as any;
    customerContext = `Known customer: ${customer.name}, Company: ${customer.company || 'Unknown'}`;
  }

  const knowledgeContext = await getRelevantKnowledge('FAQ', [email.subject]);
  if (knowledgeContext) {
    customerContext += `\n\nRelevant knowledge:\n${knowledgeContext}`;
  }

  const analysis = await analyzeEmail(
    email.sender,
    email.subject,
    email.body,
    customerContext || undefined
  );

  email.classification = {
    category: analysis.classification.category as any,
    confidence: analysis.classification.confidence,
    urgency: analysis.classification.urgency as any,
    sentiment: analysis.classification.sentiment,
    requiresHumanAttention: analysis.classification.requiresHumanAttention,
    requiresHumanApproval: analysis.classification.requiresHumanApproval,
  };
  email.extractedInformation = analysis.extractedInformation as any;
  email.missingInformation = analysis.missingInformation;
  email.summary = analysis.summary;
  email.customerIntent = analysis.customerIntent;
  email.recommendedAction = analysis.recommendedAction;
  email.draftReply = analysis.draftReply;
  email.status = 'AI_PROCESSED';

  if (analysis.classification.requiresHumanAttention) {
    email.status = 'WAITING_HUMAN';
  }
  if (analysis.draftReply) {
    email.status = 'DRAFT_READY';
  }

  await email.save();

  await createAuditLog({
    action: 'EMAIL_CLASSIFIED',
    entityType: 'Email',
    entityId: email._id,
    isAIGenerated: true,
    newValue: {
      category: analysis.classification.category,
      urgency: analysis.classification.urgency,
      confidence: analysis.classification.confidence,
      status: email.status,
    },
  });

  res.json({
    success: true,
    data: {
      email,
      analysis,
    },
  });
});

export const draftEmailReply = asyncHandler(async (req: Request, res: Response) => {
  const email = await Email.findById(req.params.id);

  if (!email) {
    throw createAppError('Email not found', 404);
  }

  const knowledgeContext = await getRelevantKnowledge('FAQ', [email.subject, ...email.missingInformation]);

  const analysis = await analyzeEmail(
    email.sender,
    email.subject,
    email.body,
    knowledgeContext || undefined
  );

  email.draftReply = analysis.draftReply;
  email.status = 'DRAFT_READY';
  await email.save();

  await createAuditLog({
    action: 'AI_DRAFT_GENERATED',
    entityType: 'Email',
    entityId: email._id,
    isAIGenerated: true,
    newValue: { draftReply: analysis.draftReply },
  });

  res.json({ success: true, data: { email, analysis } });
});

export const approveEmail = asyncHandler(async (req: Request, res: Response) => {
  const email = await Email.findById(req.params.id);

  if (!email) {
    throw createAppError('Email not found', 404);
  }

  email.status = 'APPROVED';
  await email.save();

  await createAuditLog({
    action: 'EMAIL_APPROVED',
    entityType: 'Email',
    entityId: email._id,
    newValue: { status: 'APPROVED' },
  });

  res.json({ success: true, data: email });
});

export const escalateEmail = asyncHandler(async (req: Request, res: Response) => {
  const email = await Email.findById(req.params.id);

  if (!email) {
    throw createAppError('Email not found', 404);
  }

  email.status = 'ESCALATED';
  await email.save();

  await createAuditLog({
    action: 'EMAIL_ESCALATED',
    entityType: 'Email',
    entityId: email._id,
    newValue: { status: 'ESCALATED', reason: req.body.reason || 'Manual escalation' },
  });

  res.json({ success: true, data: email });
});

export const markEmailRead = asyncHandler(async (req: Request, res: Response) => {
  const email = await Email.findById(req.params.id);

  if (!email) {
    throw createAppError('Email not found', 404);
  }

  email.isRead = true;
  await email.save();

  res.json({ success: true, data: email });
});

export const getEmailStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await Email.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const categoryStats = await Email.aggregate([
    {
      $group: {
        _id: '$classification.category',
        count: { $sum: 1 },
      },
    },
  ]);

  const urgencyStats = await Email.aggregate([
    {
      $group: {
        _id: '$classification.urgency',
        count: { $sum: 1 },
      },
    },
  ]);

  const unread = await Email.countDocuments({ isRead: false });

  res.json({
    success: true,
    data: {
      byStatus: stats,
      byCategory: categoryStats,
      byUrgency: urgencyStats,
      unread,
      total: await Email.countDocuments(),
    },
  });
});
