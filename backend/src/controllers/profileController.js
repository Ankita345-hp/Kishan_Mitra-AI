import { profileRepo } from '../database/repositories/profileRepo.js';
import { profileUpdateSchema } from '../validators/schemas.js';

export const profileController = {
  async getProfile(req, res, next) {
    try {
      const profile = await profileRepo.getByUserId(req.user.id);
      res.json({ profile });
    } catch (err) {
      next(err);
    }
  },

  async updateProfile(req, res, next) {
    try {
      const parsed = profileUpdateSchema.parse(req.body);
      const profile = await profileRepo.upsert(req.user.id, parsed);
      res.json({ profile });
    } catch (err) {
      next(err);
    }
  },
};
