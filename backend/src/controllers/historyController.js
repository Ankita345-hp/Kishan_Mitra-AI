import { queryRepo } from '../database/repositories/queryRepo.js';
import { cropAnalysisRepo } from '../database/repositories/cropAnalysisRepo.js';
import { executionRepo } from '../database/repositories/executionRepo.js';
import { actionPlanRepo } from '../database/repositories/actionPlanRepo.js';
import { HttpError } from '../middleware/errorHandler.js';

export const historyController = {
  async getAll(req, res, next) {
    try {
      const userId = req.user.id;
      const [queries, analyses, executions, actionPlans] = await Promise.all([
        queryRepo.listByUser(userId, 25),
        cropAnalysisRepo.listByUser(userId, 25),
        executionRepo.listByUser(userId, 25),
        actionPlanRepo.listByUser(userId, { limit: 25 }),
      ]);

      res.json({
        queries,
        analyses,
        executions,
        actionPlans,
      });
    } catch (err) {
      next(err);
    }
  },

  async getExecution(req, res, next) {
    try {
      const execution = await executionRepo.findByRunId(req.params.runId, req.user.id);
      if (!execution) {
        throw new HttpError(404, 'Agent execution trace not found.');
      }
      res.json({ execution });
    } catch (err) {
      next(err);
    }
  },

  async approveActionPlan(req, res, next) {
    try {
      const updated = await actionPlanRepo.approvePlan(req.params.id, req.user.id);
      if (!updated) {
        throw new HttpError(404, 'Action plan not found.');
      }
      res.json({ actionPlan: updated });
    } catch (err) {
      next(err);
    }
  },
};
