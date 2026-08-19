import { Router } from 'express';
import {
  getLeads, getLeadById, createLead, updateLead,
  getOpportunities, getOpportunityById, createOpportunity, updateOpportunity,
} from '../controllers/lead.controller';
import { validateLead } from '../middleware/validation';

const router = Router();

router.get('/', getLeads);
router.post('/', validateLead, createLead);
router.get('/:id', getLeadById);
router.put('/:id', updateLead);

const opportunityRouter = Router();
opportunityRouter.get('/', getOpportunities);
opportunityRouter.post('/', createOpportunity);
opportunityRouter.get('/:id', getOpportunityById);
opportunityRouter.put('/:id', updateOpportunity);

export { opportunityRouter };
export default router;
