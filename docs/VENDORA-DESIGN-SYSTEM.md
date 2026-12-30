# VENDORA visual system

## Brand direction

VENDORA is a premium fashion-retail discovery and retrieval layer. Its website should feel like a considered fashion editorial paired with a precise operating system—not a generic technology launch page.

The visual language is deliberately restrained: warm paper, near-black ink, stone, soft graphite and one muted oxblood accent. Product photography, typography and the actual in-store journey carry the visual interest. Colour is reserved for active states, important actions and meaningful status.

## Core colour tokens

- Warm paper: `#F3F0E9` — primary public canvas.
- Surface: `#FBFAF7` — product, form and workspace panels.
- Stone: `#EBE7DF` — alternate surfaces and grouped controls.
- Ink: `#1C1A17` — primary type and dark surfaces.
- Copy: `#555047` — body copy.
- Muted: `#817A70` — supporting labels.
- Hairline: `#D9D3C8` — dividers and borders.
- Muted walnut / oxblood: `#604840` — the single brand accent for key actions and selected states.
- Soft brass: `#8E7D6B` — restrained material detail in 3D scenes only.

## Typography

- Display: Playfair Display, used selectively for editorial headlines and major product statements.
- Interface: DM Sans, used for navigation, labels, body copy, forms and operational data.
- Headings use tight but readable line-height; body text stays at 14–16px or larger for key information.
- Uppercase micro-labels are supporting metadata and never carry essential instructions.

## Layout principles

- A 12-column editorial grid with explicit max-widths and shrinkable grid children.
- Wide negative space around section headings; short, clearly ordered content groups.
- Prefer open grids, dividers and image-led panels over a dense field of floating cards.
- Use square or lightly rounded corners (2–4px), minimal shadows and consistent control heights. Keep roughly 85% of the interface neutral; reserve the single muted accent for actions, focus and active states. Avoid neon, lime, rainbow gradients, ambient glow and glass-card treatments.
- Desktop navigation, two-column product stories and operational sidebars collapse deliberately at 1100px, 900px, 760px, 680px and 430px.
- Tables scroll inside their own containers; no page-level horizontal overflow.

## Motion and interaction

Motion is the supporting layer, never the identity:
- Kinetic typography is limited to the primary hero statement.
- Scroll choreography explains the shopper-to-rack journey.
- The 3D garment, store route and rack scene use neutral fabric, warm metal and one muted accent.
- Hover states are short, weighted and meaningful; do not apply tilt to every content card.\n- Never hijack scroll, force scroll snapping or make important controls wait for an animation.\n- All chapter reveals fall back to visible content when JavaScript or motion support is unavailable.
- Respect `prefers-reduced-motion`; motion must never delay product actions, form submission or workspace operations.

## Product truth and visual disclosure

- The shopper journey is a sample experience built from the browser's sample catalogue.
- The location graph is a logical index built from branch, floor, zone, aisle, bay and rack fields. It is not a measured floor plan.
- Inventory confidence is distinct from physical-location confidence.
- A retailer feed does not prove physical rack placement; a verified rack map does not prove current stock.
- Do not imply live retailer inventory, verified accuracy, or achieved commercial outcomes unless the connected source supplies evidence.

## Reference translation

The 48 design references are treated as disciplines, not templates to copy:
- Apple, ETQ, Stripe, McMaster-Carr, Tesla, SWISS, Frans Hals Museum and Shopify Design inform hierarchy, product clarity, precision and confident negative space.
- Lusion, Active Theory, Iventions, BDSN Club, Minh Pham, Solar Journey, OHZI and abeto inform how one spatial scene can explain a product system.
- By-Kin, Eszter Bial and Dropbox inform restraint, purposeful motion and immediate interaction feedback.
- Mat Voyce, Epic, Times Event, WorksBuddy and Jean Rottner inform limited, editorial kinetic typography.
- Uncommon Studio, Unseen Studio, AntarA, OFF+BRAND, Noomo and Wanted For Nothing inform chapter pacing, navigation and controlled exploratory gestures.
- Rive, Process Academy, heydaysss, Flyward and SWISS inform stateful controls, structured exploration and wayfinding.
- Ghost, Raycast, Gumroad, Simply Chocolate, Species in Pieces, Scout Motors and Diageo inform distinctive brand storytelling without sacrificing clarity.

Do not copy another studio's source, artwork, logo or exact composition. VENDORA's product journey and brand identity remain original.


## Individual reference review

The complete one-by-one translation of all 48 supplied entries is in [VENDORA-REFERENCE-REVIEW.md](./VENDORA-REFERENCE-REVIEW.md), including the VENDORA adaptation and guardrail for each reference, plus the motion budget and intended homepage, showcase and investor narratives.
