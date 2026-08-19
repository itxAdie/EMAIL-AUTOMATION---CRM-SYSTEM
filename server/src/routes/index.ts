import { Router } from 'express';
import healthRoutes from './health.routes';
import emailRoutes from './email.routes';
import customerRoutes from './customer.routes';
import companyRoutes from './company.routes';
import leadRoutes, { opportunityRouter } from './lead.routes';
import technicalCaseRoutes from './technicalCase.routes';
import quotationRoutes from './quotation.routes';
import approvalRoutes from './approval.routes';
import followUpRoutes from './followUp.routes';
import knowledgeRoutes from './knowledge.routes';
import tenderRoutes from './tender.routes';
import serviceRequestRoutes from './serviceRequest.routes';
import auditLogRoutes from './auditLog.routes';
import dashboardRoutes from './dashboard.routes';

const router = Router();

router.use('/', healthRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/emails', emailRoutes);
router.use('/customers', customerRoutes);
router.use('/companies', companyRoutes);
router.use('/leads', leadRoutes);
router.use('/opportunities', opportunityRouter);
router.use('/technical-cases', technicalCaseRoutes);
router.use('/quotations', quotationRoutes);
router.use('/approvals', approvalRoutes);
router.use('/followups', followUpRoutes);
router.use('/knowledge', knowledgeRoutes);
router.use('/tenders', tenderRoutes);
router.use('/service-requests', serviceRequestRoutes);
router.use('/audit-logs', auditLogRoutes);

export default router;
