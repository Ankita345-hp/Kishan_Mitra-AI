import { getWeatherIntelligence } from '../tools/weatherTool.js';
import { HttpError } from '../middleware/errorHandler.js';

export const weatherController = {
  async getWeather(req, res, next) {
    try {
      const location = (req.query.location || '').trim();
      const cropName = (req.query.cropName || '').trim();
      const language = ['en', 'hi', 'or'].includes(req.query.language) ? req.query.language : 'en';

      if (!location) {
        throw new HttpError(400, 'Query parameter "location" is required.');
      }

      const result = await getWeatherIntelligence({ location, cropName, language });
      if (!result.ok) {
        return res.status(503).json(result);
      }

      return res.json(result);
    } catch (err) {
      return next(err);
    }
  },
};
