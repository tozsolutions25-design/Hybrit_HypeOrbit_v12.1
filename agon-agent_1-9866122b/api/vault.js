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
      let q = supabase.from('vault_notes').select('*').order('updated_at', { ascending: false });
      const { folder, search } = req.query || {};
      if (folder) q = q.eq('folder', folder);
      if (search) q = q.ilike('title', `%${search}%`);
      const { data, error } = await q.limit(500);
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body || {};
      const folder = b.folder || '00-Inbox';
      const title = b.title || 'Başlıksız Not';
      const row = { path: b.path || `${folder}/${title.replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ -]/g, '').trim().replace(/\s+/g, '-')}.md`, title, folder, content: b.content || '', tags: b.tags || [], linked_agent_code: b.linked_agent_code || '', linked_task_code: b.linked_task_code || '', sync_status: b.sync_status || 'DB_MIRROR' };
      const { data, error } = await supabase.from('vault_notes').insert(row).select().single();
      if (error) throw error;
      await logActivity(b.actor_code || 'A1', b.actor_label || 'HERMES', 'VAULT_NOTE_CREATED', 'vault', data.path, 'INFO', `Vault notu oluşturuldu: ${data.path}`);
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body || {};
      const allowed = {};
      ['title','folder','content','tags','linked_agent_code','linked_task_code','sync_status','path'].forEach(k => { if (b[k] !== undefined) allowed[k] = b[k]; });
      allowed.updated_at = new Date().toISOString();
      const { data, error } = await supabase.from('vault_notes').update(allowed).eq('id', b.id).select().single();
      if (error) throw error;
      await logActivity(b.actor_code || 'A2', 'OZKAN', 'VAULT_NOTE_UPDATED', 'vault', data.path, 'INFO', `Vault notu güncellendi: ${data.path}`);
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body || {};
      const { error } = await supabase.from('vault_notes').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { console.error('vault API:', err); res.status(500).json({ error: err.message }); }
}
