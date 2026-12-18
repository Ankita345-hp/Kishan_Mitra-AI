import { z } from 'zod';

export const signupSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  state: z.string().trim().min(2).max(60).optional(),
  district: z.string().trim().min(2).max(60).optional(),
  preferredLanguage: z.enum(['en', 'hi', 'or']).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const profileUpdateSchema = z.object({
  phone: z.string().trim().max(20).nullable().optional(),
  state: z.string().trim().min(2).max(60).optional(),
  district: z.string().trim().min(2).max(60).optional(),
  villageOrBlock: z.string().trim().max(100).nullable().optional(),
  primaryCrops: z.array(z.string().trim().min(1).max(40)).max(15).optional(),
  farmSizeAcres: z.coerce.number().min(0).max(10000).nullable().optional(),
  farmerCategory: z.enum(['small_marginal', 'medium', 'tenant', 'all']).optional(),
  preferredLanguage: z.enum(['en', 'hi', 'or']).optional(),
});

export const assistantQuerySchema = z.object({
  question: z.string().trim().min(3, 'Please describe your farming question or problem').max(2000),
  cropName: z.string().trim().max(80).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  language: z.enum(['en', 'hi', 'or']).optional().default('en'),
  previousQueryId: z.string().uuid().optional(),
  isDemo: z.union([z.boolean(), z.string()]).optional(),
});

export const cropAnalyzeSchema = z.object({
  cropName: z.string().trim().min(2, 'Crop name is required').max(80),
  symptomDescription: z.string().trim().max(1000).optional().default(''),
  language: z.enum(['en', 'hi', 'or']).optional().default('en'),
});

export const saveSchemeSchema = z.object({
  schemeId: z.string().trim().min(1).max(80),
  schemeName: z.string().trim().min(2).max(200),
  state: z.string().trim().min(2).max(60),
  category: z.string().trim().max(80).optional(),
  officialUrl: z.string().url(),
  notes: z.string().trim().max(500).nullable().optional(),
});
