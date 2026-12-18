import { Router } from 'express';
import { assistantController } from '../controllers/assistantController.js';
import { requireAuth } from '../middleware/auth.js';
import { cropUpload } from '../middleware/upload.js';

const router = Router();

router.post('/query', requireAuth, cropUpload.single('image'), assistantController.query);
router.post('/query/stream', requireAuth, cropUpload.single('image'), assistantController.queryStream);
router.post('/demo/stream', requireAuth, assistantController.runDemoStream);

export default router;
