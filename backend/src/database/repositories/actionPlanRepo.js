import { v4 as uuidv4 } from 'uuid';
import { getAdapter, parseJson } from '../db.js';

function normalizePlan(row) {
  if (!row) return null;
  return {
    ...row,
    information_collected: parseJson(row.information_collected, {}),
    weather_observations: parseJson(row.weather_observations, {}),
    verified_agricultural_info: parseJson(row.verified_agricultural_info, []),
    immediate_steps: parseJson(row.immediate_steps, []),
    later_precautions: parseJson(row.later_precautions, []),
    sources_used: parseJson(row.sources_used, []),
    user_approved: Boolean(row.user_approved),
  };
}

export const actionPlanRepo = {
  async create(payload) {
    const id = uuidv4();
    const now = new Date().toISOString();
    const {
      userId,
      queryId = null,
      executionId = null,
      cropName = null,
      location = null,
      language = 'en',
      problemIdentified,
      informationCollected = {},
      possibleExplanation,
      weatherObservations = {},
      verifiedAgriculturalInfo = [],
      immediateSteps = [],
      laterPrecautions = [],
      whenToContactKvk,
      sourcesUsed = [],
      uncertaintyNote = '',
      userApproved = false,
    } = payload;

    const approvedAt = userApproved ? now : null;
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();

    if (mode === 'postgres') {
      const res = await pgPool.query(
        `INSERT INTO public.action_plans
         (id, user_id, query_id, execution_id, crop_name, location, language, problem_identified, information_collected, possible_explanation, weather_observations, verified_agricultural_info, immediate_steps, later_precautions, when_to_contact_kvk, sources_used, uncertainty_note, user_approved, approved_at, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11::jsonb,$12::jsonb,$13::jsonb,$14::jsonb,$15,$16::jsonb,$17,$18,$19,$20)
         RETURNING *`,
        [
          id,
          userId,
          queryId,
          executionId,
          cropName,
          location,
          language,
          problemIdentified,
          JSON.stringify(informationCollected),
          possibleExplanation,
          JSON.stringify(weatherObservations),
          JSON.stringify(verifiedAgriculturalInfo),
          JSON.stringify(immediateSteps),
          JSON.stringify(laterPrecautions),
          whenToContactKvk,
          JSON.stringify(sourcesUsed),
          uncertaintyNote,
          userApproved,
          approvedAt,
          now,
        ]
      );
      return normalizePlan(res.rows[0]);
    }

    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('action_plans')
        .insert({
          id,
          user_id: userId,
          query_id: queryId,
          execution_id: executionId,
          crop_name: cropName,
          location,
          language,
          problem_identified: problemIdentified,
          information_collected: informationCollected,
          possible_explanation: possibleExplanation,
          weather_observations: weatherObservations,
          verified_agricultural_info: verifiedAgriculturalInfo,
          immediate_steps: immediateSteps,
          later_precautions: laterPrecautions,
          when_to_contact_kvk: whenToContactKvk,
          sources_used: sourcesUsed,
          uncertainty_note: uncertaintyNote,
          user_approved: userApproved,
          approved_at: approvedAt,
          created_at: now,
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return normalizePlan(data);
    }

    sqliteDb
      .prepare(
        `INSERT INTO action_plans
         (id, user_id, query_id, execution_id, crop_name, location, language, problem_identified, information_collected, possible_explanation, weather_observations, verified_agricultural_info, immediate_steps, later_precautions, when_to_contact_kvk, sources_used, uncertainty_note, user_approved, approved_at, created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
      )
      .run(
        id,
        userId,
        queryId,
        executionId,
        cropName,
        location,
        language,
        problemIdentified,
        JSON.stringify(informationCollected),
        possibleExplanation,
        JSON.stringify(weatherObservations),
        JSON.stringify(verifiedAgriculturalInfo),
        JSON.stringify(immediateSteps),
        JSON.stringify(laterPrecautions),
        whenToContactKvk,
        JSON.stringify(sourcesUsed),
        uncertaintyNote,
        userApproved ? 1 : 0,
        approvedAt,
        now
      );
    return normalizePlan(sqliteDb.prepare('SELECT * FROM action_plans WHERE id = ?').get(id));
  },

  async approvePlan(id, userId) {
    const now = new Date().toISOString();
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();

    if (mode === 'postgres') {
      const res = await pgPool.query(
        `UPDATE public.action_plans SET user_approved = TRUE, approved_at = $3 WHERE id = $1 AND user_id = $2 RETURNING *`,
        [id, userId, now]
      );
      return normalizePlan(res.rows[0]);
    }
    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('action_plans')
        .update({ user_approved: true, approved_at: now })
        .eq('id', id)
        .eq('user_id', userId)
        .select('*')
        .maybeSingle();
      if (error) throw new Error(error.message);
      return normalizePlan(data);
    }
    sqliteDb
      .prepare('UPDATE action_plans SET user_approved = 1, approved_at = ? WHERE id = ? AND user_id = ?')
      .run(now, id, userId);
    return normalizePlan(
      sqliteDb.prepare('SELECT * FROM action_plans WHERE id = ? AND user_id = ?').get(id, userId)
    );
  },

  async listByUser(userId, { onlyApproved = false, limit = 25 } = {}) {
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();
    if (mode === 'postgres') {
      const sql = onlyApproved
        ? 'SELECT * FROM public.action_plans WHERE user_id = $1 AND user_approved = TRUE ORDER BY created_at DESC LIMIT $2'
        : 'SELECT * FROM public.action_plans WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2';
      const res = await pgPool.query(sql, [userId, limit]);
      return res.rows.map(normalizePlan);
    }
    if (mode === 'supabase-rest') {
      let query = supabaseClient
        .from('action_plans')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      if (onlyApproved) query = query.eq('user_approved', true);
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data || []).map(normalizePlan);
    }
    const sql = onlyApproved
      ? 'SELECT * FROM action_plans WHERE user_id = ? AND user_approved = 1 ORDER BY created_at DESC LIMIT ?'
      : 'SELECT * FROM action_plans WHERE user_id = ? ORDER BY created_at DESC LIMIT ?';
    return sqliteDb.prepare(sql).all(userId, limit).map(normalizePlan);
  },
};
