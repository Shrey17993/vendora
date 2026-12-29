# VENDORA visual system

## Brand direction

VENDORA's interface language is editorial fashion retail rather than generic enterprise software. It combines a dark forest foundation, warm brass accents, cream/paper surfaces, fashion-led serif headlines and clear sans-serif interface typography.

## Core visual tokens

- Forest: `#0B1412` — primary dark surfaces and the campaign backdrop.
- Deep forest: `#14231B` — secondary panels and product surfaces.
- Brass: `#E8BD7B` — navigation accents, highlights and active states.
- Cream: `#F4EEE3` — primary text on dark surfaces.
- Warm paper: `#EEE9DF` — shopper-facing and editorial light sections.
- Display: Playfair Display for editorial/product headlines.
- Interface: DM Sans for navigation, labels, controls and body copy.

The site retains page-specific CSS for the detailed shopper and retailer workflows. `assets/signature-motion.css` is the shared refinement layer; it should extend those styles rather than replace their layout or state logic.

## Image direction

`assets/vendora-editorial-boutique.webp` is original VENDORA campaign imagery created for this site. It establishes the visual mood: warm boutique lighting, deep green shadows, tactile materials, brass rails and contemporary Indian fashion.

It is brand campaign imagery, not a participating retailer's store, a customer photograph or evidence of a live installation. Product and store-specific photography should replace it only when a retailer has supplied approved assets.

## Motion principles

- Use restrained reveal transitions, staggered card entrances and hover feedback to guide attention.
- Keep motion short and purposeful; avoid perpetual animation on every element.
- Respect `prefers-reduced-motion`.
- Use the scroll-progress line as orientation, not decoration.
- Use pointer response only on devices with hover and a fine pointer.
- Motion must not delay form submission, discovery, inventory edits, authentication or other product actions.

## Product-story component

The homepage's before/after journey is an interactive comparison:
- The conventional journey is explicitly illustrative.
- The VENDORA journey uses the sample catalogue's pastel embroidered kurta, size M and sample rack location.
- Sample quantity and freshness are labelled fictional.
- No time-saving, conversion, sales or inventory-accuracy lift is claimed.

Keep this distinction if the sample scenario changes. Replace the values only when the linked sample record changes.

## Surface consistency

- Public website: explain the vision through editorial imagery, the shopper journey and proof of the product concept.
- Showcase: guide a five-minute investor or retailer walkthrough.
- Kiosk: prioritise large touch targets, clear state transitions and fast reset.
- Retailer console: prioritise operational clarity and inspectable catalogue, stock and rack records.
- Cloud workspace: prioritise trust, clear account state and tenant-scoped operations.

All surfaces share the palette, typography, brand mark behaviour, focus treatment and restrained motion. Their workflows remain separate and page-specific.
