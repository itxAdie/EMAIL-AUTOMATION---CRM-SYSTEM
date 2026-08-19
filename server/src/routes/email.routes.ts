import { Router } from 'express';
import {
  getEmails, getEmailById, createEmail, analyzeEmailById,
  draftEmailReply, approveEmail, escalateEmail, markEmailRead,
  getEmailStats,
} from '../controllers/email.controller';
import { validateEmail } from '../middleware/validation';

const router = Router();

router.get('/stats', getEmailStats);
router.get('/', getEmails);
router.post('/', validateEmail, createEmail);
router.get('/:id', getEmailById);
router.post('/:id/analyze', analyzeEmailById);
router.post('/:id/draft', draftEmailReply);
router.post('/:id/approve', approveEmail);
router.post('/:id/escalate', escalateEmail);
router.patch('/:id/read', markEmailRead);

export default router;
