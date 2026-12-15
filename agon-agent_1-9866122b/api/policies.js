import supabase from './db-client.js';
async function logActivity(actor_code, actor_label, action, entity_type, entity_code, level, message) {
  try { await supabase.from('activity_logs').insert({ actor_code, actor_label, action, entity_type, entity_code, level, message }); } catch (e) {}
}
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('policies').select('*').order('id', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body || {};
      const row = { code: b.code || `POL-${String(Date.now()).slice(-4)}`, name: b.name, description: b.description || '', action_pattern: b.action_pattern || '*', effect: b.effect || 'REQUIRE_APPROVAL', risk_level: b.risk_level || 'HIGH', applies_to: b.applies_to || 'Tüm ajanlar', enabled: b.enabled !== false };
      if (!row.name) return res.status(400).json({ error: 'Politika adı gerekli' });
      const { data, error } = await supabase.from('policies').insert(row).select().single();
      if (error) throw error;
      await logActivity('A2', 'OZKAN', 'POLICY_CREATED', 'policy', data.code, 'AUDIT', `Politika oluşturuldu: ${data.code} — ${data.name}`);
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body || {};
      const allowed = {};
      ['name','description','action_pattern','effect','risk_level','applies_to','enabled'].forEach(k => { if (b[k] !== undefined) allowed[k] = b[k]; });
      const { data, error } = await supabase.from('policies').update(allowed).eq('id', b.id).select().single();
      if (error) throw error;
      await logActivity('A2', 'OZKAN', 'POLICY_UPDATED', 'policy', data.code, 'AUDIT', `Politika güncellendi: ${data.code} — etkin: ${data.enabled}`);
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body || {};
      const { error } = await supabase.from('policies').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { console.error('policies API:', err); res.status(500).json({ error: err.message }); }
}
