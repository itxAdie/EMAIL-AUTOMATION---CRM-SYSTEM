import { Router } from 'express';
import {
  getKnowledgeDocuments, getKnowledgeDocumentById,
  createKnowledgeDocument, updateKnowledgeDocument,
  approveKnowledgeDocument,
} from '../controllers/knowledge.controller';
import { validateKnowledgeDocument } from '../middleware/validation';

const router = Router();

router.get('/', getKnowledgeDocuments);
router.post('/', validateKnowledgeDocument, createKnowledgeDocument);
router.get('/:id', getKnowledgeDocumentById);
router.put('/:id', updateKnowledgeDocument);
router.post('/:id/approve', approveKnowledgeDocument);

export default router;
