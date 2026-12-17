# Agent notes — szigfeszt.sk

## Public publish root

- **`src/`** is the Cloudflare Pages output directory. Only public frontend assets may live there.
- See `.cursor/rules/src-public-only.mdc`. Do not place secrets, internal docs, or non-public material under `src/`.
- **Never** put staging host strings (`jegyek-staging`, `website-staging`) into committed `src/` JS. Those live only under `config/staging/` and are copied in at staging Pages build time.

## Environments (build-time)

| Env | Branch | Website | Ticket shop | Config source |
| --- | --- | --- | --- | --- |
| Production | `main` | `https://szigfeszt.sk` | `https://jegyek.szigfeszt.sk` | `config/production/` + `headers/production/` |
| Staging | `staging` | `https://website-staging.szigfeszt.sk` | `https://jegyek-staging.szigfeszt.sk` | `config/staging/` + `headers/staging/` |

`scripts/pages-build.sh` copies the matching `_headers` and `site-config.js` into `src/`. Runtime JS reads `window.SZIG_SITE` only — no hostname detection.

## Cloudflare Pages settings (operator)

- **Build command:** `bash scripts/pages-build.sh`
- **Build output directory:** `src`
- **Production branch:** `main`
- Custom domains: prod `szigfeszt.sk`, staging `website-staging.szigfeszt.sk`

## Cookie consent

- Vanilla banner: `src/assets/js/consent.js` + `src/assets/css/consent.css` (adapted from Project `docs/TagginCookieConsent.tsx`).
- Do **not** inject GA/gtag in `index.html` except Consent Mode defaults; load GA4 only from `consent.js` after analytics grant.
- Storage key: `taggin_cookie_consent_v1:szigfeszt-website`
- Ticket / site URLs come from build-time `site-config.js`.
- Legal texts are **modals** on `index.html` (`data-legal-open` / `legal-modals.js`) — not separate routes.
- **Analytics:** `gaId` only in `config/production/site-config.js`. Staging config omits it; `consent.js` never loads gtag/GA/GTM without `gaId`.
