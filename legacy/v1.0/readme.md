# AutoDispatch 0.2 — Netlify standalone

Independent student VFR planning aid. **Not a legal briefing or dispatch tool** — get a standard briefing from ForeFlight or 1-800-WXBRIEF (Leidos) before every flight (14 CFR 91.103).

## Files
| File | Purpose |
|---|---|
| `index.html` | The full app (Local / Cross-country, nav log with Jeppesen + OSU forms, W&B, data card) |
| `netlify.toml` | Proxy rewrites for weather and NOTAMs, plus headers |

## Deploy
**Drag and drop:** app.netlify.com → Add new site → Deploy manually → drop this whole folder (not just `index.html`, or the proxies won't exist).

**CLI:**
```
npm i -g netlify-cli
netlify deploy --dir . --prod
```

**Local test with live data:** `netlify dev` in this folder, then open the printed localhost URL. Opening `index.html` directly from disk works for planning, but live fetches will say they need the hosted site.

## Data paths
| App calls | Netlify proxies to |
|---|---|
| `GET /api/awc/metar?ids=…&format=json` | aviationweather.gov/api/data/metar |
| `GET /api/awc/taf?…` (incl. bbox nearest-TAF) | aviationweather.gov/api/data/taf |
| `GET /api/awc/windtemp?region=all&level=low&fcst=06` | FB winds aloft text |
| `GET /api/awc/navaid` / `stationinfo` | FB site positions |
| `POST /api/notams` (form) | notams.aim.faa.gov/notamSearch/search |

## Using it
- **Weather tab → Fetch weather & NOTAMs:** METARs, TAFs (nearest TAF if none on field), FB winds for the nearest site, and NOTAMs for every airport listed. NOTAMs are sorted runway → aerodrome → nav/airspace → taxiway → other → obstacle.
- **Add key NOTAMs to data card** (or the button under the data card's NOTAM box): appends up to 4 non-obstacle NOTAMs per airport in `KOSU: …` form. Existing lines are kept. Trim before you fly.
- **Check TFRs** opens tfr.faa.gov — TFRs are not auto-pulled.

## Known risks
- **FAA NOTAM Search is a legacy, unofficial endpoint.** The FAA moved to the NOTAM Management Service (NMS) in 2026, and the official NMS-API needs approved credentials. If NOTAM Search is retired or changes format, NOTAM fetch will fail gracefully and weather still works. The fix then is a small Netlify Function holding NMS-API keys in environment variables (secrets can't live in `netlify.toml`).
- AWC asks heavy users to throttle; this app only fetches on button press.
- Plans and cached weather live in the browser's localStorage, per device.
