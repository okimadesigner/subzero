# Subzero Hero 2: build brief for Copilot (Agent mode)

Save as `docs/hero-v2-brief.md`. In Copilot Agent mode, use the strongest model in the picker and send:

> Read #file:docs/hero-v2-brief.md fully and follow it exactly. Start with Step 0 only. Do not write code until I approve your plan.

---

## Role
You are a senior creative technologist at a top-tier design studio, working with a design director. You are building the hero for **Subzero**, Axis Bank's design system site. The bar is Awwwards-level craft: restrained, precise, confident. Generic "AI-looking" output is a failure. If something looks like a template, delete it.

## Non-negotiables
- **Do not modify v1.** `js/hero.js`, `css/hero.css`, `css/stage.css`, `js/stage.js` and the existing hero markup stay untouched. v1 is the backup.
- Hero 2 lives in **new files** (`js/hero2.js`, `css/hero2.css`) and mounts only when the flag is on (`?hero=2`). Propose the least invasive mounting approach in Step 0.
- Work on branch `feature/hero-v2`. **One commit per milestone**, clear messages.
- No new libraries. Use the vendored GSAP and ScrollTrigger.
- Vanilla JS, same conventions as the repo (IIFE, `SZ` namespace, `gsap.context`, rebuild on resize).

## What exists (reuse it, don't reinvent)
- Tokens: `--ds-*` in `tokens.css`. Three themes via `data-light`, `data-dark`, `data-highcontrast`. The phone screen is themed independently by setting `data-*` on the screen element (see `applyStageTheme` in `hero.js`).
- The one real screen: `SZ.renderScreen(el)` ("All Invoices", 360×800) and `SZ.renderSystem(el)`. Data in `SZ.INVOICES` (statuses: overdue, paid, writtenOff, cancelled).
- Phone: `phone.css` (`.bezel`, `.screen`, hardware finish in `--hw-*`).
- Logo: 8-slice CSS 3D mark (`logo.css`, built in `hero.js`).
- Theme wipe language: `.scr-wipe` growing circle (`clip-path`) from the clicked control.
- Fallbacks: `.hero-static`, `.js-pending`, reduced-motion handling, `.m` mobile mode.
- Copy: `SZ.COPY` in `data.js`. Do not edit it. Add `SZ.COPY2` for Hero 2.

## The concept: "Change it once. It changes everywhere."
One continuous camera move from a single product-shot card out to a wall of the same Axis Bank screen, then one action ripples a theme change across the whole wall. The idea is the proof of a design system: one decision, applied everywhere, live.

### Storyboard (scroll positions are targets; tune by feel)
| Frame | Scroll | Content |
|---|---|---|
| 0 Product shot | 0% | Tight on the overdue invoice card (chip, tag, reminder bar), lit from upper left. Rest of the screen softly out of focus. Eyebrow + headline already present, small and quiet. |
| 1 Design and code | 8–38% | Camera eases back. The card splits into its Figma view (name tag, selection box, padding marks) and the real code for that card, for one beat, then merges. This is the ONLY design/code moment. Give it room. |
| 2 The screen | 38–55% | Full screen, then the Pixel phone and status bar form around it. One accessibility moment: a focus ring on "Send reminder" with a contrast ratio **computed from the real tokens** (no invented numbers). Nothing else annotated. |
| 3 The wall | 55–80% | Pull back to a wall of **8 to 9 tiles** of the same screen, with variation in state, scroll offset and theme per tile, so it reads as a family, not a photocopy. Depth of field on outer tiles, slight perspective tilt. |
| 4 The ripple | on settle | When the wall settles it plays ONCE automatically, so nobody misses it. A small "Switch theme" control then stays for replay. Light to dark to high contrast, spreading outward from the origin; each tile flips as the front reaches it. About 900ms total, about 450ms per tile, staggered by distance. |
| 5 The seal | 80–100% | The wall recedes and dims, the 3D mark rises, headline and CTAs settle in final positions. |

