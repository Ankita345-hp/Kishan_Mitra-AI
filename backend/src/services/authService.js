import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { userRepo } from '../database/repositories/userRepo.js';
import { profileRepo } from '../database/repositories/profileRepo.js';
import { HttpError } from '../middleware/errorHandler.js';

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export const authService = {
  async signup({ fullName, email, password, state, district, preferredLanguage }) {
    const existing = await userRepo.findByEmail(email);
    if (existing) {
      throw new HttpError(409, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userRepo.create({ fullName, email, passwordHash });

    const profile = await profileRepo.upsert(user.id, {
      state: state || 'Odisha',
      district: district || 'Cuttack',
      preferredLanguage: preferredLanguage || 'en',
      primaryCrops: ['Rice', 'Tomato'],
      farmerCategory: 'small_marginal',
    });

    const token = signToken(user);
    return { user, profile, token };
  },

  async login({ email, password }) {
    const userRow = await userRepo.findByEmail(email);
    if (!userRow) {
      throw new HttpError(401, 'Invalid email or password.');
    }

    const valid = await bcrypt.compare(password, userRow.password_hash);
    if (!valid) {
      throw new HttpError(401, 'Invalid email or password.');
    }

    const user = {
      id: userRow.id,
      full_name: userRow.full_name,
      email: userRow.email,
      role: userRow.role,
      created_at: userRow.created_at,
    };
    const profile = await profileRepo.getByUserId(user.id);
    const token = signToken(user);

    return { user, profile, token };
  },

  async getCurrentUser(userId) {
    const user = await userRepo.findById(userId);
    if (!user) {
      throw new HttpError(404, 'User not found.');
    }
    const profile = await profileRepo.getByUserId(userId);
    return { user, profile };
  },
};
