# VENDORA First-Store Pilot Planner

## Purpose
The public `/pilot-planner/` page turns a retailer's selected starting conditions into a copyable pilot outline. It is a local planning aid, not a readiness certification or an integration checker.

## Inputs
- Store scope (one, 2–3 or 4–10 stores)
- Apparel category
- Catalogue and exact-variant structure
- Branch stock source
- Physical location-map coverage
- Associate verification workflow
- Primary pilot question

## Output
- Recommended setup workstreams
- A measurement plan linked to the selected pilot question
- A copyable outline with selected assumptions and scope guardrails

## Boundaries
- Answers are computed in the browser and are not uploaded, stored or sent to an API.
- The enquiry form is separate; the planner does not prefill or submit it.
- The planner does not calculate ROI, readiness scores, accuracy or time savings.
- A retailer-approved data source is required before live stock integration can be claimed.
- A map record is not physical verification. Rack locations require an on-floor check.
- The generated outline is a planning suggestion, not a delivery commitment or deployment estimate.

## Change checklist
- Keep all options framed as retailer-reported starting conditions.
- Preserve the distinction between product identity, exact variant, stock observation and physical location.
- Do not add numerical success thresholds unless the retailer agrees a baseline and target.
- Keep copy-to-clipboard optional; the brief remains selectable if clipboard access is unavailable.
