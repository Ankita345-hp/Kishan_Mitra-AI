import path from 'node:path';
import { cropAnalyzeSchema } from '../validators/schemas.js';
import { analyzeCropImageTool } from '../tools/visionTool.js';
import { cropAnalysisRepo } from '../database/repositories/cropAnalysisRepo.js';
import { SAFETY_DISCLAIMER } from '../services/geminiService.js';
import { HttpError } from '../middleware/errorHandler.js';

export const cropAnalysisController = {
  async analyze(req, res, next) {
    try {
      if (!req.file) {
        throw new HttpError(400, 'Please upload a crop photograph (JPG, PNG, or WEBP).');
      }

      const parsed = cropAnalyzeSchema.parse(req.body);
      const analysisResult = await analyzeCropImageTool({
        imagePath: req.file.path,
        mimeType: req.file.mimetype,
        cropName: parsed.cropName,
        symptomDescription: parsed.symptomDescription,
        language: parsed.language,
      });

      const saved = await cropAnalysisRepo.create({
        userId: req.user.id,
        cropName: parsed.cropName,
        symptomDescription: parsed.symptomDescription,
        imagePath: `/uploads/${path.basename(req.file.path)}`,
        imageOriginalName: req.file.originalname,
        visibleSymptoms: analysisResult.visibleSymptoms || [],
        possibleIssues: analysisResult.possibleIssues || [],
        confidenceLevel: analysisResult.ok ? analysisResult.confidenceLevel : 'Unavailable',
        uncertaintyExplanation:
          analysisResult.uncertaintyExplanation || analysisResult.error || '',
        safeNextSteps: analysisResult.safeNextSteps || [],
        whenToContactExpert:
          analysisResult.whenToContactExpert ||
          'Consult your nearest Krishi Vigyan Kendra (KVK) for in-person diagnosis.',
        aiProviderStatus: analysisResult.ok ? 'ok' : 'unavailable',
        rawDisclaimer: SAFETY_DISCLAIMER,
      });

      res.status(analysisResult.ok ? 200 : 503).json({
        ok: analysisResult.ok,
        unavailable: Boolean(analysisResult.unavailable),
        error: analysisResult.error || null,
        analysis: saved,
        imageQualityAdequate: analysisResult.imageQualityAdequate ?? null,
        photoFeedback: analysisResult.photoFeedback || '',
      });
    } catch (err) {
      next(err);
    }
  },

  async list(req, res, next) {
    try {
      const analyses = await cropAnalysisRepo.listByUser(req.user.id, 30);
      res.json({ analyses });
    } catch (err) {
      next(err);
    }
  },
};
