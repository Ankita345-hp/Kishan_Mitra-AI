import { Router } from 'express';
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import assistantRoutes from './assistantRoutes.js';
import cropAnalysisRoutes from './cropAnalysisRoutes.js';
import weatherRoutes from './weatherRoutes.js';
import knowledgeRoutes from './knowledgeRoutes.js';
import schemeRoutes from './schemeRoutes.js';
import historyRoutes from './historyRoutes.js';
import { getDbStatus } from '../database/db.js';
import { isGeminiConfigured } from '../services/geminiService.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'KisanMitra AI Backend',
    timestamp: new Date().toISOString(),
    database: getDbStatus(),
    integrations: {
      openMeteoWeather: 'ready (live API, no key required)',
      agriculturalKnowledge: 'ready (ICAR/OUAT verified directory + live search)',
      governmentSchemes: 'ready (verified GOI & Odisha registry)',
      geminiVisionAndNlu: isGeminiConfigured() ? 'configured' : 'not_configured (missing GEMINI_API_KEY)',
    },
  });
});

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/assistant', assistantRoutes);
router.use('/crop-analysis', cropAnalysisRoutes);
router.use('/weather', weatherRoutes);
router.use('/knowledge', knowledgeRoutes);
router.use('/schemes', schemeRoutes);
router.use('/history', historyRoutes);

export default router;
