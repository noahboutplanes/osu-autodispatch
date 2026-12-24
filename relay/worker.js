// Free weather relay for OSU AutoDispatch (Cloudflare Workers).
// aviationweather.gov, tfr.faa.gov and notams.aim.faa.gov don't send CORS headers, so a GitHub Pages site can't read them directly.
// Only the feeds listed here are relayed, and only to the sites in ORIGINS. No keys or accounts are used.
const ORIGINS = ['https://noahboutplanes.github.io', 'http://localhost:8000'];
const FEEDS = {
  'aviationweather.gov': ['/api/data/metar', '/api/data/airsigmet', '/api/data/gairmet', '/api/data/pirep'],
  'tfr.faa.gov': ['/tfrapi/exportTfrList']
};
// FAA NOTAM Search takes a form-encoded POST. It is a legacy, unofficial endpoint; the app falls back to a link if it fails.
const POST_FEEDS = {
  'notams.aim.faa.gov': ['/notamSearch/search']
};
const MAX_POST_BYTES = 4096;
const UA = 'OSU-AutoDispatch (student flight planning)';

export default {
  async fetch(req) {
    const origin = req.headers.get('Origin') || '';
    const headers = { 'Vary': 'Origin', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
    if (!ORIGINS.includes(origin)) return new Response('Origin not allowed', { status: 403, headers });
    headers['Access-Control-Allow-Origin'] = origin;
    if (req.method !== 'GET' && req.method !== 'POST') return new Response('GET or POST only', { status: 405, headers });

    let u;
    try { u = new URL(new URL(req.url).searchParams.get('u')); } catch { return new Response('Bad address', { status: 400, headers }); }
    if (u.protocol !== 'https:' || u.port) return new Response('Feed not allowed', { status: 400, headers });

    let init;
    if (req.method === 'GET') {
      if (!(FEEDS[u.hostname] || []).includes(u.pathname)) return new Response('Feed not allowed', { status: 400, headers });
      // 60 s shared cache keeps weather current without hammering the FAA/NWS servers.
      init = { headers: { 'User-Agent': UA }, cf: { cacheTtlByStatus: { '200-299': 60, '300-599': 0 } } };
    } else {
      if (!(POST_FEEDS[u.hostname] || []).includes(u.pathname) || u.search) return new Response('Feed not allowed', { status: 400, headers });
      if (!/^application\/x-www-form-urlencoded\b/i.test(req.headers.get('Content-Type') || '')) return new Response('Form posts only', { status: 415, headers });
      const form = await req.text();
      if (form.length > MAX_POST_BYTES) return new Response('Request too large', { status: 413, headers });
      init = {
        method: 'POST',
        body: form,
        headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'Accept': 'application/json' }
      };
    }
    try {
      const r = await fetch(u.href, init);
      // AWC answers 204 when nothing is active; pass that on as an empty 200.
      const body = r.status === 204 ? '' : await r.text();
      headers['Content-Type'] = 'text/plain; charset=utf-8';
      return new Response(body, { status: r.status === 204 ? 200 : r.status, headers });
    } catch (e) {
      return new Response('Upstream error', { status: 502, headers });
    }
  }
};
