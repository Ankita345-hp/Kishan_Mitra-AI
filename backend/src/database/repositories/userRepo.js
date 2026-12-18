import { v4 as uuidv4 } from 'uuid';
import { getAdapter } from '../db.js';

export const userRepo = {
  async findByEmail(email) {
    const normalized = email.trim().toLowerCase();
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();

    if (mode === 'postgres') {
      const res = await pgPool.query('SELECT * FROM public.users WHERE email = $1 LIMIT 1', [normalized]);
      return res.rows[0] || null;
    }
    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('users')
        .select('*')
        .eq('email', normalized)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    }
    const stmt = sqliteDb.prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
    return stmt.get(normalized) || null;
  },

  async findById(id) {
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();
    if (mode === 'postgres') {
      const res = await pgPool.query(
        'SELECT id, full_name, email, role, created_at, updated_at FROM public.users WHERE id = $1 LIMIT 1',
        [id]
      );
      return res.rows[0] || null;
    }
    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('users')
        .select('id, full_name, email, role, created_at, updated_at')
        .eq('id', id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    }
    const stmt = sqliteDb.prepare(
      'SELECT id, full_name, email, role, created_at, updated_at FROM users WHERE id = ? LIMIT 1'
    );
    return stmt.get(id) || null;
  },

  async create({ fullName, email, passwordHash, role = 'farmer' }) {
    const id = uuidv4();
    const now = new Date().toISOString();
    const normalized = email.trim().toLowerCase();
    const { mode, pgPool, supabaseClient, sqliteDb } = getAdapter();

    if (mode === 'postgres') {
      const res = await pgPool.query(
        `INSERT INTO public.users (id, full_name, email, password_hash, role, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, full_name, email, role, created_at, updated_at`,
        [id, fullName.trim(), normalized, passwordHash, role, now, now]
      );
      return res.rows[0];
    }
    if (mode === 'supabase-rest') {
      const { data, error } = await supabaseClient
        .from('users')
        .insert({
          id,
          full_name: fullName.trim(),
          email: normalized,
          password_hash: passwordHash,
          role,
          created_at: now,
          updated_at: now,
        })
        .select('id, full_name, email, role, created_at, updated_at')
        .single();
      if (error) throw new Error(error.message);
      return data;
    }
    const stmt = sqliteDb.prepare(
      `INSERT INTO users (id, full_name, email, password_hash, role, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    stmt.run(id, fullName.trim(), normalized, passwordHash, role, now, now);
    return { id, full_name: fullName.trim(), email: normalized, role, created_at: now, updated_at: now };
  },
};
