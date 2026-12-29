# VENDORA — five-month product freeze and reopening plan

**Freeze date:** 29 December 2026  
**Reopen checkpoint:** 29 May 2027  
**Purpose:** Preserve VENDORA while the founder focuses on board examinations and BITSAT preparation.

## 1. Freeze decision

Freeze product scope, code changes, design changes, integrations and commercial experimentation after the final pre-freeze release. Keep the public website and deployed service accessible. The freeze is a pause in active development — **not** a shutdown, deletion or suspension of the website, database project or hosting service.

No new feature work, redesign cycles, infrastructure experiments, migrations, marketing claims or product expansions during the study period.

## 2. Release snapshot

- Repository: https://github.com/Shrey17993/vendora
- Production website: https://vendora-retailer-site.onrender.com
- Branch: `main`
- Last confirmed live website deployment before this final pre-freeze pass: commit `def0e5e7574f74cbec63f4cc1d6aef3f6ec5046e`, Render deployment `dep-dcppl2i9lscs73en9pu0`.
- The final freeze release is the commit that adds this checklist and the India thesis/TAM page. Record the verified commit and deployment in this file after CI and Render report success.

## 3. What remains live during the freeze

- Keep the static website available at the existing Render URL.
- Do not pause or delete the Render service.
- Do not delete or pause the VENDORA Supabase project or Neon enquiry service.
- Do not rotate or modify secrets without a security reason.
- Do not make schema changes, API changes or deploys as routine maintenance.
- Monitor only for a genuine availability/security/privacy issue; avoid routine product work.

The website is a public prototype and the live presence is useful as a stable portfolio/pilot-introduction surface. Do not imply that a real retailer is using it.

## 4. Emergency-only exceptions

A narrow patch is allowed only for:
1. A confirmed security vulnerability or exposed credential.
2. A privacy/data incident or unlawful data handling.
3. A production outage, broken domain/HTTPS or failed enquiry path that materially harms the public site.
4. A hosting/billing issue that risks losing the live site or its data.
5. A legal notice requiring a factual correction.

For an emergency: identify the affected surface, make the smallest reversible change, run tests, verify the deployment, document the reason and return to freeze.

## 5. Reopen checklist — 29 May 2027

### A. Re-establish the actual state
- Inspect repository head, deployment status, CI, domain, HTTPS, forms and application logs.
- Check Render, Supabase and Neon billing/status before touching production.
- Review security posture and rotate any credentials that have reached their scheduled rotation date.
- Test the public website, retailer cloud workspace, kiosk and associate demo on real Android and iOS devices.
- Verify every public claim against working code and current integrations.

### B. Revalidate the market
- Interview 10–15 relevant retailers across independent, regional-chain and organised formats.
- Build a deduplicated store-door/account list with branch count, category, city tier and data-readiness fields.
- Verify catalogue, SKU/variant and stock-export availability with actual sample files.
- Confirm the store manager/associate workflow and willingness to maintain physical rack maps.
- Test pricing and paid-pilot willingness before claiming a revenue TAM.

### C. Run a bounded real-store pilot
- One retailer, one store, one category and one approved data source.
- Establish baseline before live use.
- Map a defined section and physically verify the location labels.
- Keep inventory confidence and location confidence separate.
- Track catalogue completeness, inventory freshness, verified-location coverage, retrieval success, median retrieval time and mismatch rate.
- Expand only when the first store produces reliable data and measurable operational value.

### D. Decide whether to scale
Proceed to additional branches only if the pilot demonstrates usable and refreshable retailer data, reliable physical mapping and associate adoption, measurable improvement against a recorded baseline, repeatable onboarding/support effort, and a credible buyer with willingness to pay.

## 6. Product boundaries that remain in force

- VENDORA complements POS/ERP; it does not replace the retailer's system of record.
- No live inventory or rack accuracy claim without retailer feeds and physical validation.
- Sample data must stay labelled as sample data.
- The associate cloud workflow, managed kiosk hardware, offline mode, automated image understanding, production virtual try-on and POS/ERP integrations remain future work until implemented and verified.
- Do not use overall Indian retail GMV as VENDORA revenue TAM. Use eligible store doors × validated annual recurring revenue per door.
- No national rollout, adoption, revenue or uplift claims without evidence.

## 7. During the study period

Capture ideas in a plain backlog note, not as code changes. Do not let product work fragment the study schedule. The next planned product review is the 29 May 2027 checkpoint; it is not an automatic deployment or automatic restart.
