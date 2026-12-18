import { Router } from 'express';
import { historyController } from '../controllers/historyController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, historyController.getAll);
router.get('/executions/:runId', requireAuth, historyController.getExecution);
router.post('/action-plans/:id/approve', requireAuth, historyController.approveActionPlan);

export default router;
