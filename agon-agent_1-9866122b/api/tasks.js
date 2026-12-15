import supabase from './db-client.js';

const RESULTS = ['PASS','FAIL','BLOCKED','REVISION_REQUIRED','PENDING_APPROVAL','NOT_APPLICABLE'];
const STATUSES = ['BACKLOG','QUEUED','IN_PROGRESS','IN_REVIEW','COMPLETED','FAILED','BLOCKED','CANCELLED'];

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
      let q = supabase.from('tasks').select('*').order('id', { ascending: false });
      const { status, result, agent, search } = req.query || {};
      if (status) q = q.eq('status', status);
      if (result) q = q.eq('result', result);
      if (agent) q = q.eq('assigned_agent_code', agent);
      if (search) q = q.ilike('title', `%${search}%`);
      const { data, error } = await q.limit(500);
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body || {};
      if (!b.title) return res.status(400).json({ error: 'Görev başlığı gerekli' });
      const requires = !!b.requires_approval;
      const row = {
        code: b.code || `TSK-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
        title: b.title, description: b.description || '',
        assigned_agent_code: b.assigned_agent_code || 'A1', assigned_agent_id: b.assigned_agent_id || null,
        created_by: b.created_by || 'HERMES (A1)',
        status: requires ? 'IN_REVIEW' : (b.status || 'QUEUED'),
        result: requires ? 'PENDING_APPROVAL' : (b.result || null),
        priority: b.priority || 'NORMAL', progress: requires ? 0 : (b.progress ?? 0),
        retry_count: 0, max_retries: 3, requires_approval: requires,
        channel: b.channel || 'Genel', due_label: b.due_label || '', output_summary: b.output_summary || ''
      };
      const { data, error } = await supabase.from('tasks').insert(row).select().single();
      if (error) throw error;
      await logActivity('A1', 'HERMES', 'TASK_CREATED', 'task', data.code, 'INFO', `${data.code} görevi oluşturuldu ve ${data.assigned_agent_code} birimine atandı.`);
      // Onay gerektiren işlem: onay kaydı açılır, görev OZKAN onayı olmadan tamamlanamaz.
      if (requires) {
        const { data: ap } = await supabase.from('approvals').insert({
          code: `ONAY-${data.id}`, task_id: data.id, task_code: data.code,
          title: `${data.code}: ${data.title}`, action_type: b.approval_action_type || 'DIŞ_ETKİLİ İŞLEM',
          description: b.approval_description || b.description || 'A2 onayı olmadan yürütülemez.',
          requested_by: b.created_by_code || 'A1', risk_level: b.risk_level || 'HIGH', status: 'PENDING',
          payload: { task_id: data.id, channel: row.channel, priority: row.priority }
        }).select().single();
        if (ap) {
          await supabase.from('tasks').update({ approval_id: ap.id }).eq('id', data.id);
          data.approval_id = ap.id;
          await logActivity('A1', 'HERMES', 'APPROVAL_REQUESTED', 'approval', ap.code, 'WARN', `${ap.code} onay isteği OZKAN (A2) merkezine gönderildi. Görev onay bekliyor.`);
        }
      }
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const b = req.body || {};
      if (!b.id) return res.status(400).json({ error: 'id gerekli' });
      const { data: cur, error: curErr } = await supabase.from('tasks').select('*').eq('id', b.id).single();
      if (curErr) throw curErr;
      // Retry: en fazla 3 deneme.
      if (b.action === 'retry') {
        if ((cur.retry_count || 0) >= 3) {
          return res.status(400).json({ error: 'Maksimum 3 deneme hakkına ulaşıldı. Görev yalnızca OZKAN (A2) tarafından yeni görev olarak yeniden açılabilir.' });
        }
        const upd = { retry_count: (cur.retry_count || 0) + 1, status: 'QUEUED', progress: 0, result: null, output_summary: '' };
        const { data, error } = await supabase.from('tasks').update(upd).eq('id', b.id).select().single();
        if (error) throw error;
        await logActivity(cur.assigned_agent_code || 'A1', cur.assigned_agent_code || 'AJAN', 'TASK_RETRIED', 'task', cur.code, 'WARN', `${cur.code} ${data.retry_count}/3 deneme ile yeniden kuyruğa alındı.`);
        return res.status(200).json(data);
      }
      if (b.result !== undefined && b.result !== null && !RESULTS.includes(b.result)) return res.status(400).json({ error: `Geçersiz sonuç: ${b.result}. İzinli değerler: ${RESULTS.join(', ')}` });
      if (b.status !== undefined && !STATUSES.includes(b.status)) return res.status(400).json({ error: `Geçersiz durum: ${b.status}` });
      // Onay bekleyen görev, A2 onayı olmadan tamamlanmış sayılamaz.
      const nextResult = b.result !== undefined ? b.result : cur.result;
      const nextStatus = b.status !== undefined ? b.status : cur.status;
      if (cur.requires_approval && nextResult === 'PENDING_APPROVAL' && nextStatus === 'COMPLETED') {
        return res.status(403).json({ error: 'Bu görev OZKAN (A2) onayı bekliyor. Onay olmadan COMPLETED/PASS olarak işaretlenemez.' });
      }
      const allowed = {};
      ['title','description','assigned_agent_code','assigned_agent_id','status','result','priority','progress','channel','due_label','output_summary','requires_approval'].forEach(k => { if (b[k] !== undefined) allowed[k] = b[k]; });
      if (allowed.progress !== undefined) allowed.progress = Math.max(0, Math.min(100, Number(allowed.progress) || 0));
      if (allowed.status === 'COMPLETED' && allowed.progress === undefined) allowed.progress = 100;
      const { data, error } = await supabase.from('tasks').update(allowed).eq('id', b.id).select().single();
      if (error) throw error;
      await logActivity(b.actor_code || cur.assigned_agent_code || 'A1', b.actor_label || cur.assigned_agent_code || 'AJAN', 'TASK_UPDATED', 'task', data.code, data.result === 'FAIL' ? 'ERROR' : (data.status === 'BLOCKED' ? 'WARN' : 'INFO'), `${data.code} güncellendi. Durum: ${data.status}${data.result ? ' · Sonuç: ' + data.result : ''}`);
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body || {};
      const { error } = await supabase.from('tasks').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { console.error('tasks API:', err); res.status(500).json({ error: err.message }); }
}
