# VENDORA retailer pilot site

Static, mobile-first VENDORA public website with a separate authenticated retailer cloud workspace. The early-access enquiry form uses the configured Neon function; the retailer cloud workspace uses the Supabase Edge Function. No database service-role credentials or server secrets are included in the public site.

## Routes
- `/` — product and retailer landing page
- `/retailer-console/` — local browser-only sample discovery and retailer console
- `/associate/` — local associate retrieval and exception-reporting demonstration
- `/retailer-cloud/` — authenticated multi-tenant retailer workspace backed by Supabase
- `/showcase/` — guided investor and fashion-retailer walkthrough hub
- `/kiosk/` — touch-first shopper kiosk with mood-led entry points, browser-local sample discovery by default, optional branch-configured cloud discovery, visitor reset controls and an inactivity warning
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
- `assets/signature-motion.css` and `assets/signature-motion.js` provide VENDORA's shared editorial visual system across the homepage, showcase, shopper kiosk, retailer console and cloud workspace: original campaign photography, scroll reveals, reading progress, subtle pointer response and reduced-motion support.
- `docs/VENDORA-DESIGN-SYSTEM.md` records the palette, typography, motion rules, photography direction and surface-specific design principles.
- The homepage includes an interactive before/after store journey. Its VENDORA state uses the fictional sample kurta variant, stock and rack path already present in the browser demo; no operational improvement metric is claimed.
- The enquiry UI includes a honeypot and a 12-second request timeout. The server-side Neon rate limits and origin allowlist remain authoritative.
- `Content-Security-Policy` allows only local scripts, required Google Fonts assets, and the specific Neon API origin for network calls.
- The sample console uses DOM text nodes rather than rendering product values as HTML.
- Web checks: `node tests/smoke.mjs`, `node tests/static-audit.mjs`, and `node --check` for every browser script. The rollback-safe database workflow regression lives at `supabase/tests/vendora_cloud_workflow.sql` and validates workspace creation, multi-branch import, rack verification invalidation, shopper eligibility, event persistence and atomic rejection.

## Before public retailer outreach
1. Publish the `site/` directory on Render.
2. Confirm HTTPS and all five routes.
3. Run a real approved-origin OPTIONS preflight against the Neon API.
4. Submit one consented test enquiry using a team-controlled number and verify the exact row in the VENDORA database; then delete it.
5. Review the privacy notice, the legal entity/operator contact and enquiry retention schedule.
6. Complete real-device iOS/Android testing and check the full demo kiosk separately.

The India-wide statement is an ambition and product direction, not a claim of current market coverage or retailer adoption. The product thesis is discovery → exact variant → trustworthy availability → verified destination → associate retrieval → outcome learning. The associate demo records local events only; it does not certify physical stock, change inventory quantities or update a live retailer rack map.


## Final strategy and freeze point

The India market thesis, problem-to-product map, bottom-up TAM methodology and five-month freeze/reopen checklist are recorded in:
- `docs/VENDORA-INDIA-TAM-AND-PRODUCT-THESIS.md`
- `docs/VENDORA-FREEZE-AND-REOPEN.md`

As of 29 December 2026, VENDORA remains an early pilot-stage product with no participating retailer or commercial results. The website is intended to remain publicly accessible while the code and product scope are frozen; do not suspend or delete the Render service or the database project as part of the study pause.

## Physical kiosk deployment boundary
The kiosk is a browser-based prototype, not a packaged kiosk operating system or offline-ready appliance. It uses the sample catalogue by default; a branch-specific launch link from the authenticated cloud workspace can configure it for a retailer slug and branch code. That cloud mode requires public discovery to be explicitly enabled and an internet connection. Visitor resets preserve the branch configuration so the next shopper stays in the correct store context. The seasonal style journal was removed from the public kiosk and local retailer console until a properly connected campaign system is deliberately reintroduced. The browser session returns to the attract screen after inactivity, warns before clearing the session, and clears local demo activity when a visitor session resets or the page returns after being backgrounded. Before installation in a public store, deploy on managed kiosk hardware with browser/app pinning, OS-level restart and network controls, physical-device security, a tested offline content strategy, retailer-specific catalogue and map validation, and an on-site accessibility/touchscreen test. Do not expose the company website or reset controls on a public production terminal without a store-operator decision.

