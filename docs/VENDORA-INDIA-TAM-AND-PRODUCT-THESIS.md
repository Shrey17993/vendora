# VENDORA — India product thesis, problem map and TAM model

**Version:** 1.0  
**Research cut-off:** 29 December 2026  
**Stage:** Early pilot-building; no participating retailer, revenue, production rollout or measured uplift is claimed.

## 1. The thesis

**VENDORA is the in-store product discovery and retrieval layer for physical retail.**

It connects a shopper's intent to a retailer-owned product, exact variant, branch-level availability and verified physical destination — then connects the associate's retrieval outcome back to store operations.

The product is not a marketplace, POS, ERP, inventory system of record or generic loyalty app. It sits alongside a retailer's current systems and makes the information those systems hold more usable at the moment of discovery and retrieval.

The long-term vision is a common product-to-store context layer for Indian physical retail, starting with fashion and apparel. The national ambition is not the same as current coverage.

## 2. The product architecture

### Layer A — Retail identity and data foundation
- Canonical product and variant identity: retailer SKU, barcode/variant ID, parent product, size, colour, price, image reference and category.
- Branch-level inventory observation: quantity or status, source, observation time and freshness.
- Physical store graph: store, floor, zone, aisle, bay, rack and retailer-defined location identifiers.
- Retailer tenancy and permissions: each retailer controls source data, branch access and public-discovery scope.

### Layer B — Shopper discovery and handoff
- Accept intent through text and structured preferences; use supported browser voice and photo-derived colour as optional inputs.
- Return catalogue-grounded results and preserve the selected SKU and variant.
- Show branch availability with explicit freshness/unknown states.
- Provide a physical destination only when its mapping has been verified.
- Pass the selected product context into the store-associate workflow.

### Layer C — Store execution and operational learning
- Give associates a clear retrieval reference.
- Capture found, not found, moved, unavailable and stock-mismatch outcomes.
- Surface catalogue gaps, stale inventory observations, unverified locations and retrieval exceptions.
- Build operational reporting only from real, consented and retailer-authorised events.

**Core rule:** inventory confidence and location confidence are separate. A fresh stock signal does not prove a rack location; a verified rack location does not prove that a saleable unit remains there after picks, returns or movement.

## 3. The Indian retail problems VENDORA can address

| Problem / affected party | VENDORA contribution | What it does not solve alone |
|---|---|---|
| Shopper: inspiration is disconnected from a nearby store's catalogue | Translate intent into catalogue-grounded product discovery | Does not guarantee every desired style exists in the assortment |
| Shopper: exact size/colour is hard to confirm | Preserve product-to-variant identity and show branch availability with freshness | Does not create stock or make an unconnected feed accurate |
| Shopper: product is in the store but difficult to find | Connect selected variant to a verified floor/zone/aisle/bay/rack path | Does not guarantee a unit stays there after movement, sale or return |
| Associate: retrieval depends on memory and repeated questions | Carry exact SKU/variant and destination into the associate workflow | Does not replace training, staffing or store execution |
| Store manager: stock and location exceptions are hard to see | Record mismatch, moved, not-found and verification events | Does not automatically correct the POS or physically move merchandise |
| Retail operations: branches and channels have disconnected product data | Canonical model plus CSV/API path and branch-specific context | Does not replace POS/ERP or become stock system of record |
| Regional and independent stores: digital discoverability and data readiness vary widely | Later opportunity for QR-first access, assisted catalogue onboarding and low-friction tools | Not the first ICP; requires local-language, connectivity and field-work validation |

This is the product's problem universe. It is not a claim that VENDORA addresses every Indian retail, MSME or supply-chain problem.

### Problems outside the VENDORA layer
Do not position VENDORA as solving procurement finance, merchant credit, manufacturing, sourcing, logistics, warehousing, last-mile delivery, billing, payments, GST/accounting, HR/payroll, returns processing or POS/ERP replacement. Integrate with those systems only where a clear product-to-store use case requires it.

## 4. Initial customer and go-to-market wedge

Prioritise fashion/apparel retailers with meaningful SKU/variant complexity, one or more physical branches, a digital catalogue, a repeatable stock export/API, store staff who can validate the floor map and a buyer willing to measure a defined problem. The first buyers are likely regional apparel chains, growing multi-outlet brands, organised specialty retailers and data-ready independent boutiques.

A single-store pilot is an implementation wedge, not proof that every micro-retailer can be onboarded economically.

**First deployment:** one store, one agreed category, one validated journey. Start with a retailer-approved CSV or available API feed; map a bounded section; test the shopper-to-associate handoff; record baseline and pilot outcomes before expanding.

Do not promise a universal POS integration. Adapt onboarding to the retailer's existing data source.

## 5. Market context and source interpretation

- IBEF's 19 January 2026 summary of CareEdge Ratings estimates Indian apparel retail at **₹9.30 lakh crore in FY25** and says organised retail accounts for about **41%**. It reports organised apparel growth expectations of 10–13% and online at about 22% of organised apparel retail. Source: https://www.ibef.org/news/india-s-apparel-retail-market-poised-to-reach-us-193-billion-by-fy30-careedge
- A separate CMAI–1Lattice study reported by Fortune India on 8 October 2026 estimates 2025 apparel at **US$95.7 billion**, with **83% / US$79.4 billion offline**; exclusive brand outlets were 50% of offline, multi-brand outlets 30% and shop-in-shops 20%. Source: https://www.fortuneindia.com/business-news/indias-apparel-market-to-hit-146-billion-by-2029-but-83-of-sales-still-happen-offline/163529
- IBEF's retail overview, updated August 2026, says more than 90% of India's overall retail business remains with traditional family-run stores. This is broad retail context, not an apparel store count or VENDORA-ready door count. Source: https://www.ibef.org/industry/retail-india

