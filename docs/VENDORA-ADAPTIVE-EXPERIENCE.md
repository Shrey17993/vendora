# VENDORA adaptive experience architecture

**Updated:** 1 January 2027

## Design decision

The 50-reference review contains ambitious WebGL, WebGPU, shader, scroll-choreography and tactile interaction work. VENDORA should borrow the craft, not make expensive rendering a prerequisite for retail operations.

The page must answer the same questions on a low-end laptop or a high-end desktop:

1. What product is being discussed?
2. Which exact variant is selected?
3. What does the branch inventory observation say, and how fresh is it?
4. What physical location is actually mapped or verified?
5. What should the associate check next?

The HTML workflow and SVG floor map are the functional baseline. 3D is explanatory enhancement.

## Rendering profiles

| Profile | Selection | Experience |
|---|---|---|
| Auto | Default. Uses browser hints for reduced motion, Save-Data, effective connection type, CPU cores and device-memory hint. | Chooses Lightweight when any constrained signal is present; otherwise Immersive. |
| Lightweight | Explicit visitor override or Auto fallback. | Does not request the optional homepage motion, GSAP/ScrollTrigger, Canvas story or WebGL scene scripts. Decorative animation is flattened, canvases are hidden, and the HTML journey plus SVG floor map remain available. |
| Immersive | Explicit visitor override or Auto on a capable profile. | Loads optional enhancement scripts sequentially, preserving GSAP → ScrollTrigger → GSAP consumers. The Three.js scene still waits until its visual host approaches the viewport before importing Three.js. |

Browser hints are approximate and not hardware benchmarks. Visitors can override Auto. A system-level reduced-motion preference always forces Lightweight, even when Immersive was selected, and changing that system preference is applied immediately. Preferences are stored in localStorage only; no telemetry is sent.

## Loading architecture

Always available on the homepage:
- semantic HTML and navigation
- catalogue data and shopper-studio interactions
- the signature content layer that creates the illustrative hero card
- scroll chapter navigation and reading progress

Loaded only in Immersive mode:
- motion choreography
- the canvas-based spatial story
- scroll-linked motion helpers
- GSAP and ScrollTrigger
- GSAP-powered page and control transitions
- the Three.js scene module
- optional cursor and interaction polish

The optional scripts are represented by inert `application/x-vendora-enhanced` script descriptors. `experience-mode.js` creates executable script elements only when the effective mode is Immersive. They are loaded in document order, and a failed optional request does not block the rest of the page. This same policy now covers the homepage, Showcase, retailer enquiry page and company thesis; the lightweight HTML, form and core product interactions remain available without GSAP or ScrollTrigger downloads.

The Three.js module independently waits for a visible scene host. Lightweight mode therefore avoids both the optional module request and the separate Three.js library request.

## Reference lessons translated

- **Oryzo / Cartier / IVRESS:** keep the story in ordered chapters, but make every chapter legible without a 3D camera.
- **Primland / Earth 2050 / 100,000 Stars / Vide Infra:** use spatial navigation only where location relationships become clearer; keep labelled 2D alternatives.
- **Shopify Editions / Nothing / Teenage Engineering:** make capabilities, variants and controls explicit rather than hiding them behind effects.
- **Slow Roads / 14islands / Cuberto:** give visitors control and reversible interactions, without making playful motion necessary for retrieval.
- **Quick, Draw! / Patatap / Penderecki's Garden:** treat drawing and sound as optional exploration, not an operational dependency.

## Boundaries

- Synthetic Store World catalogue and branch observations remain examples, not live retailer inventory.
- Inventory confidence and physical-location confidence remain separate.
- A stock observation does not verify a rack; a mapped rack does not prove current stock.
- This adaptive loading work does not add semantic vision, virtual try-on, production indoor positioning, or a connected 3D engine.
- No performance score or time-saving result is claimed without device testing.

## Verification

The repository smoke test checks that the optional scripts remain inert in the HTML, that the loader only runs in Immersive mode, and that the required core files remain present. GitHub Actions is the automated validation; real-device profiling and independent visual browser QA remain separate checks.


## Accessibility and public conversion routes

The experience-mode control is available on the homepage, Showcase, Store World, retailer enquiry page and company thesis. The selected preference is shared across these routes through the same local browser setting. System reduced motion is non-overridable by the site control: Immersive can be requested, but decorative script loading remains disabled until the operating-system setting permits motion. Lightweight CSS also forces reveal content into its visible resting state and removes decorative chapter rails so content never depends on an animation library to appear.
