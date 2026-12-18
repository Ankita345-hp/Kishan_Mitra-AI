import { authService } from '../services/authService.js';
import { loginSchema, signupSchema } from '../validators/schemas.js';

export const authController = {
  async signup(req, res, next) {
    try {
      const parsed = signupSchema.parse(req.body);
      const result = await authService.signup(parsed);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async demoLogin(_req, res, next) {
    try {
      const result = await authService.demoLogin();
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const parsed = loginSchema.parse(req.body);
      const result = await authService.login(parsed);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async me(req, res, next) {
    try {
      const result = await authService.getCurrentUser(req.user.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
};
