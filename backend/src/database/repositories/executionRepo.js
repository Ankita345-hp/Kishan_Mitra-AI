import { v4 as uuidv4 } from 'uuid';
import { getAdapter, parseJson } from '../db.js';

function normalizeExecution(row) {
  if (!row) return null;
  return {
    ...row,
    execution_plan: parseJson(row.execution_plan, []),
    trace_steps: parseJson(row.trace_steps, []),
    tools_used: parseJson(row.tools_used, []),
  };
}

export const executionRepo = {
  async create({ userId, queryId = null, runId, executionPlan = [], traceSteps = [], toolsUsed = [], overallStatus = 'running' }) {
    const id = uuidv4();
    const now = new Date().toISOString();
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();

    if (mode === 'postgres') {
      const res = await pgPool.query(
        `INSERT INTO public.agent_executions
         (id, user_id, query_id, run_id, execution_plan, trace_steps, tools_used, overall_status, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7::jsonb,$8,$9,$10)
         RETURNING *`,
        [
          id,
          userId,
          queryId,
          runId,
          JSON.stringify(executionPlan),
          JSON.stringify(traceSteps),
          JSON.stringify(toolsUsed),
          overallStatus,
          now,
          now,
        ]
      );
      return normalizeExecution(res.rows[0]);
    }

    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('agent_executions')
        .insert({
          id,
          user_id: userId,
          query_id: queryId,
          run_id: runId,
          execution_plan: executionPlan,
          trace_steps: traceSteps,
          tools_used: toolsUsed,
          overall_status: overallStatus,
          created_at: now,
          updated_at: now,
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return normalizeExecution(data);
    }

    sqliteDb
      .prepare(
        `INSERT INTO agent_executions
         (id, user_id, query_id, run_id, execution_plan, trace_steps, tools_used, overall_status, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,?)`
      )
      .run(
        id,
        userId,
        queryId,
        runId,
        JSON.stringify(executionPlan),
        JSON.stringify(traceSteps),
        JSON.stringify(toolsUsed),
        overallStatus,
        now,
        now
      );
    return normalizeExecution(sqliteDb.prepare('SELECT * FROM agent_executions WHERE id = ?').get(id));
  },

  async updateByRunId(runId, { executionPlan, traceSteps, toolsUsed, overallStatus, errorSummary, durationMs }) {
    const now = new Date().toISOString();
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();

    if (mode === 'postgres') {
      const res = await pgPool.query(
        `UPDATE public.agent_executions
         SET execution_plan = COALESCE($2::jsonb, execution_plan),
             trace_steps = COALESCE($3::jsonb, trace_steps),
             tools_used = COALESCE($4::jsonb, tools_used),
             overall_status = COALESCE($5, overall_status),
             error_summary = COALESCE($6, error_summary),
             duration_ms = COALESCE($7, duration_ms),
             updated_at = $8
         WHERE run_id = $1
         RETURNING *`,
        [
          runId,
          executionPlan ? JSON.stringify(executionPlan) : null,
          traceSteps ? JSON.stringify(traceSteps) : null,
          toolsUsed ? JSON.stringify(toolsUsed) : null,
          overallStatus ?? null,
          errorSummary ?? null,
          durationMs ?? null,
          now,
        ]
      );
      return normalizeExecution(res.rows[0]);
    }

    if (mode === 'supabase-rest') {
      const patch = { updated_at: now };
      if (executionPlan !== undefined) patch.execution_plan = executionPlan;
      if (traceSteps !== undefined) patch.trace_steps = traceSteps;
      if (toolsUsed !== undefined) patch.tools_used = toolsUsed;
      if (overallStatus !== undefined) patch.overall_status = overallStatus;
      if (errorSummary !== undefined) patch.error_summary = errorSummary;
      if (durationMs !== undefined) patch.duration_ms = durationMs;

      const { data, error } = await supabaseClient
        .from('agent_executions')
        .update(patch)
        .eq('run_id', runId)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return normalizeExecution(data);
    }

    const existing = normalizeExecution(
      sqliteDb.prepare('SELECT * FROM agent_executions WHERE run_id = ?').get(runId)
    );
    if (!existing) return null;

    sqliteDb
      .prepare(
        `UPDATE agent_executions
         SET execution_plan = ?, trace_steps = ?, tools_used = ?, overall_status = ?, error_summary = ?, duration_ms = ?, updated_at = ?
         WHERE run_id = ?`
      )
      .run(
        JSON.stringify(executionPlan ?? existing.execution_plan),
        JSON.stringify(traceSteps ?? existing.trace_steps),
        JSON.stringify(toolsUsed ?? existing.tools_used),
        overallStatus ?? existing.overall_status,
        errorSummary !== undefined ? errorSummary : existing.error_summary,
        durationMs !== undefined ? durationMs : existing.duration_ms,
        now,
        runId
      );
    return normalizeExecution(sqliteDb.prepare('SELECT * FROM agent_executions WHERE run_id = ?').get(runId));
  },

  async listByUser(userId, limit = 25) {
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();
    if (mode === 'postgres') {
      const res = await pgPool.query(
        'SELECT * FROM public.agent_executions WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
        [userId, limit]
      );
      return res.rows.map(normalizeExecution);
    }
    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('agent_executions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw new Error(error.message);
      return (data || []).map(normalizeExecution);
    }
    return sqliteDb
      .prepare('SELECT * FROM agent_executions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?')
      .all(userId, limit)
      .map(normalizeExecution);
  },

  async findByRunId(runId, userId) {
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();
    if (mode === 'postgres') {
      const res = await pgPool.query(
        'SELECT * FROM public.agent_executions WHERE run_id = $1 AND user_id = $2 LIMIT 1',
        [runId, userId]
      );
      return normalizeExecution(res.rows[0]);
    }
    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('agent_executions')
        .select('*')
        .eq('run_id', runId)
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return normalizeExecution(data);
    }
    return normalizeExecution(
      sqliteDb.prepare('SELECT * FROM agent_executions WHERE run_id = ? AND user_id = ? LIMIT 1').get(runId, userId)
    );
  },
};
