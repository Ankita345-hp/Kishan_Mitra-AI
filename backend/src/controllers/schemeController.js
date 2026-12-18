import { findGovernmentSchemes } from '../tools/schemeTool.js';
import { schemeRepo } from '../database/repositories/schemeRepo.js';
import { saveSchemeSchema } from '../validators/schemas.js';

export const schemeController = {
  async list(req, res, next) {
    try {
      const state = (req.query.state || 'All').trim();
      const category = (req.query.category || 'all').trim();
      const search = (req.query.search || '').trim();
      const language = ['en', 'hi', 'or'].includes(req.query.language) ? req.query.language : 'en';

      const result = findGovernmentSchemes({ state, category, search, language });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async listSaved(req, res, next) {
    try {
      const saved = await schemeRepo.listByUser(req.user.id);
      res.json({ savedSchemes: saved });
    } catch (err) {
      next(err);
    }
  },

  async save(req, res, next) {
    try {
      const parsed = saveSchemeSchema.parse(req.body);
      const saved = await schemeRepo.saveScheme({
        userId: req.user.id,
        ...parsed,
      });
      res.status(201).json({ savedScheme: saved });
    } catch (err) {
      next(err);
    }
  },

  async removeSaved(req, res, next) {
    try {
      await schemeRepo.remove(req.user.id, req.params.schemeId);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  },
};
