import supabase from './db-client.js';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    const [tasks, agents, approvals, logs, health] = await Promise.all([
      supabase.from('tasks').select('status,result,priority,assigned_agent_code,retry_count'),
      supabase.from('agents').select('status,code'),
      supabase.from('approvals').select('status,risk_level'),
      supabase.from('activity_logs').select('*').order('id', { ascending: false }).limit(12),
      supabase.from('health_checks').select('status')
    ]);
    if (tasks.error) throw tasks.error;
    const byStatus = {}; const byResult = {};
    (tasks.data || []).forEach(t => { byStatus[t.status] = (byStatus[t.status] || 0) + 1; if (t.result) byResult[t.result] = (byResult[t.result] || 0) + 1; });
    return res.status(200).json({
      total_tasks: (tasks.data || []).length, by_status: byStatus, by_result: byResult,
      active_tasks: (tasks.data || []).filter(t => ['QUEUED','IN_PROGRESS','IN_REVIEW'].includes(t.status)).length,
      blocked_tasks: (tasks.data || []).filter(t => t.status === 'BLOCKED' || t.result === 'BLOCKED').length,
      pass_tasks: (tasks.data || []).filter(t => t.result === 'PASS').length,
      pending_approvals: (approvals.data || []).filter(a => a.status === 'PENDING').length,
      total_approvals: (approvals.data || []).length,
      critical_pending: (approvals.data || []).filter(a => a.status === 'PENDING' && ['HIGH','CRITICAL'].includes(a.risk_level)).length,
      agents_total: (agents.data || []).length,
      agents_active: (agents.data || []).filter(a => a.status === 'ACTIVE').length,
      agents_stopped: (agents.data || []).filter(a => ['STOPPED','PAUSED'].includes(a.status)).length,
      health_ok: (health.data || []).filter(h => h.status === 'OK').length,
      health_not_configured: (health.data || []).filter(h => ['NOT_CONFIGURED','UNVERIFIED'].includes(h.status)).length,
      recent_logs: logs.data || []
    });
  } catch (err) { console.error('stats API:', err); res.status(500).json({ error: err.message }); }
}
