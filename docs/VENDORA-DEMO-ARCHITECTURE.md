# VENDORA demo architecture

## Purpose

This is an integrated, browser-only product demonstration. It is not a production retailer integration or a multi-user cloud application.

## Shared source of truth

`site/assets/vendora-data.js` exposes `window.VendoraData` and stores the demo records in browser local storage under:

- `vendora.demo.store.v1` — product, variant, branch, inventory and rack records.
- `vendora.demo.store.v1.events` — shopper interaction events (last 1,000).
- `vendora.demo.store.v1.shortlist` — shopper shortlist.

The shopper and retailer pages share the same origin and therefore the same browser storage. Cross-tab `storage` events refresh the open page after a catalogue or event update. This does not sync across devices, browsers or retailer accounts.

## Canonical record

Each row represents a sellable SKU variant and includes:

- Identity: `product_id`, `sku`, `product_name`, `category`.
- Merchandising: `price`, `size`, `colour`, `fit`, `style_tags`, `occasion_tags`, optional `image_url`.
- Availability: `branch`, `stock_qty`, `updated_at`.
- Physical location: `floor`, `zone`, `aisle`, `bay`, `rack`.

A shopper result is eligible only when the selected size has positive reported stock and all five physical-location fields are present. Stale stock is shown as stale rather than silently treated as fresh. The sample ranking is deterministic and rule-based; it is not an AI model.

## Shopper journey

- Text and photo-description keywords contribute to rule-based ranking.
- Photo/camera input is previewed locally; image understanding is not connected.
- Voice uses browser speech recognition when supported.
- Occasion, category, budget, size, fit, colour palette, style and branch influence ranking.
- Results are ranked from eligible SKU variants.
- Compare, shortlist and Style Together operate on the same catalogue records.
- Smart Trial is a clearly labelled concept, not virtual try-on.
- Locate displays the selected SKU, branch, floor, zone, aisle, bay and rack.

## Retailer journey

- CSV import validates required identity fields, duplicate SKUs, numeric price/stock and timestamps.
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

## Production gaps

Before a retailer pilot, replace local storage with an approved authenticated backend and tenant/branch access controls; validate CSV mapping with a retailer; connect an approved POS/ERP or inventory export; reconcile stock against the source of truth; physically verify every rack; and separately integrate and test visual recognition, AI ranking and virtual try-on. Do not present sample metrics as customer outcomes.
