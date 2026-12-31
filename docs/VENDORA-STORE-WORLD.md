# VENDORA Store World

## Purpose

The Store World is a browser-based, synthetic demonstration of VENDORA's product discovery and physical retrieval model. It is a guided explanation and interaction surface, not a live retailer integration.

## User journey

1. Select a sample garment by product name, category or sample product ID.
2. Select the exact size variant.
3. Select a sample branch and inspect its stock quantity plus observation age.
4. Follow the distinct location record: floor, zone, aisle, bay and rack.
5. Compare the same exact size variant across the two sample branches before selecting one.
6. Switch the 3D camera between store-wide, overhead and rack-detail views; the selected rack is highlighted and the garment illustration follows the selected product colour.
7. Explore other mapped rack zones without changing the selected SKU's destination.
8. Inspect the product-lineage trace from product through variant, branch observation, location and simulated retrieval.
9. Inspect the readiness ledger across all 32 sample product-size-branch observations and filter by decision state or branch.\n10. Select any ledger row to load that exact product, size and branch back into the guided journey.\n11. Record a simulated associate outcome (found / not found).

## Evidence boundaries

- All catalogue, quantity, timestamp and rack values embedded in `site/assets/store-world.js` are synthetic.
- The 3D boutique and SVG floor map are illustrative and not measured against a real store.
- The associate outcome remains in page memory and is not persisted or sent to a backend.
- Inventory confidence and physical-location confidence are shown separately.
- A quantity signal does not prove an item's rack position; a rack map does not prove current stock or physical presence.
- No live stock feed, computer vision, try-on engine, indoor positioning, POS or ERP integration is represented.

## Technical implementation

- Static route: `/store-world/`.
- Progressive enhancement: accessible SVG floor map and HTML controls remain usable if WebGL or the Three.js module is unavailable.
- Three.js scene is created only on this route, uses low-power rendering settings, caps device pixel ratio, and renders continuously only while visible and motion is enabled.
- Supports drag-to-orbit, zoom controls, store/overhead/rack camera presets, reset view, clickable rack geometry, keyboard-operable SVG zones, and reduced-motion preferences.
- Provides searchable product taxonomy filters, side-by-side branch observation comparison, a product-lineage trace, and a filterable readiness ledger across all 32 synthetic product-size-branch observations.
- Keyboard shortcuts: / focuses product search; 1–6 selects a journey stage.
- No external 3D models, textures, or audio are required.

## Change checklist

- Keep demo status visible in the hero and Store World workbench.
- Never label a sample quantity as live stock.
- Never call a sample map record "verified" without a physical audit.
- Preserve the distinction between product, variant, branch observation and physical location.
- Keep fallback floor map and controls functional when WebGL is unavailable.


## Design reference review

The one-by-one review of the 50 supplied references, including current URL status and the VENDORA adaptation, is documented in [VENDORA-50-REFERENCE-REVIEW.md](./VENDORA-50-REFERENCE-REVIEW.md).


## Readiness ledger interpretation

The ledger contains 32 fictional observations: 16 product-size combinations across two sample branches. Its decision rules are intentionally conservative:

- **Associate-check candidate:** sample quantity is positive, its observation age is at most four hours, and a rack-map record exists. This is only a candidate for a human check, not a stock guarantee or proof of physical presence.
- **Needs review:** positive quantity exists but the observation is too old, its timestamp is missing, or no rack destination is mapped. The row suggests refreshing the signal, adding a timestamp or mapping the rack.
- **Zero quantity observed:** the branch sample contains zero units; the suggested action is to check another branch.
- **Unknown stock signal:** no quantity was supplied; the stock source must be resolved.

The four-hour window matches the Store World freshness label. Inventory and location remain separate fields, and the ledger never converts a sample quantity or map entry into a claim of physical verification.
