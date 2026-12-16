---
name: subzero-discovery
disable-model-invocation: true
description: Read-only audit of repo, Figma, live site, Storybook and library
---
Audit everything before we build. **Do not change any project code.** Write only into `docs/discovery/`.

1. **Repo:** structure, build and deploy setup, how pages and tokens are produced.
2. **Figma** (Figma MCP): pages, published components with node IDs and variants, variable collections and modes, text and effect styles. MCP may return only what a selected node uses. If you cannot list everything, say so and ask me for a variables JSON export.
3. **Live site:** component list and, on each page, its sections. Extract CSS variables per theme with a script, not by hand. Save the script.
4. **Storybook:** read `/v2/index.json`. Map stories to components.
5. **Library:** install `@am92/react-design-system` in a scratch folder. List exported components and each one's own props and variants from the types.

Deliver:
- `inventory.csv`: one row per component with its name in Figma, live site, Storybook, library and revamp.
- `conflicts.md`: naming and value mismatches, each with both sources.
- `gaps.md`: what is missing, and what you could not read.
- `plan.md`: how to build component pages in this repo. My starting suggestion is Astro with MDX and React islands, keeping the current home page. Compare it with Next.js and with staying static, then recommend one.

Stop after the report and ask me your questions.
