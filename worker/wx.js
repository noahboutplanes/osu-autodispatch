// Cloudflare Worker: CORS proxy for aviationweather.gov, tfr.faa.gov and Open-Meteo.
// Replaces netlify/functions/wx.mjs now that the site is static on GitHub Pages.
const ALLOW = ['https://aviationweather.gov/api/data/', 'https://tfr.faa.gov/tfrapi/', 'https://api.open-meteo.com/v1/'];
const ORIGINS = ['https://noahboutplanes.github.io', 'http://localhost:8080'];

export default {
  async fetch(req) {
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
      'Vary': 'Origin'
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET' } });
    const url = new URL(req.url).searchParams.get('u') || '';
    if (!ALLOW.some((p) => url.startsWith(p))) return new Response('Blocked', { status: 400, headers: cors });
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'OSU-AutoDispatch (student flight planning)' } });
      return new Response(await r.text(), {
        status: r.status,
        headers: { ...cors, 'content-type': r.headers.get('content-type') || 'text/plain', 'cache-control': 'public, max-age=300' }
      });
    } catch (e) {
      return new Response('Upstream error: ' + e.message, { status: 502, headers: cors });
    }
  }
};
