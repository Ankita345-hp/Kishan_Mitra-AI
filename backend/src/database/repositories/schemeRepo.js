import { v4 as uuidv4 } from 'uuid';
import { getAdapter } from '../db.js';

export const schemeRepo = {
  async saveScheme({ userId, schemeId, schemeName, state, category, officialUrl, notes = null }) {
    const id = uuidv4();
    const now = new Date().toISOString();
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();

    if (mode === 'postgres') {
      const res = await pgPool.query(
        `INSERT INTO public.saved_schemes (id, user_id, scheme_id, scheme_name, state, category, official_url, notes, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (user_id, scheme_id) DO UPDATE SET notes = EXCLUDED.notes
         RETURNING *`,
        [id, userId, schemeId, schemeName, state, category, officialUrl, notes, now]
      );
      return res.rows[0];
    }

    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('saved_schemes')
        .upsert(
          {
            id,
            user_id: userId,
            scheme_id: schemeId,
            scheme_name: schemeName,
            state,
            category,
            official_url: officialUrl,
            notes,
            created_at: now,
          },
          { onConflict: 'user_id,scheme_id' }
        )
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return data;
    }

    sqliteDb
      .prepare(
        `INSERT INTO saved_schemes (id, user_id, scheme_id, scheme_name, state, category, official_url, notes, created_at)
         VALUES (?,?,?,?,?,?,?,?,?)
         ON CONFLICT(user_id, scheme_id) DO UPDATE SET notes = excluded.notes`
      )
      .run(id, userId, schemeId, schemeName, state, category, officialUrl, notes, now);
    return sqliteDb
      .prepare('SELECT * FROM saved_schemes WHERE user_id = ? AND scheme_id = ?')
      .get(userId, schemeId);
  },

  async listByUser(userId) {
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();
    if (mode === 'postgres') {
      const res = await pgPool.query(
        'SELECT * FROM public.saved_schemes WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );
      return res.rows;
    }
    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('saved_schemes')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return data || [];
    }
    return sqliteDb
      .prepare('SELECT * FROM saved_schemes WHERE user_id = ? ORDER BY created_at DESC')
      .all(userId);
  },

  async remove(userId, schemeId) {
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();
    if (mode === 'postgres') {
      await pgPool.query('DELETE FROM public.saved_schemes WHERE user_id = $1 AND scheme_id = $2', [
        userId,
        schemeId,
      ]);
      return true;
    }
    if (mode === 'supabase-rest') {
      const { error } = await supabaseClient
        .from('saved_schemes')
        .delete()
        .eq('user_id', userId)
        .eq('scheme_id', schemeId);
      if (error) throw new Error(error.message);
      return true;
    }
    sqliteDb
      .prepare('DELETE FROM saved_schemes WHERE user_id = ? AND scheme_id = ?')
      .run(userId, schemeId);
    return true;
  },
};
