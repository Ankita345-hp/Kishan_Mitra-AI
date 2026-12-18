import { profileRepo } from '../database/repositories/profileRepo.js';
import { queryRepo } from '../database/repositories/queryRepo.js';
import { actionPlanRepo } from '../database/repositories/actionPlanRepo.js';

export async function retrieveFarmerDatabaseContext(userId) {
  if (!userId) {
    return { ok: false, error: 'Unauthorized database retrieval: missing userId.' };
  }

  const [profile, recentQueries, recentPlans] = await Promise.all([
    profileRepo.getByUserId(userId),
    queryRepo.listByUser(userId, 5),
    actionPlanRepo.listByUser(userId, { limit: 3 }),
  ]);

  return {
    ok: true,
    profile,
    recentQueriesCount: recentQueries.length,
    recentQueries: recentQueries.map((q) => ({
      id: q.id,
      cropName: q.crop_name,
      location: q.location,
      question: q.question,
      status: q.status,
      createdAt: q.created_at,
    })),
    recentPlansCount: recentPlans.length,
    recentPlans: recentPlans.map((p) => ({
      id: p.id,
      cropName: p.crop_name,
      problemIdentified: p.problem_identified,
      createdAt: p.created_at,
    })),
  };
}