### Copy (draft, editable in `SZ.COPY2`)
- Headline: "Change it once." / "It changes everywhere."
- Sub: short, carrying speed and consistency, no numbers until the `[N]` placeholders in `data.js` are verified.
- CTAs: reuse `SZ.COPY.ctaPrimary` and `ctaSecondary`.

## Craft rules (the difference between good and expensive)
1. **One camera.** A single scale/translate value drives the move; everything else derives from it by parallax. One easing curve for the whole camera move. No per-element tweens fighting each other.
2. **Render big, scale down.** Lay out the zoomed layer at its largest size so text never softens at the start.
3. **Depth of field with 2 or 3 blur layers**, not per-element blur.
4. **One light direction** across card, phone, wall and logo. Pointer-driven light is allowed, subtle, eased (`gsap.quickTo`), and off under reduced motion.
5. **Typography:** Lato 900 headline, tight tracking (about -0.035em, like the rest of the site), large and quiet. Eyebrow in the site's existing style. No new fonts.
6. **Colour only from `--ds-*` tokens.** Hard-coded colour is allowed only for hardware finish (`--hw-*`) and third-party mockups already present in v1.
7. **Motion budget:** transform and opacity only in the hot path. `clip-path` allowed on a single overlay at a time. `will-change` only on layers that animate, removed when done. Wall tiles use `contain: layout paint`.
8. **Restraint:** one idea on screen at a time. Maximum two annotation moments (design/code and accessibility).

## Anti-slop list (do not do any of this)
Purple/blue gradient washes, glassmorphism blobs, floating particles or sparkles, bounce or elastic easing, neon glows, stacked soft shadows, emoji, lorem ipsum, placeholder rectangles, decorative stock icons, text in more than two sizes per frame, anything that "wiggles".

## Technical requirements
- Wall tiles are clean clones of `SZ.renderScreen` output. **Strip `data-slot` and `data-xk`** (and other `xa` attributes) from tiles so they cannot collide with v1 timelines or the x-ray lens.
- Per-tile theming by setting `data-light|dark|highcontrast` on the tile element, as v1 does for the screen.
- Build is rebuilt on resize and restores the user's place. Failure falls back to a static finished wall in one theme (never an empty stage).
- Dev hook: support `#p=0..1` to jump to any point, as v1 does, so frames can be reviewed and screenshotted.
- Accessibility: reduced motion and high contrast show the finished wall statically with the theme control working as a plain switch. All controls keyboard reachable with visible focus (`:focus-visible` style from the site). Focusing any hero control jumps to the finished state, as in v1. Headline and CTAs are real text in the DOM from first paint.
- Performance target: 60fps on integrated-graphics laptops at 1080p and 1440p (external monitor or projector). Audience is desktop; the `.m` layout only needs to degrade gracefully (a calm static composition is fine).

## Workflow (strict)
**Step 0, read-only:** audit the repo. Report: how Hero 2 should mount, what you'll reuse, risks, and any question that blocks you. Then STOP.

**M1 Wall:** static wall of 8 to 9 varied tiles + theme attributes. Commit. 
**M2 Camera:** the pull-back from product shot to wall with the single camera value. Commit. 
**M3 Ripple:** auto-play once on settle + replay control. Commit. 
**STOP after M3** and wait for my review. Do not start M4 until I say go.

**M4** design/code beat and accessibility moment. **M5** logo seal, final layout, copy. **M6** fallbacks (reduced motion, high contrast, `.m`), light pass, performance pass.

At the end of each milestone report: what changed, how to view it (URL + `#p=` points), known issues, and honest self-critique against the checklist below.

## Acceptance checklist (self-review before every report)
- [ ] First frame is calm, premium and has a headline
- [ ] One camera move, one easing curve, no jank visible
- [ ] Wall reads as a family, not copies
- [ ] Ripple is clear, fast and plays once on its own
- [ ] Text stays sharp at every scale
- [ ] Only `--ds-*` tokens for colour
- [ ] Nothing from the anti-slop list
- [ ] v1 files unchanged (`git diff main -- js/hero.js css/hero.css css/stage.css js/stage.js` is empty)
- [ ] Reduced motion and high contrast verified