The apparel estimates above differ in scope and methodology. Do not average, add or silently mix them. They show category scale and the continuing importance of stores; they do not directly measure VENDORA's software opportunity.

**Offline apparel GMV is a transaction surface, not VENDORA's revenue TAM.** VENDORA monetises store software, deployment, integrations and support — not the full value of goods sold.

## 6. TAM / SAM / SOM — the defensible method

- **TAM:** all Indian store doors in VENDORA's in-scope categories that could use product/variant discovery, branch availability and physical-location workflows.
- **SAM:** the subset with suitable catalogue/variant data, branch stock signals, a maintainable map, a reachable buyer and integrations VENDORA can support in chosen regions/categories.
- **SOM:** the subset the company can win, deploy, support and retain over 3–5 years, based on actual sales capacity and onboarding economics.

There is no verified, deduplicated public count that combines fashion store doors, SKU-data readiness, branch inventory availability and willingness to maintain rack maps. A single precise TAM today would therefore be false precision.

### Revenue sensitivity — illustrative only

| Hypothetical paying doors | Illustrative monthly revenue per door | Implied annual recurring revenue |
|---:|---:|---:|
| 10,000 | ₹5,000 | ₹60 crore |
| 25,000 | ₹8,000 | ₹240 crore |
| 50,000 | ₹12,000 | ₹720 crore |

Formula: **paying store doors × monthly recurring revenue per door × 12**. Door counts and prices are assumptions, not verified population counts, published prices, adoption forecasts or valuation. Excludes onboarding, mapping, integrations and support. This is sensitivity testing, not the company's claimed TAM.

To establish a real TAM: build a deduplicated account/store-door database; classify by category, city tier, format and branch count; apply data-readiness filters; interview buyers and test paid pricing; separate recurring subscriptions from onboarding/services; then publish only a reproducible, evidence-backed estimate.

### Commercial model hypothesis
- Recurring platform fee per store door, tiered by catalogue/branch complexity and workflow scope.
- One-time onboarding and physical mapping fee.
- Enterprise integration, support and service-level fees for larger networks.
- Optional shopper touchpoints should expand distribution, not become the only revenue source.

## 7. The moat to build

The moat is not a claim of superior AI. It is retailer-authorised operating context:
1. Normalised product and variant identity.
2. Branch inventory observations with source and timestamp.
3. Physical store-location graph with verification history.
4. Associate retrieval outcomes and classified exceptions.
5. Reliable integrations and a repeatable store-onboarding playbook.

These assets can become harder to replicate after repeated deployments because they encode how products, stock signals, floor locations and staff workflows relate. This data advantage does **not** exist at scale today; it must be earned with real deployments and permissions.

## 8. First-pilot measurement framework

Define a baseline before the pilot. Suggested measures:
- **Catalogue completeness:** saleable variants with required identifiers/attributes ÷ active saleable variants.
- **Inventory freshness:** branch/SKU records updated inside the agreed freshness window ÷ records expected.
- **Verified location coverage:** in-scope variants with a currently verified destination ÷ in-scope variants expected to be mapped.
- **Verified Product Retrieval Rate:** attempts recorded as found ÷ all retrieval attempts with a defined outcome; publish the denominator and disclose unresolved records.
- **Median retrieval time:** median elapsed time between request and recorded outcome.
- **Mismatch rate:** stock/location mismatch outcomes ÷ checks or retrieval attempts, with a consistent denominator.
- **Search no-result rate:** eligible searches with no match ÷ eligible searches, classified by data gap, assortment gap or query mismatch.
- **Deployment effort:** staff hours and elapsed time for catalogue onboarding, map creation and training.

Any uplift claim must use comparable before/after data from a real store, excluding sample/demo records.

## 9. Category expansion sequence

1. **Beachhead:** fashion and apparel — variants, size/colour, stock, rack and associate retrieval.
2. **Adjacent:** footwear, bags and accessories — similar SKU, size/colour and store-location requirements.
3. **Selective later expansion:** beauty, jewellery, home and specialist retail only when product attributes, security, shelf/rack location and workflows are modelled and piloted.

Do not expand simply because overall retail GMV is large. Reuse the core graph, but validate each category's data and workflow.

## 10. Current-stage truth

Public demos use illustrative sample products, branches, inventory and rack maps. Local retailer/associate flows are demonstrations; the associate page is not an authenticated cloud associate product. The cloud retailer workspace provides a tenant-scoped backend foundation and catalogue-import path, but no participating retailer has provided production data. The kiosk is a browser prototype, not a managed public-store appliance. Semantic image understanding, production virtual try-on, POS/ERP feeds, real-time inventory, live store maps and hardware integrations require external providers, retailer access or physical testing.

Keep those boundaries visible in every pitch. VENDORA is early pilot-stage, not deployed across India.
