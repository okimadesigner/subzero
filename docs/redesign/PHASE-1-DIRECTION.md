# Phase 1: Direction and rationale

Branch `redesign/website-v2`, 16 Dec 2026. Builds on [PHASE-0-AUDIT.md](PHASE-0-AUDIT.md). All copy is **draft for Axis review**. The one-page summary later phases read is [`/DESIGN_DIRECTION.md`](../../DESIGN_DIRECTION.md).

---

## 0. How v2 is built alongside v1

**Decision: build v2 as a parallel site at `/v2/` inside the existing Astro project, not as Hero 11.** Because:
- Hero 11 would live inside `index.html` (889 lines, ten hero loaders, shared nav and CSS), so every v2 change would touch files that heroes 1 to 10 depend on. That is the opposite of "untouched".
- The redesign is more than a hero. It covers nav, IA, templates and the docs. A hero flag can't hold a new nav or new page templates.
- At `/v2/`, v1 stays exactly as it is at `/`, including all ten heroes, so you can compare them side by side in one browser.

How: new pages in `button-page/src/pages/v2/`, a new `V2Layout.astro`, and new CSS under `button-page/src/v2/`. The only shared file is `css/tokens.css`, which v2 reads but never edits. At cut-over, after your approval, v2 moves to `/`, v1 files are removed, and a git tag (`v1-final`) keeps every v1 idea recoverable.

---

## 1. Three directions

