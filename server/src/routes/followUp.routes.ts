import { Router } from 'express';
import {
  getFollowUps, getFollowUpById, createFollowUp,
  completeFollowUp, cancelFollowUp, updateFollowUp,
  getFollowUpStats,
} from '../controllers/followUp.controller';

const router = Router();

router.get('/stats', getFollowUpStats);
router.get('/', getFollowUps);
router.post('/', createFollowUp);
router.get('/:id', getFollowUpById);
router.put('/:id', updateFollowUp);
router.post('/:id/complete', completeFollowUp);
router.post('/:id/cancel', cancelFollowUp);

export default router;
