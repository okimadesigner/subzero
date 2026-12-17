# Design direction: Subzero website v2

Status: **proposed, awaiting approval** (16 Dec 2026). Detail and rationale: [docs/redesign/PHASE-1-DIRECTION.md](docs/redesign/PHASE-1-DIRECTION.md). Later phases follow this file, not the conversation.

## Concept: Strata
Every Axis Bank screen is a stack of layers: tokens, components, content, platform. The site shows Subzero by pulling a real screen apart into its layers and putting it back together. The signature is the layered plane: a thin two-slice edge taken from the Subzero mark's eight slices. It is used on cards, plates and the hero phone. Calm, architectural, premium. Depth shows structure, never decoration.

## Where it lives
v2 is built at `/v2/` in the Astro project (`button-page/src/pages/v2/`, `V2Layout.astro`, CSS in `button-page/src/v2/`). v1 at `/` stays untouched, including all ten heroes. v2 reads `css/tokens.css` and never edits it. At cut-over v2 moves to `/`, and the tag `v1-final` keeps v1 recoverable.

## IA
- **Top nav:** Get started (link) · Foundations · Components · Content · Accessibility · Resources (mega-menus), plus ⌘K and theme.
- **Mega-menu:** one shared morphing panel. Left column of links, plus one featured live specimen card. The Components menu has a filter field and "Browse all 36".
- **Docs:** left sidebar tree, plus "On this page" on the right.
- **Component tabs:** Overview · Design · Code · Accessibility.
- **⌘K** searches pages, components and tokens by name or value.
- **Resources:** Releases, Status (component × platform), AI readiness, Contribute, Figma, Storybook, npm.
- **Footer:** four columns plus version and source links. No emoji.

## Hero: H1, exploded screen
- Left-aligned headline at `fontSizeScorched` in Lato Black, with a real Axis screen in a phone on the right.
- One pinned sequence:
  1. **Hero.** The screen assembled.
  2. **Themes.** The phone splits into Foundations, Components and Content planes. The Foundations plane switches Light/Dark/High contrast and the change travels up the stack.
  3. **Platforms.** The planes fold back. Android, iOS and web frames side by side, plus one token in React, Compose and Swift.
- Headlines get reserved bands, so the phone never crosses text. Mobile pin is at most 1.3 viewports.
- Landing mocks are static HTML built from tokens.

## Art method: specimen on a plate
- Real `Ds*` components rendered on a hidden `/v2/_specimens/` route, then captured by script in all three themes at build time.
- Each sits on a 4:3 `surfaceSecondary` plate with `radius-glacial` corners and the two-slice edge: centred, 1× scale, at most three instances.
- Figma-only components use a Figma export with an "In design" tag.

## Motion
- Site-only constants until Subzero has motion tokens (a gap): quick 120 ms, UI 240 ms, story 480 ms, `cubic-bezier(0.2,0,0,1)`.
- Motion only to explain structure or confirm an action. Transform and opacity only, 60 fps on mid-range Android.
- Scroll-scrub only in the hero sequence. No decorative parallax or ambient loops.
- Reduced motion: three static stills, the same copy, working switches, no pinning.

## Copy
- State, don't sell. One idea per headline, each setting up the next.
- Numbers sourced or labelled "Team estimate, not yet measured".
- UK spelling, Indian number formats, sentence case, verb-first calls to action.
- Never reuse reference-site phrasing.
- Draft headlines:
  - Hero: "Every Axis Bank screen, built from the same layers."
  - Themes: "Change one layer. The whole screen follows."
  - Platforms: "Same layers. Three stacks."
  - Content: "Words are a layer too."
- All copy is draft for Axis review.

## Rules that do not bend
- Subzero tokens only, and the Axis palette unchanged.
- Real components for anything presented as Subzero.
- WCAG 2.2 AA in all three themes.
- 36 public components.
- Lato, with other families only as rare accents.
