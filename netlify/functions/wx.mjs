// Same-origin proxy so the page can read aviationweather.gov, tfr.faa.gov and Open-Meteo (model winds aloft).
const ALLOW = ['https://aviationweather.gov/api/data/', 'https://tfr.faa.gov/tfrapi/', 'https://api.open-meteo.com/v1/'];
export default async (req) => {
  const url = new URL(req.url).searchParams.get('u') || '';
  if (!ALLOW.some((p) => url.startsWith(p))) return new Response('Blocked', { status: 400 });
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'OSU-AutoDispatch (student flight planning)' } });
    return new Response(await r.text(), {
      status: r.status,
      headers: { 'content-type': r.headers.get('content-type') || 'text/plain', 'cache-control': 'public, max-age=300' }
    });
  } catch (e) {
    return new Response('Upstream error: ' + e.message, { status: 502 });
  }
};
export const config = { path: '/api/wx' };
