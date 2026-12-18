import { Router } from 'express';
import { knowledgeController } from '../controllers/knowledgeController.js';

const router = Router();

router.get('/search', knowledgeController.search);

export default router;
