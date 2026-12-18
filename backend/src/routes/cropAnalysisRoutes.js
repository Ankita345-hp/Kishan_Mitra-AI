import { Router } from 'express';
import { cropAnalysisController } from '../controllers/cropAnalysisController.js';
import { requireAuth } from '../middleware/auth.js';
import { cropUpload } from '../middleware/upload.js';

const router = Router();

router.post('/analyze', requireAuth, cropUpload.single('image'), cropAnalysisController.analyze);
router.get('/', requireAuth, cropAnalysisController.list);

export default router;
