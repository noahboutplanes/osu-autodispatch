# OSU AutoDispatch

Fills the OSU C172 data card, OSU nav log, weather brief and Jeppesen VFR nav log from a route, tail and departure time.

- `public/` — the site (single page + blank forms), hosted free on GitHub Pages
- `public/config.js` — address of the weather relay
- `relay/` — small Cloudflare Worker (free plan) that relays aviationweather.gov, tfr.faa.gov and FAA NOTAM Search

**Why a relay:** those servers don't send CORS headers, so a page on another site can't read them. GitHub Pages only serves static files, so it can't do it either. Winds aloft come straight from Open-Meteo and need no relay.

NOTAMs come from FAA NOTAM Search (notams.aim.faa.gov), a legacy, unofficial endpoint the FAA could change or retire as it moves to the NOTAM Management Service. If it stops answering, the Weather panel says so and links to the FAA site; weather still loads. The long-term fix is the official NMS-API, which needs FAA-approved credentials kept as a Worker secret.

Winds aloft are NOAA RRFS/GFS model winds via Open-Meteo (CC BY 4.0, free for non-commercial use). The NWS FB winds/temps text product was retired with the NAM on 3 Nov 2026 (SCN 26-47).

## Disclaimer

**Not an official briefing source. PIC is responsible for verifying all data.**

AutoDispatch is an unofficial student project for educational and planning-reference use only. It is not affiliated with or endorsed by The Ohio State University, the FAA, or any aircraft manufacturer. It is not an approved weather briefing, dispatch, or flight planning source. Weather, NOTAM, and performance data may be delayed, incomplete, or wrong. Always get an official briefing (1-800-WX-BRIEF or ForeFlight) and verify all figures against the aircraft POH. The pilot in command is solely responsible for the safety of the flight. Provided "as is," without warranty of any kind; use at your own risk.

## Set up your own copy

1. On a free Cloudflare account, create a Worker, paste in `relay/worker.js`, and put your site's address in `ORIGINS`. Deploy.
2. Put the Worker's address in `public/config.js`.
3. In the repo's Settings → Pages, set Source to **GitHub Actions**. Every push to `main` then deploys.

## Legacy

- `legacy/v1.0/` — AutoDispatch 1.0 (formerly the `osuautodispatch` repo). **Inactive** — kept for reference only; only `public/` is published.

## License

The code is under the [MIT License](LICENSE). The blank forms in `public/forms/` belong to their owners (OSU and Jeppesen) and are not covered by it.