### A. Strata: the system, in layers (recommended)
- **Idea:** every Axis Bank screen is a stack of layers: tokens, components, content, platform. The site shows Subzero by pulling a real screen apart into its layers and putting it back together. The Subzero mark is already eight stacked slices, so the brand and the story are the same thing.
- **Look:** calm, architectural, white or `surfaceBackground` canvases. Depth comes from stacked planes with a thin layered edge (the mark's slice motif), never from shadows for decoration. Lato Black at `fontSizeScorched` for headlines, small body text, generous `plasma` spacing between sections.
- **Motion:** planes separate and recombine. Motion always shows structure.
- **Strength:** it turns the hero, the themes beat and the platforms beat into one argument: change one layer and everything above follows.

### B. Temperature: Subzero's own scale
- **Idea:** Subzero names its spacing, radius and type sizes by temperature, from `deepFreeze` and `glacial` to `torrid` and `plasma`. No other design system does this. Make the scale itself the organising motif: sections, thumbnails and navigation sit on a cold-to-hot axis.
- **Look:** a horizontal temperature rail as a recurring element. Cool sections lean on the teal `actionTertiary` and neutrals, warm ones on the burgundy and pink actions. Token names are set large as typography.
- **Strength:** completely ownable, playful in a premium way, and it teaches the naming system.
- **Weakness:** it puts a naming convention above the product. Leadership may read it as a gimmick, and the colour mapping (cold = teal, hot = pink) gives colours meanings the system never assigned them.

### C. Ledger: banking precision
- **Idea:** present Subzero like a well-designed annual report. Swiss grid, hairline rules from `strokeDefault`, tabular numerals, measurements shown on every specimen (spacing and radius callouts, as in a spec sheet).
- **Look:** mostly typographic, almost no depth, very little motion. Components shown as measured specimens.
- **Strength:** reads as precise and trustworthy, which suits a bank. It is also the cheapest to build and the fastest page.
- **Weakness:** the least memorable, and it gives up the phone sequence you said landed powerfully.

**Recommendation: A, Strata.** Because:
- It is the only direction where the hero, themes and platforms beats become one continuous story rather than three sections.
- It grows out of the real Subzero mark and the existing README story ("Foundations become components. Components become a banking screen."), so it is ownable, not borrowed.
- It keeps and strengthens the phone sequence.
- It holds the three-reference blend together: HeroUI's restraint for the hero, Material's structure for docs, eBay's card rhythm, all unified by the layered-plane signature.

From B, we borrow the temperature names as **texture only**: token names shown in specimens and in the spacing ladder. From C, we borrow measured callouts for the Design tab on component pages.

---

## 2. IA and sitemap

```
/v2/                      Home
/v2/start/                Get started  → designers, developers, web, android, ios
/v2/foundations/          Overview     → colour, typography, spacing, radius, border, elevation
/v2/components/           All 36       → one page per component (Overview · Design · Code · Accessibility)
/v2/content/              Overview     → principles, voice and tone, house rules, error messages, empty states, placeholders, word list
/v2/accessibility/        Overview     → coverage, themes, research, guidelines
/v2/resources/            Releases, status, AI readiness, contribute, Figma, Storybook, npm
```

| Decision | Because |
| --- | --- |
| **Top nav:** Get started · Foundations · Components · Content · Accessibility · Resources, plus search (⌘K) and theme | Six items match the six real sections; Releases moves into Resources because it is not a section of the system. |
| **Get started is a plain link**, the other five open the mega-menu | The first-time path has to be one click. |
| **One shared mega-menu panel** that morphs between menus (kept from v1) | v1's panel is good. It gets a better layout, not a replacement. |
| **Mega-menu layout:** a left column of links, plus one featured card on the right with a live specimen | Each menu should show the system, not only name it. |
| **Components mega-menu:** categories with counts, a filter field and "Browse all 36" | A developer must reach a component in under a minute. Typing in the menu is the fastest path. |
| **Docs pages:** left sidebar tree, plus "On this page" on the right (≥1200 px) | Taken from Material and eBay. Today, finding the next component means going back to the grid. |
| **Component page tabs:** Overview · Design · Code · Accessibility (kept from v1) | Developers are the majority audience, so "Code" must be a tab name, not hidden under Specs. |
| **⌘K searches pages, components and tokens, by name or by value** (typing `97144D` finds `actionPrimary`) | Value search is a real developer task, and none of the three reference sites offers it. |
| **Status page:** a component × platform matrix (Figma, React, Compose, SwiftUI/UIKit) | Taken from Material's availability table and eBay's Status page. **Gap:** per-component native availability is `MISSING`, so Axis has to supply it. |
| **Footer:** four link columns, plus version (`3.0.2`), Figma, Storybook and npm links. No emoji. | The footer is the second navigation for people who scroll to the end. |

---

## 3. Hero

### Concepts
**H1. Exploded screen (recommended).**
- A real Axis screen in a phone, right of a left-aligned headline. On load the screen assembles itself, once, in under a second.
- On scroll, the phone tilts and separates into three labelled planes: Foundations, Components, Content.
- **Says:** every Axis screen is built from the same layers.
- **Distinct from HeroUI:** that hero is a centred headline with icons inline; ours is a left-aligned editorial headline plus one physical object that comes apart.

**H2. The mark becomes the system.**
- The Subzero mark's eight slices, each labelled with a foundation. On scroll the slices slide out and become the phone's layers.
- **Strength:** the most brand-led.
- **Weakness:** too close to v1's Hero 1, which the audit found hard to read, and abstract for a first visit.

**H3. A sentence you can use.**
- No device at all. One huge headline in which one word is a real Subzero component: "Every screen starts with a [Button]." The button works, and the theme can be switched from inside the sentence.
- **Strength:** the most restrained, and very fast.
- **Weakness:** no centerpiece to carry into sections 2 and 3.

**Recommendation: H1.** Because:
- It is the only concept whose centerpiece continues through the themes and platforms beats.
- It says what Subzero is with an object, not an icon row.
- The Axis palette carries it: the burgundy `actionPrimary` app bar, the pink `actionSecondary` FAB, the teal accents on the Content plane.

### The showpiece: hero → themes → platforms (one pinned sequence)

| Beat | What happens | Copy (draft) |
| --- | --- | --- |
| 1. Hero | The phone at rest, the screen assembled. | **Every Axis Bank screen, built from the same layers.** Subzero gives designers and engineers one set of tokens, components and content rules for web, Android and iOS. [Get started] [Browse 36 components] |
| 1→2 | The phone rotates about 18° and the screen splits into three planes, labels drawing in from each one. | |
| 2. Themes | The Foundations plane switches Light → Dark → High contrast. The planes above change colour in sequence from the bottom up, 60 ms apart, so you *see* the change travel up the stack. Token chips show the values changing (`actionPrimary` `#97144D` → `#68EBB2` in high contrast). The theme switch stays clickable. | **Change one layer. The whole screen follows.** Light, dark and high contrast are token sets, not redesigns. |
| 2→3 | The planes fold back into the phone. The phone's frame changes from Android to iOS while a web viewport slides in beside it. Same screen, three frames. | |
| 3. Platforms | Three frames side by side, each labelled with its stack. Below, one token name shown in React, Compose and Swift. | **Same layers. Three stacks.** One set of tokens ships to React, Jetpack Compose and SwiftUI/UIKit. |

Fixes from the audit:
- Each headline gets its own reserved band, so the phone never crosses text.
- On mobile, the pin is at most 1.3 viewports (as in v1), and the exploded view becomes three flat planes stacked vertically.

Composition: the landing mocks are built from static HTML and tokens (you approved this for landing pages), so the hero is fast and pre-rendered. Real components are reserved for docs, specimens and playgrounds.

---

## 4. Card artwork and thumbnails: "Specimen on a plate"

A repeatable method for every component card, mega-menu feature and section card:

1. **Render real components.** A hidden route `/v2/_specimens/[component]` renders each component with real `Ds*` props. A script (Playwright, a dev-only dependency) captures each one in light, dark and high contrast as SVG/PNG at build time. This gives real components with zero runtime cost.
2. **One plate for every component.** A 4:3 tile, filled with `surfaceSecondary`, with a two-slice layered edge along the bottom (the Strata signature). Corner `radius-glacial`. The component is centred at 1× scale. At most three instances; one state highlighted.
3. **Figma-only components** (the "In design" items) use a Figma export through MCP on the same plate, with an "In design" tag.
4. **The tile follows the site theme.** Each theme has its own pre-rendered image.

Because: eBay shows that one consistent art system makes a grid read as a set. Material shows that real components beat pictograms. The plate edge makes it ours.

---

## 5. Motion

Subzero has **no motion tokens** (a gap). Until Axis publishes them, v2 uses documented, site-only values, named so they can be swapped for real tokens later:

| Site constant | Value | Use |
| --- | --- | --- |
| `--v2-motion-quick` | 120 ms | hover, press, focus |
| `--v2-motion-ui` | 240 ms | menus, tabs, theme change |
| `--v2-motion-story` | 480 ms | narrative transitions outside the pinned sequence |
| `--v2-ease` | `cubic-bezier(0.2, 0, 0, 1)` | everything |

Rules:
- Motion explains structure (layers, cause and effect) or confirms an action. Otherwise it is cut.
- Animate transform and opacity only. Target 60 fps on mid-range Android.
- Scroll-scrubbing only in the pinned hero sequence. Elsewhere, reveal once on entering the viewport.
- No decorative parallax, no looping ambient animation.
- **Reduced motion is a designed path, not a disabled one.** The pinned sequence becomes three static stills with the same copy, plus a working theme switch and platform tabs. Changes are instant or 120 ms crossfades. No pinning.

---

## 6. Copy

Principles:
1. State, don't sell. No "seamless", "robust", "powerful", "cutting-edge" or "world-class".
2. One idea per headline, and each headline sets up the next section.
3. Numbers only when sourced, or visibly labelled ("Team estimate, not yet measured").
4. UK spelling and Indian number formats (₹2,50,000), as the existing content rules say.
5. Sentence case. Calls to action start with a verb.
6. Never reuse a reference site's phrasing. In particular, avoid HeroUI's "one look… change the theme once".

Draft headline set (all **draft for Axis review**):

| Section | Headline |
| --- | --- |
| Hero | Every Axis Bank screen, built from the same layers. |
| Themes | Change one layer. The whole screen follows. |
| Platforms | Same layers. Three stacks. |
| Inside Subzero | What the layers are made of. |
| Components | 36 components, ready in Figma and code. |
| Content design | Words are a layer too. |
| Accessibility | Built for every customer, checked in every theme. |
| Impact | What changes for each team. *(figures labelled as team estimates)* |
| AI readiness | Ready for the tools teams use now. |
| Contribute | Built something twice? Break the ice. *(kept from v1)* |

Alternative hero lines for review: "One system under every Axis Bank screen." / "The layers behind every Axis Bank app."

---

## 7. Page templates

| Template | Used by |
| --- | --- |
| Home | `/v2/` |
| Section overview (hero band, card grid of child pages) | Foundations, Components, Content, Accessibility, Resources |
| Component listing (filter, categories, 36 plates) | `/v2/components/` |
| Component doc (four tabs, sidebar, on-this-page) | every component, starting with Button |
| Foundation doc (live token tables, theme toggle, copy) | colour, type, spacing, radius, border, elevation |
| Guideline doc (do and don't pairs, examples) | content and accessibility pages |
| Install guide (numbered steps, copyable code, platform tabs) | Get started pages |
| Release notes, Status matrix | Resources |
| Article (long-form text) | AI readiness, Contribute |
| 404 and the ⌘K palette | global |

---

## 8. The risk (bold idea)

**A docked phone that follows you through the docs.** The hero phone doesn't disappear after the home page. On every component page it docks bottom-right, showing that component inside a real Axis screen. It responds to the playground controls and the theme switch.
- **Gain:** a signature no other design-system site has. It connects the marketing story to everyday docs use, and shows each component in context, not just in isolation.
- **Cost:** about one extra week. A "screen in context" composition per component (36), client-side rendering on every doc page, and a collapse control so it never covers content (WCAG 2.2 reflow).
- **Proposal:** prototype it on the Button page in Phase 3 and decide from that.

---

## Gaps carried forward
- No motion tokens (site-only constants above).
- No Indic font.
- Native availability per component is `MISSING`, which the Status page needs.
- The Figma Primary/Secondary → `variant` mapping is `MISSING`.
- The impact figures are team estimates.
