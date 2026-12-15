import supabase from './db-client.js';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method === 'GET') {
      let q = supabase.from('activity_logs').select('*').order('id', { ascending: false });
      const { level, actor, search } = req.query || {};
      if (level) q = q.eq('level', level);
      if (actor) q = q.eq('actor_code', actor);
      if (search) q = q.ilike('message', `%${search}%`);
      const { data, error } = await q.limit(500);
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body || {};
      const row = { actor_code: b.actor_code || 'A2', actor_label: b.actor_label || 'OZKAN', action: b.action || 'MANUAL_NOTE', entity_type: b.entity_type || 'note', entity_code: b.entity_code || '', level: b.level || 'AUDIT', message: b.message || '' };
      if (!row.message) return res.status(400).json({ error: 'Log mesajı gerekli' });
      const { data, error } = await supabase.from('activity_logs').insert(row).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'DELETE') {
      return res.status(403).json({ error: 'Denetim kayıtları silinemez (append-only ilke).' });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { console.error('logs API:', err); res.status(500).json({ error: err.message }); }
}
