import supabase from './db-client.js';

async function logActivity(actor_code, actor_label, action, entity_type, entity_code, level, message) {
  try { await supabase.from('activity_logs').insert({ actor_code, actor_label, action, entity_type, entity_code, level, message }); } catch (e) {}
}

// OZKAN (A2) kontrolü: yalnızca ozkan e-postalı nihai yetkili kullanıcı onay verebilir.
async function ozkanUser(req) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) return { error: 'Kimlik doğrulama gerekli. Giriş yapın.' };
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return { error: 'Geçersiz oturum.' };
  const email = (user.email || '').toLowerCase();
  if (!email.includes('ozkan')) return { error: 'FORBIDDEN: Yalnızca OZKAN (A2) nihai onay verebilir. HERMES (A1) ve BIRIM-01..05 onay yetkisine sahip değildir.', user };
  return { user };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('approvals').select('*').order('id', { ascending: false }).limit(500);
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body || {};
      if (!b.title) return res.status(400).json({ error: 'Onay başlığı gerekli' });
      const row = {
        code: b.code || `ONAY-${Date.now() % 100000}`, task_id: b.task_id || null, task_code: b.task_code || '',
        title: b.title, action_type: b.action_type || 'DIŞ ETKİLİ İŞLEM', description: b.description || '',
        requested_by: b.requested_by || 'A1', risk_level: b.risk_level || 'HIGH', status: 'PENDING', payload: b.payload || {}
      };
      const { data, error } = await supabase.from('approvals').insert(row).select().single();
      if (error) throw error;
      await logActivity(row.requested_by, row.requested_by, 'APPROVAL_REQUESTED', 'approval', data.code, 'WARN', `${data.code} onay talebi oluşturuldu: ${data.title}`);
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const chk = await ozkanUser(req);
      if (chk.error) return res.status(chk.error.startsWith('FORBIDDEN') ? 403 : 401).json({ error: chk.error });
      const b = req.body || {};
      if (!b.id || !['APPROVED','REJECTED'].includes(b.decision)) return res.status(400).json({ error: 'id ve decision (APPROVED/REJECTED) gerekli' });
      const { data: cur } = await supabase.from('approvals').select('*').eq('id', b.id).single();
      if (!cur) return res.status(404).json({ error: 'Onay kaydı bulunamadı' });
      if (cur.status !== 'PENDING') return res.status(400).json({ error: `Bu onay zaten sonuçlandı: ${cur.status}` });
      const { data, error } = await supabase.from('approvals').update({
        status: b.decision, decided_by: 'OZKAN (A2)', decision_note: b.decision_note || '', decided_at: new Date().toISOString()
      }).eq('id', b.id).select().single();
      if (error) throw error;
      // İlişkili görev durumunu politika gereği güncelle.
      if (cur.task_id) {
        if (b.decision === 'APPROVED') {
          await supabase.from('tasks').update({ status: 'QUEUED', result: null, requires_approval: false }).eq('id', cur.task_id);
        } else {
          await supabase.from('tasks').update({ status: 'BLOCKED', result: 'BLOCKED' }).eq('id', cur.task_id);
        }
      }
      await logActivity('A2', 'OZKAN', b.decision === 'APPROVED' ? 'APPROVAL_GRANTED' : 'APPROVAL_REJECTED', 'approval', data.code, 'AUDIT', `OZKAN (A2) ${data.code} talebini ${b.decision} olarak sonuçlandırdı.`);
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const chk = await ozkanUser(req);
      if (chk.error) return res.status(chk.error.startsWith('FORBIDDEN') ? 403 : 401).json({ error: chk.error });
      const { id } = req.body || {};
      const { error } = await supabase.from('approvals').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { console.error('approvals API:', err); res.status(500).json({ error: err.message }); }
}
