import { retrieveAgriculturalKnowledge } from '../tools/knowledgeTool.js';

export const knowledgeController = {
  async search(req, res, next) {
    try {
      const query = (req.query.q || '').trim();
      const cropName = (req.query.crop || '').trim();
      const location = (req.query.location || '').trim();

      const result = await retrieveAgriculturalKnowledge({ query, cropName, location });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
};
