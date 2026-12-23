# OSU AutoDispatch

Fills the OSU C172 data card, OSU nav log, weather brief and Jeppesen VFR nav log from a route, tail and departure time.

- `public/` — the site (single page + blank forms), hosted free on GitHub Pages
- `public/config.js` — address of the weather relay
- `relay/` — small Cloudflare Worker (free plan) that relays aviationweather.gov and tfr.faa.gov

**Why a relay:** those two servers don't send CORS headers, so a page on another site can't read them. GitHub Pages only serves static files, so it can't do it either. Winds aloft come straight from Open-Meteo and need no relay.

Winds aloft are NOAA RRFS/GFS model winds via Open-Meteo (CC BY 4.0, free for non-commercial use). The NWS FB winds/temps text product was retired with the NAM on 3 Nov 2026 (SCN 26-47).

Not a legal weather briefing. Use ForeFlight or 1-800-WX-BRIEF.

## Set up your own copy

1. On a free Cloudflare account, create a Worker, paste in `relay/worker.js`, and put your site's address in `ORIGINS`. Deploy.
2. Put the Worker's address in `public/config.js`.
3. In the repo's Settings → Pages, set Source to **GitHub Actions**. Every push to `main` then deploys.

## Legacy

- `legacy/v1.0/` — AutoDispatch 1.0 (formerly the `osuautodispatch` repo). **Inactive** — kept for reference only; only `public/` is published.
