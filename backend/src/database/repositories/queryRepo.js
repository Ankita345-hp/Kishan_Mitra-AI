import { v4 as uuidv4 } from 'uuid';
import { getAdapter, parseJson } from '../db.js';

function normalizeQuery(row) {
  if (!row) return null;
  return {
    ...row,
    missing_fields: parseJson(row.missing_fields, []),
  };
}

export const queryRepo = {
  async create(payload) {
    const id = uuidv4();
    const now = new Date().toISOString();
    const {
      userId,
      question,
      cropName = null,
      location = null,
      language = 'en',
      imagePath = null,
      imageOriginalName = null,
      status = 'pending',
      missingFields = [],
      followUpQuestion = null,
    } = payload;

    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();

    if (mode === 'postgres') {
      const res = await pgPool.query(
        `INSERT INTO public.crop_queries
         (id, user_id, question, crop_name, location, language, image_path, image_original_name, status, missing_fields, follow_up_question, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12)
         RETURNING *`,
        [
          id,
          userId,
          question,
          cropName,
          location,
          language,
          imagePath,
          imageOriginalName,
          status,
          JSON.stringify(missingFields),
          followUpQuestion,
          now,
        ]
      );
      return normalizeQuery(res.rows[0]);
    }

    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('crop_queries')
        .insert({
          id,
          user_id: userId,
          question,
          crop_name: cropName,
          location,
          language,
          image_path: imagePath,
          image_original_name: imageOriginalName,
          status,
          missing_fields: missingFields,
          follow_up_question: followUpQuestion,
          created_at: now,
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return normalizeQuery(data);
    }

    sqliteDb
      .prepare(
        `INSERT INTO crop_queries
         (id, user_id, question, crop_name, location, language, image_path, image_original_name, status, missing_fields, follow_up_question, created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
      )
      .run(
        id,
        userId,
        question,
        cropName,
        location,
        language,
        imagePath,
        imageOriginalName,
        status,
        JSON.stringify(missingFields),
        followUpQuestion,
        now
      );

    return normalizeQuery(sqliteDb.prepare('SELECT * FROM crop_queries WHERE id = ?').get(id));
  },

  async updateStatus(id, updates) {
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();
    const {
      status,
      cropName,
      location,
      missingFields,
      followUpQuestion,
    } = updates;

    if (mode === 'postgres') {
      const res = await pgPool.query(
        `UPDATE public.crop_queries
         SET status = COALESCE($2, status),
             crop_name = COALESCE($3, crop_name),
             location = COALESCE($4, location),
             missing_fields = COALESCE($5::jsonb, missing_fields),
             follow_up_question = $6
         WHERE id = $1
         RETURNING *`,
        [
          id,
          status ?? null,
          cropName ?? null,
          location ?? null,
          missingFields ? JSON.stringify(missingFields) : null,
          followUpQuestion ?? null,
        ]
      );
      return normalizeQuery(res.rows[0]);
    }

    if (mode === 'supabase-rest') {
      const patch = {};
      if (status !== undefined) patch.status = status;
      if (cropName !== undefined) patch.crop_name = cropName;
      if (location !== undefined) patch.location = location;
      if (missingFields !== undefined) patch.missing_fields = missingFields;
      if (followUpQuestion !== undefined) patch.follow_up_question = followUpQuestion;

      const { data, error } = await supabaseClient
        .from('crop_queries')
        .update(patch)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return normalizeQuery(data);
    }

    const existing = normalizeQuery(sqliteDb.prepare('SELECT * FROM crop_queries WHERE id = ?').get(id));
    if (!existing) return null;
    sqliteDb
      .prepare(
        `UPDATE crop_queries
         SET status = ?, crop_name = ?, location = ?, missing_fields = ?, follow_up_question = ?
         WHERE id = ?`
      )
      .run(
        status ?? existing.status,
        cropName ?? existing.crop_name,
        location ?? existing.location,
        JSON.stringify(missingFields ?? existing.missing_fields),
        followUpQuestion !== undefined ? followUpQuestion : existing.follow_up_question,
        id
      );
    return normalizeQuery(sqliteDb.prepare('SELECT * FROM crop_queries WHERE id = ?').get(id));
  },

  async listByUser(userId, limit = 25) {
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();
    if (mode === 'postgres') {
      const res = await pgPool.query(
        'SELECT * FROM public.crop_queries WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
        [userId, limit]
      );
      return res.rows.map(normalizeQuery);
    }
    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('crop_queries')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw new Error(error.message);
      return (data || []).map(normalizeQuery);
    }
    return sqliteDb
      .prepare('SELECT * FROM crop_queries WHERE user_id = ? ORDER BY created_at DESC LIMIT ?')
      .all(userId, limit)
      .map(normalizeQuery);
  },
};
