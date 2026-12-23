// Free weather relay for OSU AutoDispatch (Cloudflare Workers).
// aviationweather.gov and tfr.faa.gov don't send CORS headers, so a GitHub Pages site can't read them directly.
// Only the feeds listed here are relayed, and only to the sites in ORIGINS. No keys or accounts are used.
const ORIGINS = ['https://noahboutplanes.github.io', 'http://localhost:8000'];
const FEEDS = {
  'aviationweather.gov': ['/api/data/metar', '/api/data/airsigmet', '/api/data/gairmet', '/api/data/pirep'],
  'tfr.faa.gov': ['/tfrapi/exportTfrList']
};

export default {
  async fetch(req) {
    const origin = req.headers.get('Origin') || '';
    const headers = { 'Vary': 'Origin', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
    if (!ORIGINS.includes(origin)) return new Response('Origin not allowed', { status: 403, headers });
    headers['Access-Control-Allow-Origin'] = origin;
    if (req.method !== 'GET') return new Response('GET only', { status: 405, headers });

    let u;
    try { u = new URL(new URL(req.url).searchParams.get('u')); } catch { return new Response('Bad address', { status: 400, headers }); }
    if (u.protocol !== 'https:' || u.port || !(FEEDS[u.hostname] || []).includes(u.pathname)) {
      return new Response('Feed not allowed', { status: 400, headers });
    }
    try {
      // 60 s shared cache keeps weather current without hammering the FAA/NWS servers.
      const r = await fetch(u.href, {
        headers: { 'User-Agent': 'OSU-AutoDispatch (student flight planning)' },
        cf: { cacheTtlByStatus: { '200-299': 60, '300-599': 0 } }
      });
      // AWC answers 204 when nothing is active; pass that on as an empty 200.
      const body = r.status === 204 ? '' : await r.text();
      headers['Content-Type'] = 'text/plain; charset=utf-8';
      return new Response(body, { status: r.status === 204 ? 200 : r.status, headers });
    } catch (e) {
      return new Response('Upstream error', { status: 502, headers });
    }
  }
};
