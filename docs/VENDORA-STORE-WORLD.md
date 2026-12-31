# VENDORA Store World

## Purpose

The Store World is a browser-based, synthetic demonstration of VENDORA's product discovery and physical retrieval model. It is a guided explanation and interaction surface, not a live retailer integration.

## User journey

1. Select a sample garment by product name, category or sample product ID.
2. Select the exact size variant.
3. Select a sample branch and inspect its stock quantity plus observation age.
4. Follow the distinct location record: floor, zone, aisle, bay and rack.
5. Explore other mapped rack zones without changing the selected SKU's destination.
6. Record a simulated associate outcome (found / not found).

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
- Supports drag-to-orbit, zoom controls, reset view, clickable rack geometry, keyboard-operable SVG zones, and reduced-motion preferences.
- No external 3D models, textures, or audio are required.

## Change checklist

- Keep demo status visible in the hero and Store World workbench.
- Never label a sample quantity as live stock.
- Never call a sample map record "verified" without a physical audit.
- Preserve the distinction between product, variant, branch observation and physical location.
- Keep fallback floor map and controls functional when WebGL is unavailable.
