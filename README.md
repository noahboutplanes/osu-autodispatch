# OSU AutoDispatch

Fills the OSU C172 data card, OSU nav log, weather brief and Jeppesen VFR nav log from a route, tail and departure time.

- `public/` — the site (single page + blank forms)
- `netlify/functions/wx.mjs` — weather proxy for aviationweather.gov and tfr.faa.gov

Deploys automatically on Netlify from the `main` branch. Not a legal weather briefing.
