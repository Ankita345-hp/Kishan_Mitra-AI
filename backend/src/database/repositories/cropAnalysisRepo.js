import { v4 as uuidv4 } from 'uuid';
import { getAdapter, parseJson } from '../db.js';

function normalizeAnalysis(row) {
  if (!row) return null;
  return {
    ...row,
    visible_symptoms: parseJson(row.visible_symptoms, []),
    possible_issues: parseJson(row.possible_issues, []),
    safe_next_steps: parseJson(row.safe_next_steps, []),
  };
}

export const cropAnalysisRepo = {
  async create(payload) {
    const id = uuidv4();
    const now = new Date().toISOString();
    const {
      userId,
      queryId = null,
      cropName,
      symptomDescription = null,
      imagePath,
      imageOriginalName = null,
      visibleSymptoms = [],
      possibleIssues = [],
      confidenceLevel = 'Uncertain',
      uncertaintyExplanation = '',
      safeNextSteps = [],
      whenToContactExpert = '',
      aiProviderStatus = 'ok',
      rawDisclaimer,
    } = payload;

    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();

    if (mode === 'postgres') {
      const res = await pgPool.query(
        `INSERT INTO public.crop_analyses
         (id, user_id, query_id, crop_name, symptom_description, image_path, image_original_name, visible_symptoms, possible_issues, confidence_level, uncertainty_explanation, safe_next_steps, when_to_contact_expert, ai_provider_status, raw_disclaimer, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10,$11,$12::jsonb,$13,$14,$15,$16)
         RETURNING *`,
        [
          id,
          userId,
          queryId,
          cropName,
          symptomDescription,
          imagePath,
          imageOriginalName,
          JSON.stringify(visibleSymptoms),
          JSON.stringify(possibleIssues),
          confidenceLevel,
          uncertaintyExplanation,
          JSON.stringify(safeNextSteps),
          whenToContactExpert,
          aiProviderStatus,
          rawDisclaimer,
          now,
        ]
      );
      return normalizeAnalysis(res.rows[0]);
    }

    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('crop_analyses')
        .insert({
          id,
          user_id: userId,
          query_id: queryId,
          crop_name: cropName,
          symptom_description: symptomDescription,
          image_path: imagePath,
          image_original_name: imageOriginalName,
          visible_symptoms: visibleSymptoms,
          possible_issues: possibleIssues,
          confidence_level: confidenceLevel,
          uncertainty_explanation: uncertaintyExplanation,
          safe_next_steps: safeNextSteps,
          when_to_contact_expert: whenToContactExpert,
          ai_provider_status: aiProviderStatus,
          raw_disclaimer: rawDisclaimer,
          created_at: now,
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return normalizeAnalysis(data);
    }

    sqliteDb
      .prepare(
        `INSERT INTO crop_analyses
         (id, user_id, query_id, crop_name, symptom_description, image_path, image_original_name, visible_symptoms, possible_issues, confidence_level, uncertainty_explanation, safe_next_steps, when_to_contact_expert, ai_provider_status, raw_disclaimer, created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
      )
      .run(
        id,
        userId,
        queryId,
        cropName,
        symptomDescription,
        imagePath,
        imageOriginalName,
        JSON.stringify(visibleSymptoms),
        JSON.stringify(possibleIssues),
        confidenceLevel,
        uncertaintyExplanation,
        JSON.stringify(safeNextSteps),
        whenToContactExpert,
        aiProviderStatus,
        rawDisclaimer,
        now
      );
    return normalizeAnalysis(sqliteDb.prepare('SELECT * FROM crop_analyses WHERE id = ?').get(id));
  },

  async listByUser(userId, limit = 25) {
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();
    if (mode === 'postgres') {
      const res = await pgPool.query(
        'SELECT * FROM public.crop_analyses WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
        [userId, limit]
      );
      return res.rows.map(normalizeAnalysis);
    }
    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('crop_analyses')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw new Error(error.message);
      return (data || []).map(normalizeAnalysis);
    }
    return sqliteDb
      .prepare('SELECT * FROM crop_analyses WHERE user_id = ? ORDER BY created_at DESC LIMIT ?')
      .all(userId, limit)
      .map(normalizeAnalysis);
  },
};
