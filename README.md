# OSU AutoDispatch

Fills the OSU C172 data card, OSU nav log, weather brief and Jeppesen VFR nav log from a route, tail and departure time.

- `public/` — the site (single page + blank forms)
- `worker/wx.js` — Cloudflare Worker weather proxy for aviationweather.gov, tfr.faa.gov and Open-Meteo (GitHub Pages is static, so it can't host the proxy)
- `netlify/functions/wx.mjs` — old Netlify version of the same proxy (retire after cutover)

Winds aloft come from GFS/HRRR pressure-level winds (Open-Meteo, CC BY 4.0) on a grid over the route, interpolated to cruise altitude and the flight's mid time. The NWS FB winds/temps text product was retired with the NAM on 3 Nov 2026 (SCN 26-47); the FB parser stays as a fallback.

Deploys automatically to GitHub Pages (`.github/workflows/pages.yml`) from the `main` branch, publishing `public/`. Not a legal weather briefing.

## Legacy

- `legacy/v1.0/` — AutoDispatch 1.0 (formerly the `osuautodispatch` repo). **Inactive** — kept for reference only; Pages publishes `public/` and never serves this folder.
