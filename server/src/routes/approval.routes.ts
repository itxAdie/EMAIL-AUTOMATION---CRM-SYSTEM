import { Router } from 'express';
import {
  getApprovals, getApprovalById, createApproval,
  approveRequest, rejectRequest, requestModification,
} from '../controllers/approval.controller';

const router = Router();

router.get('/', getApprovals);
router.post('/', createApproval);
router.get('/:id', getApprovalById);
router.post('/:id/approve', approveRequest);
router.post('/:id/reject', rejectRequest);
router.post('/:id/request-changes', requestModification);

export default router;
