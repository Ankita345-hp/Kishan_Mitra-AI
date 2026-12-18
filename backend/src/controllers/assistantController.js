import path from 'node:path';
import { assistantQuerySchema } from '../validators/schemas.js';
import { executeAssistantRun } from '../services/agentOrchestratorService.js';
import { ensureDemoTomatoLeafImage } from '../assets/sampleDemoImage.js';

function getImageInfo(file) {
  if (!file) return { imagePath: null, imageMimeType: 'image/jpeg', imageOriginalName: null };
  return {
    imagePath: file.path,
    imageMimeType: file.mimetype || 'image/jpeg',
    imageOriginalName: file.originalname || path.basename(file.path),
  };
}

export const assistantController = {
  async query(req, res, next) {
    try {
      const parsed = assistantQuerySchema.parse(req.body);
      const img = getImageInfo(req.file);

      const result = await executeAssistantRun({
        userId: req.user.id,
        question: parsed.question,
        cropName: parsed.cropName,
        location: parsed.location,
        language: parsed.language,
        imagePath: img.imagePath,
        imageMimeType: img.imageMimeType,
        imageOriginalName: img.imageOriginalName,
        isDemo: parsed.isDemo === true || parsed.isDemo === 'true',
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async queryStream(req, res) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (event, data) => {
      res.write(`event: ${event}\n`);
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    try {
      const parsed = assistantQuerySchema.parse(req.body);
      const img = getImageInfo(req.file);

      await executeAssistantRun({
        userId: req.user.id,
        question: parsed.question,
        cropName: parsed.cropName,
        location: parsed.location,
        language: parsed.language,
        imagePath: img.imagePath,
        imageMimeType: img.imageMimeType,
        imageOriginalName: img.imageOriginalName,
        isDemo: parsed.isDemo === true || parsed.isDemo === 'true',
        onEvent: (type, payload) => {
          sendEvent(type, payload);
        },
      });

      res.end();
    } catch (err) {
      const message =
        err?.name === 'ZodError'
          ? err.errors.map((e) => e.message).join('; ')
          : err?.message || 'Execution failed';
      sendEvent('error', { error: message });
      res.end();
    }
  },

  async runDemoStream(req, res) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (event, data) => {
      res.write(`event: ${event}\n`);
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    try {
      const language = ['en', 'hi', 'or'].includes(req.body?.language) ? req.body.language : 'or';
      const demoImagePath = ensureDemoTomatoLeafImage();

      await executeAssistantRun({
        userId: req.user.id,
        question: 'My tomato plants are showing unusual spots on the leaves. What should I do?',
        cropName: 'Tomato',
        location: 'Cuttack, Odisha',
        language,
        imagePath: demoImagePath,
        imageMimeType: 'image/png',
        imageOriginalName: 'demo-tomato-leaf.png',
        isDemo: true,
        onEvent: (type, payload) => {
          sendEvent(type, payload);
        },
      });

      res.end();
    } catch (err) {
      sendEvent('error', { error: err?.message || 'Demo run failed' });
      res.end();
    }
  },
};
