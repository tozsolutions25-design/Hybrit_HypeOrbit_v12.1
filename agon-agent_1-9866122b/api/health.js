import supabase from './db-client.js';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    const started = Date.now();
    const ping = await supabase.from('agents').select('id').limit(1);
    const latency = Date.now() - started;
    const dbOk = !ping.error;
    const { data, error } = await supabase.from('health_checks').select('*').order('id', { ascending: true });
    if (error) throw error;
    const checks = (data || []).map(c => {
      if (c.component_code === 'POSTGRESQL') {
        return { ...c, status: dbOk ? 'OK' : 'DOWN', latency_ms: latency, is_live: true, detail: dbOk ? `Canlı sorgu başarılı (${latency} ms). Bu önizlemede Supabase PostgreSQL kullanılıyor; yerel Windows kurulumunda aynı şema kendi PostgreSQL'inizde çalışır.` : 'Veritabanına ulaşılamadı.' };
      }
      return { ...c, is_live: false };
    });
    if (req.method === 'GET' || req.method === 'POST') {
      return res.status(200).json({ checks, live: { db_ok: dbOk, latency_ms: latency, checked_at: new Date().toISOString(), environment: 'Bulut önizleme (Vercel + Supabase) — Windows 11 yerel kurulum değildir' } });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { console.error('health API:', err); res.status(500).json({ error: err.message }); }
}
