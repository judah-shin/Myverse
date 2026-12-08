// Myverse 데이터를 Supabase에 읽고 쓰는 Vercel 서버 함수 (DB 키를 브라우저에 노출하지 않기 위해 둔다)

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY  = process.env.SUPABASE_SERVICE_KEY;
const USER_ID = 'pastor';
const TABLE   = 'myverse_data';

module.exports = async (req, res) => {
  if (!SUPABASE_URL || !SERVICE_KEY) {
    return res.status(500).json({ error: 'SUPABASE_URL 또는 SUPABASE_SERVICE_KEY 환경변수가 설정되지 않았습니다' });
  }

  const base = SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/' + TABLE;
  const headers = {
    apikey: SERVICE_KEY,
    Authorization: 'Bearer ' + SERVICE_KEY,
    'Content-Type': 'application/json'
  };

  try {
    if (req.method === 'GET') {
      const r = await fetch(base + '?user_id=eq.' + USER_ID + '&select=data', { headers });
      if (!r.ok) {
        const t = await r.text();
        return res.status(502).json({ error: 'DB 읽기 실패 (' + r.status + ') ' + t.slice(0, 200) });
      }
      const rows = await r.json();
      return res.status(200).json({ data: rows.length ? rows[0].data : null });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || typeof body !== 'object') {
        return res.status(400).json({ error: '본문이 비어 있거나 JSON이 아닙니다' });
      }
      const r = await fetch(base + '?on_conflict=user_id', {
        method: 'POST',
        headers: Object.assign({}, headers, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
        body: JSON.stringify({ user_id: USER_ID, data: body, updated_at: new Date().toISOString() })
      });
      if (!r.ok) {
        const t = await r.text();
        return res.status(502).json({ error: 'DB 쓰기 실패 (' + r.status + ') ' + t.slice(0, 200) });
      }
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: '허용되지 않는 메서드입니다' });
  } catch (e) {
    return res.status(500).json({ error: String((e && e.message) || e) });
  }
};
