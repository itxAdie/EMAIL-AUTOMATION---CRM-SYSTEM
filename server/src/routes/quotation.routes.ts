import { Router } from 'express';
import {
  getQuotations, getQuotationById, createQuotation,
  updateQuotation, submitForApproval,
} from '../controllers/quotation.controller';
import { validateQuotation } from '../middleware/validation';

const router = Router();

router.get('/', getQuotations);
router.post('/', validateQuotation, createQuotation);
router.get('/:id', getQuotationById);
router.put('/:id', updateQuotation);
router.post('/:id/submit-for-approval', submitForApproval);

export default router;
