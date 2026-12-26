# VENDORA retailer pilot site

Static, mobile-first five-route website for VENDORA. The public Neon function URL is configured in the HTML meta tag; no database credentials or server secrets are included.

## Routes
- `/` — product and retailer landing page
- `/retailer-console/` — illustrative sample discovery console
- `/early-access/` — retailer pilot request
- `/investors/` — thesis, wedge, expansion path and current-stage framing
- `/privacy/` — retailer enquiry privacy notice
- `/404.html` — branded not-found page

## Deployment
The production static site is hosted on Render at `https://vendora-retailer-site.onrender.com`. Publish the contents of this directory as the static site root.

Render publishes the `site/` directory from the GitHub repository. Do not place secrets in the static files.

## Enquiry contract
The form posts to the existing Neon function `/enquiry`, requires explicit per-enquiry contact consent, and only confirms success when the response contains `{ "ok": true, "stored": true }`. On failure it clearly reports that the enquiry was not saved and provides a WhatsApp handoff.

The Neon function CORS allowlist includes `https://vendora-retailer-site.onrender.com` (deployment 7). Re-test the approved-origin preflight and a controlled form submission after publication.

## Important scope notes
The demo catalogue, availability and rack map are illustrative. The first commercial pilot remains one store and one agreed category, with retailer-approved CSV exports or API access where available. No POS replacement, live inventory, traction or conversion uplift is represented as current fact.

## Quality and launch boundaries
- A privacy notice is published at `/privacy/`; it does not invent a legal entity or retention schedule. Complete those details and obtain legal review before broad commercial launch.
- `assets/optimizations.css` improves mobile readability, focus states, menu affordances and new India-scale/investor sections.
- The enquiry UI includes a honeypot and a 12-second request timeout. The server-side Neon rate limits and origin allowlist remain authoritative.
- `Content-Security-Policy` allows only local scripts, required Google Fonts assets, and the specific Neon API origin for network calls.
- The sample console uses DOM text nodes rather than rendering product values as HTML.
- Test suite: `node tests/smoke.mjs` and `node tests/static-audit.mjs` plus JavaScript syntax checks.

## Before public retailer outreach
1. Publish the `site/` directory on Render.
2. Confirm HTTPS and all five routes.
3. Run a real approved-origin OPTIONS preflight against the Neon API.
4. Submit one consented test enquiry using a team-controlled number and verify the exact row in the VENDORA database; then delete it.
5. Review the privacy notice, the legal entity/operator contact and enquiry retention schedule.
6. Complete real-device iOS/Android testing and check the full demo kiosk separately.

The India-wide statement is an ambition and product direction, not a claim of current market coverage or retailer adoption.
