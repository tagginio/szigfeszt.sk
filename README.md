# SZIG Feszt 2027 website

Public marketing site for **szigfeszt.sk**, deployed on **Cloudflare Pages**. Ticket shop links are set at **build time** (not by reading the browser hostname).

## Layout

```
src/                         Cloudflare Pages publish root (public only)
  index.html
  assets/                    css, js, img, video
  _headers                   generated at build from headers/{env}/
config/
  production/site-config.js  prod URLs only (also default in src/)
  staging/site-config.js     staging URLs — copied only on staging builds
headers/
  production/_headers
  staging/_headers           + X-Robots-Tag: noindex
scripts/pages-build.sh       Pages build helper
.cursor/rules/               AI: do not put non-public material in src/
AGENTS.md                    env + Pages operator notes
```

Open `src/index.html` locally, or serve `src/` with any static server.

## Cloudflare Pages

| Setting | Value |
| --- | --- |
| Build command | `bash scripts/pages-build.sh` |
| Build output directory | `src` |
| Production branch | `main` |
| Production URL | `https://szigfeszt.sk` |
| Staging URL | `https://website-staging.szigfeszt.sk` |

On `main`, the build copies production `site-config.js` (ticket → `jegyek.szigfeszt.sk`, includes `gaId`). On the `staging` branch it copies staging config (**no `gaId`** — GA/GTM are not loaded). Runtime code never branches on hostname, so production JS does not contain staging host strings.

## Tracking & cookie consent

GA4 **`G-E6EBDSE7R5`** (confirmed). No separate GTM container.

Consent Mode v2 defaults are set in `<head>` (all non-essential denied). The banner in `src/assets/js/consent.js` + `src/assets/css/consent.css` loads gtag only after analytics consent. Reject is as easy as Accept (SK / GDPR). Locale follows the site HU/SK/EN switcher.

## What's inside `src/`

- One-page site (HU default; SK/EN via `assets/js/i18n.js`)
- Ticket section `#jegyek` — buy buttons use `CONFIG.TICKET_URL` from `site-config.js`
- Legal content: privacy / terms / cookies as design-matched modals on the home page (HU/SK/EN; footer + consent open them)
- Theme + language switcher, video hero, gallery

Fonts (Unbounded, Manrope) load from Google Fonts.
