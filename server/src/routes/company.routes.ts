import { Router } from 'express';
import { getCompanies, getCompanyById, createCompany, updateCompany } from '../controllers/company.controller';

const router = Router();

router.get('/', getCompanies);
router.post('/', createCompany);
router.get('/:id', getCompanyById);
router.put('/:id', updateCompany);

export default router;
