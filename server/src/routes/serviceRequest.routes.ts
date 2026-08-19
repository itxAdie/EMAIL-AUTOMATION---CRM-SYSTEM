import { Router } from 'express';
import {
  getServiceRequests, getServiceRequestById,
  createServiceRequest, updateServiceRequest,
} from '../controllers/serviceRequest.controller';

const router = Router();

router.get('/', getServiceRequests);
router.post('/', createServiceRequest);
router.get('/:id', getServiceRequestById);
router.put('/:id', updateServiceRequest);

export default router;
