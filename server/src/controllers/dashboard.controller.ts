import { Request, Response } from 'express';
import {
  Email, Customer, Company, Lead, Opportunity,
  TechnicalCase, Quotation, ApprovalRequest, FollowUp,
  Tender, AuditLog, ServiceRequest
} from '../models';
import { asyncHandler } from '../middleware/errorHandler';

export const getDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const now = new Date();

  const [
    newEmails,
    aiProcessedEmails,
    waitingHumanEmails,
    openTechnicalCases,
    newLeads,
    activeOpportunities,
    pendingQuotations,
    pendingApprovals,
    followUpsDue,
    overdueFollowUps,
    upcomingTenders,
    recentActivity,
    totalCustomers,
    totalCompanies,
    emailStats,
    recentAIActivity,
  ] = await Promise.all([
    Email.countDocuments({ status: 'NEW' }),
    Email.countDocuments({ status: 'AI_PROCESSED' }),
    Email.countDocuments({ status: { $in: ['WAITING_HUMAN', 'DRAFT_READY'] } }),
    TechnicalCase.countDocuments({ status: { $nin: ['RESOLVED', 'CLOSED'] } }),
    Lead.countDocuments({ status: 'NEW' }),
    Opportunity.countDocuments({ status: { $nin: ['WON', 'LOST'] } }),
    Quotation.countDocuments({ status: { $in: ['DRAFT', 'PENDING_APPROVAL'] } }),
    ApprovalRequest.countDocuments({ status: 'PENDING' }),
    FollowUp.countDocuments({
      status: 'PENDING',
      dueDate: { $gte: now, $lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) },
    }),
    FollowUp.countDocuments({
      status: 'PENDING',
      dueDate: { $lt: now },
    }),
    Tender.countDocuments({
      status: { $in: ['IDENTIFIED', 'REVIEWING', 'PREPARING'] },
      deadline: { $gte: now },
    }),
    AuditLog.find().sort({ timestamp: -1 }).limit(10),
    Customer.countDocuments(),
    Company.countDocuments(),
    Email.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    AuditLog.find({ isAIGenerated: true }).sort({ timestamp: -1 }).limit(10),
  ]);

  res.json({
    success: true,
    data: {
      emails: {
        new: newEmails,
        aiProcessed: aiProcessedEmails,
        waitingHuman: waitingHumanEmails,
        stats: emailStats,
      },
      technicalCases: {
        open: openTechnicalCases,
      },
      sales: {
        newLeads,
        activeOpportunities,
      },
      quotations: {
        pending: pendingQuotations,
      },
      approvals: {
        pending: pendingApprovals,
      },
      followUps: {
        due: followUpsDue,
        overdue: overdueFollowUps,
      },
      tenders: {
        upcoming: upcomingTenders,
      },
      crm: {
        totalCustomers,
        totalCompanies,
      },
      recentActivity,
      recentAIActivity,
    },
  });
});
