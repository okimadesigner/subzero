---
name: subzero-button-page
disable-model-invocation: true
description: Build the Button page, the template for all component pages
---
Build the Button page. It is the template every other component will copy, so keep content and layout separate.

**Listing page:** a grid of components only. Remove the generic "Playground · Button / Design it. Ship the same thing." section; that playground belongs on the Button page. Each card is a real link. Unbuilt components say "Coming soon".

**URL:** one per component. Each tab is linkable.

**Header:** one-line purpose, status, library version, links to Figma, Storybook and npm, last synced date.

**Tabs**
- **Overview:** live playground first (rendered with the real `DsButton`, code updates with the controls), then when to use, when not, which component to use instead.
- **Design:** numbered anatomy, variant and state matrix, sizes and spacing, token for each part and state, content rules, do and don't with live examples.
- **Code:** install, theme setup, import, examples, props table generated from the types, Android and iOS status.
- **Accessibility:** keyboard table, screen reader output, contrast per theme, text sizes, touch target, test status with date.

**Foot:** changelog.

**Requirements**
- A `button.manifest.json`: Figma node ID, library export, story IDs, status, snapshot of the Figma spec and the date.
- Generated parts come from scripts. Hand-written guidance lives in MDX. Mark unreviewed text as "Draft".
- Every example switches theme and text size.
- Real headings, keyboard operable, visible focus, system cursor, WCAG 2.2 AA, works at 360 px.
- A Markdown version of the page for AI tools.
- Before building, compare Button pages from Carbon, Material 3, Apple HIG and Spectrum, and write what we will do better in `docs/discovery/button-benchmark.md`.

**Done means:** build, type check and accessibility scan pass; every snippet compiles; the variant list matches Figma, types and Storybook or the difference is listed. Then give me a preview link, not a production deploy.
