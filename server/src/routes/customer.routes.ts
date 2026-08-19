import { Router } from 'express';
import { getCustomers, getCustomerById, createCustomer, updateCustomer } from '../controllers/customer.controller';
import { validateCustomer } from '../middleware/validation';

const router = Router();

router.get('/', getCustomers);
router.post('/', validateCustomer, createCustomer);
router.get('/:id', getCustomerById);
router.put('/:id', updateCustomer);

export default router;
