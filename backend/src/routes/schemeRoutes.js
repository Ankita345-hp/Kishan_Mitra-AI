import { Router } from 'express';
import { schemeController } from '../controllers/schemeController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', schemeController.list);
router.get('/saved', requireAuth, schemeController.listSaved);
router.post('/save', requireAuth, schemeController.save);
router.delete('/saved/:schemeId', requireAuth, schemeController.removeSaved);

export default router;
