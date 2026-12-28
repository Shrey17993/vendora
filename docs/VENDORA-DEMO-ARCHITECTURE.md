# VENDORA product architecture

## Purpose

VENDORA now has two connected surfaces: a local browser demo for rapid exploration and an authenticated cloud retailer workspace backed by Supabase. Cloud workspaces store retailer-owned tenant, branch, product, variant, inventory, rack and discovery-event records. The local demo remains available for offline/sample exploration. Production POS/ERP connectors and dedicated AI vision/virtual try-on models are separate integrations and are not implied by the prototype.

## Shared source of truth

`site/assets/vendora-data.js` exposes `window.VendoraData` and stores the demo records in browser local storage under:

- `vendora.demo.store.v1` — product, variant, branch, inventory and rack records.
- `vendora.demo.store.v1.events` — shopper interaction events (last 1,000).
- `vendora.demo.store.v1.shortlist` — shopper shortlist.

The shopper and retailer pages share the same origin and therefore the same browser storage. Cross-tab `storage` events refresh the open page after a catalogue or event update. This does not sync across devices, browsers or retailer accounts.

The built-in sample catalogue contains 22 apparel SKU records across two sample branches, with positive, stale, out-of-stock and unknown stock states. It covers XS–XXL and the four fit labels used by the shopper demo. Older six-record sample workspaces are expanded on read without overwriting custom catalogues.

## Canonical record

Each row represents a sellable SKU variant and includes:

- Identity: `product_id`, `sku`, `product_name`, `category`.
- Merchandising: `price`, `size`, `colour`, `fit`, `style_tags`, `occasion_tags`, optional `image_url`.
- Availability: `branch`, `stock_qty`, `updated_at`.
- Physical location: `floor`, `zone`, `aisle`, `bay`, `rack`.

A shopper result is eligible only when the selected size has positive reported stock and all five physical-location fields are present. Stale stock is shown as stale rather than silently treated as fresh. The sample ranking is deterministic and rule-based; it is not an AI model.

## Shopper journey

- Text and photo-description keywords contribute to rule-based ranking; common Hindi and Hinglish product, colour and occasion terms map to the sample catalogue vocabulary.
- Photo/camera input is previewed locally; image understanding is not connected.
- Voice uses browser speech recognition when supported.
- Occasion, category, budget, size, fit, colour palette, style and branch influence ranking.
- Results are ranked from eligible SKU variants.
- Compare, shortlist and Style Together operate on the same catalogue records.
- Smart Trial is a clearly labelled concept, not virtual try-on.
- Locate displays the selected SKU, branch, floor, zone, aisle, bay and rack; cloud results also show the retailer's rack-verification date.

## Retailer journey

- CSV import accepts up to 500 SKU rows per file and commits the batch atomically after validating required identity fields, duplicate SKUs, branch references, price, stock quantity and HTTPS image URLs. Invalid batches leave no partial catalogue or inventory writes.
- Rack locations require all five hierarchy fields before verification; changing any imported location field clears the previous verification stamp so shoppers never inherit approval for a different physical destination.
- Catalogue editing covers identity, variant, merchandising, branch inventory and physical mapping fields.
- Inventory can be filtered by branch; freshness uses a 24-hour sample threshold.
- Mapping coverage and discovery event metrics are calculated from local sample records and interactions.
- CSV exports are generated in the browser.

## Measurement definitions

- Searches: submitted preference briefs.
- Searches with a selection: unique search timestamps followed by a selected product event. This is a behavioural proxy, not a relevance ground-truth score.
- No-result searches: searches with no eligible in-stock variant for the selected size and branch.
- Search-to-locate time: elapsed time between a search and a location copy/share action linked to that search.
- Inventory readiness: field coverage and freshness, not verified stock accuracy.
- Rack mapping coverage: records with all physical-location fields populated, not proof of physical correctness.

## Cloud workspace

- Supabase project: `vendora` in Mumbai (`ap-south-1`).
- Private schema: `vendora_private`; all tenant/catalogue/inventory/event/rate-limit tables have RLS enabled.
- Direct `anon` and `authenticated` schema/table access is denied. The Edge Function uses a server-side secret key; no secret key is shipped to the browser.
- Edge Function: `vendora-api` (authenticated retailer actions plus tenant-opted-in public discovery).
- Retailer UI: `/retailer-cloud/` supports email sign-up/sign-in, tenant creation, branch creation, CSV import, workspace snapshot and public-discovery opt-in.
- Shopper UI can query a live retailer catalogue by workspace slug and branch code only after that tenant explicitly enables public discovery. Rack locations are returned to shoppers only after an owner/admin/manager marks them verified in the cloud workspace.
- Public discovery returns only product, variant, stock and rack fields needed for the selected branch. It does not expose retailer users, emails, roles or event logs.
- Anonymous public discovery and shopper event ingestion are rate-limited per client/workspace/branch using server-side hashed buckets; old rate-limit buckets are expired automatically.
- Opted-in public shopper events store event type, branch, random session UUID and limited product/variant/filter context. Raw search text, personal identifiers, voice recordings/transcripts and reference images are not sent in this event stream.
- The public prototype uses a publishable key only. Secret keys remain in Supabase Edge Function runtime secrets.

## Remaining external integrations

- Photo input currently performs local dominant-colour extraction and uses the shopper's written description for semantic details. It does not yet identify garment type, cut, pattern, fabric or objects with a trained vision model.
- Smart Trial currently keeps the selected SKU, size, colour and fit context together. Realistic on-body virtual try-on requires a dedicated garment/pose rendering model and an explicit image-consent workflow.
- POS/ERP integrations require retailer-approved API credentials, field mapping, rate limits, reconciliation rules and operational ownership. CSV ingestion is available now.
- Kiosk, fitting-room, smart-mirror and associate surfaces require their own hardware/software integrations.
- Email confirmation and production email delivery depend on the Supabase Auth email provider configuration. The public website's retailer enquiry flow remains separate.
- Before a live retailer deployment, validate CSV mapping, inventory freshness, branch permissions, rack accuracy, public discovery exposure and end-to-end user flows with retailer-owned data. Do not present sample metrics as customer outcomes.
