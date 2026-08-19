import { Router } from 'express';
import {
  getTenders, getTenderById, createTender, updateTender,
} from '../controllers/tender.controller';

const router = Router();

router.get('/', getTenders);
router.post('/', createTender);
router.get('/:id', getTenderById);
router.put('/:id', updateTender);

export default router;
