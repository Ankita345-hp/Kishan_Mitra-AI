import { v4 as uuidv4 } from 'uuid';
import { getAdapter, parseJson } from '../db.js';

function normalizeProfile(row) {
  if (!row) return null;
  return {
    ...row,
    primary_crops: parseJson(row.primary_crops, ['Rice', 'Tomato']),
    farm_size_acres: row.farm_size_acres !== null && row.farm_size_acres !== undefined ? Number(row.farm_size_acres) : null,
  };
}

export const profileRepo = {
  async getByUserId(userId) {
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();
    if (mode === 'postgres') {
      const res = await pgPool.query('SELECT * FROM public.farmer_profiles WHERE user_id = $1 LIMIT 1', [
        userId,
      ]);
      return normalizeProfile(res.rows[0]);
    }
    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('farmer_profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return normalizeProfile(data);
    }
    const stmt = sqliteDb.prepare('SELECT * FROM farmer_profiles WHERE user_id = ? LIMIT 1');
    return normalizeProfile(stmt.get(userId));
  },

  async upsert(userId, payload) {
    const existing = await this.getByUserId(userId);
    const now = new Date().toISOString();
    const state = payload.state ?? existing?.state ?? 'Odisha';
    const district = payload.district ?? existing?.district ?? 'Cuttack';
    const villageOrBlock = payload.village_or_block ?? payload.villageOrBlock ?? existing?.village_or_block ?? null;
    const phone = payload.phone ?? existing?.phone ?? null;
    const primaryCrops = payload.primary_crops ?? payload.primaryCrops ?? existing?.primary_crops ?? ['Rice', 'Tomato'];
    const farmSizeAcres =
      payload.farm_size_acres ?? payload.farmSizeAcres ?? existing?.farm_size_acres ?? null;
    const farmerCategory =
      payload.farmer_category ?? payload.farmerCategory ?? existing?.farmer_category ?? 'small_marginal';
    const preferredLanguage =
      payload.preferred_language ?? payload.preferredLanguage ?? existing?.preferred_language ?? 'en';

    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();

    if (!existing) {
      const id = uuidv4();
      if (mode === 'postgres') {
        const res = await pgPool.query(
          `INSERT INTO public.farmer_profiles
           (id, user_id, phone, state, district, village_or_block, primary_crops, farm_size_acres, farmer_category, preferred_language, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12)
           RETURNING *`,
          [
            id,
            userId,
            phone,
            state,
            district,
            villageOrBlock,
            JSON.stringify(primaryCrops),
            farmSizeAcres,
            farmerCategory,
            preferredLanguage,
            now,
            now,
          ]
        );
        return normalizeProfile(res.rows[0]);
      }
      if (mode === 'supabase-rest') {
        const { data, error } = await supabaseClient
          .from('farmer_profiles')
          .insert({
            id,
            user_id: userId,
            phone,
            state,
            district,
            village_or_block: villageOrBlock,
            primary_crops: primaryCrops,
            farm_size_acres: farmSizeAcres,
            farmer_category: farmerCategory,
            preferred_language: preferredLanguage,
            created_at: now,
            updated_at: now,
          })
          .select('*')
          .single();
        if (error) throw new Error(error.message);
        return normalizeProfile(data);
      }
      sqliteDb
        .prepare(
          `INSERT INTO farmer_profiles
           (id, user_id, phone, state, district, village_or_block, primary_crops, farm_size_acres, farmer_category, preferred_language, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          id,
          userId,
          phone,
          state,
          district,
          villageOrBlock,
          JSON.stringify(primaryCrops),
          farmSizeAcres,
          farmerCategory,
          preferredLanguage,
          now,
          now
        );
      return this.getByUserId(userId);
    }

    if (mode === 'postgres') {
      const res = await pgPool.query(
        `UPDATE public.farmer_profiles
         SET phone = $2, state = $3, district = $4, village_or_block = $5, primary_crops = $6::jsonb,
             farm_size_acres = $7, farmer_category = $8, preferred_language = $9, updated_at = $10
         WHERE user_id = $1
         RETURNING *`,
        [
          userId,
          phone,
          state,
          district,
          villageOrBlock,
          JSON.stringify(primaryCrops),
          farmSizeAcres,
          farmerCategory,
          preferredLanguage,
          now,
        ]
      );
      return normalizeProfile(res.rows[0]);
    }
    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('farmer_profiles')
        .update({
          phone,
          state,
          district,
          village_or_block: villageOrBlock,
          primary_crops: primaryCrops,
          farm_size_acres: farmSizeAcres,
          farmer_category: farmerCategory,
          preferred_language: preferredLanguage,
          updated_at: now,
        })
        .eq('user_id', userId)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return normalizeProfile(data);
    }
    sqliteDb
      .prepare(
        `UPDATE farmer_profiles
         SET phone = ?, state = ?, district = ?, village_or_block = ?, primary_crops = ?,
             farm_size_acres = ?, farmer_category = ?, preferred_language = ?, updated_at = ?
         WHERE user_id = ?`
      )
      .run(
        phone,
        state,
        district,
        villageOrBlock,
        JSON.stringify(primaryCrops),
        farmSizeAcres,
        farmerCategory,
        preferredLanguage,
        now,
        userId
      );
    return this.getByUserId(userId);
  },
};
