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
      const { data, error } = await supabase.from('agents').select('*').order('unit_number', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body || {};
      const row = {
        code: b.code, display_name: b.display_name, role_label: b.role_label, unit_label: b.unit_label,
        unit_number: b.unit_number ?? 99, command_level: b.command_level || 'UNIT', status: b.status || 'ACTIVE',
        capabilities: b.capabilities || [], responsibility: b.responsibility || '',
        can_approve: !!b.can_approve, can_coordinate: !!b.can_coordinate, can_stop_all: !!b.can_stop_all,
        current_load: b.current_load ?? 0, note: b.note || ''
      };
      const { data, error } = await supabase.from('agents').insert(row).select().single();
      if (error) throw error;
      await logActivity(b.actor_code || 'A1', 'HERMES', 'AGENT_CREATED', 'agent', row.code, 'AUDIT', `${row.code} ajanı oluşturuldu.`);
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body || {};
      if (!b.id) return res.status(400).json({ error: 'id gerekli' });
      // OZKAN (A2) durumu UI/API üzerinden durdurulamaz: nihai yetkili kilitlidir.
      const { data: cur } = await supabase.from('agents').select('code,status').eq('id', b.id).single();
      if (cur && cur.code === 'A2' && b.status && b.status !== cur.status) {
        return res.status(403).json({ error: 'OZKAN (A2) nihai yetkili durumu kilitlidir; durdurulamaz veya pasife alınamaz.' });
      }
      const allowed = {};
      ['status','current_load','display_name','role_label','unit_label','responsibility','note','capabilities','unit_number','command_level'].forEach(k => { if (b[k] !== undefined) allowed[k] = b[k]; });
      const { data, error } = await supabase.from('agents').update(allowed).eq('id', b.id).select().single();
      if (error) throw error;
      await logActivity(b.actor_code || 'A1', b.actor_label || 'HERMES', 'AGENT_UPDATED', 'agent', data.code, 'INFO', `${data.code} güncellendi. Durum: ${data.status}`);
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body || {};
      const { data: cur } = await supabase.from('agents').select('code').eq('id', id).single();
      if (cur && ['A2','A1'].includes(cur.code)) return res.status(403).json({ error: 'A1 ve A2 çekirdek ajanları silinemez.' });
      const { error } = await supabase.from('agents').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { console.error('agents API:', err); res.status(500).json({ error: err.message }); }
}
