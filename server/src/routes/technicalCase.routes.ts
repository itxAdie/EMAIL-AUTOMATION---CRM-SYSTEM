import { Router } from 'express';
import {
  getTechnicalCases, getTechnicalCaseById, createTechnicalCase,
  updateTechnicalCase, getTechnicalCaseStats,
} from '../controllers/technicalCase.controller';

const router = Router();

router.get('/stats', getTechnicalCaseStats);
router.get('/', getTechnicalCases);
router.post('/', createTechnicalCase);
router.get('/:id', getTechnicalCaseById);
router.put('/:id', updateTechnicalCase);

export default router;
