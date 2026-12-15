import supabase from './db-client.js';
async function logActivity(actor_code, actor_label, action, entity_type, entity_code, level, message) {
  try { await supabase.from('activity_logs').insert({ actor_code, actor_label, action, entity_type, entity_code, level, message }); } catch (e) {}
}
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('app_settings').select('*').order('category', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body || {};
      if (!b.id) return res.status(400).json({ error: 'id gerekli' });
      let value = String(b.value ?? '');
      // Kilitli güvenlik ayarları değiştirilemez.
      const { data: cur } = await supabase.from('app_settings').select('*').eq('id', b.id).single();
      if (cur && cur.is_sensitive && cur.setting_key === 'a2_only_approval') {
        return res.status(403).json({ error: 'Güvenlik politikası kilitli: Yalnızca OZKAN (A2) onayı ilkesi kapatılamaz.' });
      }
      if (cur && cur.setting_key === 'max_retries') {
        const n = Math.max(0, Math.min(3, parseInt(value, 10) || 0));
        value = String(n);
      }
      const { data, error } = await supabase.from('app_settings').update({ value, updated_at: new Date().toISOString() }).eq('id', b.id).select().single();
      if (error) throw error;
      await logActivity('A2', 'OZKAN', 'SETTING_UPDATED', 'setting', data.setting_key, 'AUDIT', `Ayar güncellendi: ${data.setting_key} = ${data.value}`);
      return res.status(200).json(data);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { console.error('settings API:', err); res.status(500).json({ error: err.message }); }
}
