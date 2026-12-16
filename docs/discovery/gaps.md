# Discovery gaps

## Figma

- The read-only page-list request succeeded. The Figma file was not changed.
- Metadata for the Button page was readable. It exposed node IDs and variant, size, and state labels.
- The variable-definition tool returned “You currently have nothing selected” for both the Colours page and Button page. It did not provide variable collections or modes.
- The user chose to attach the Variables JSON exports, but `docs/discovery/figma-variables/` did not exist when checked. Collection names, modes, variable counts, and alias references remain `MISSING` until the files arrive.
- Other component pages were not fully inspected for anatomy, variants, styles, or variables.
- Text styles and effect styles are `MISSING`; they are not in the export files described by the user and have not yet been read from Figma MCP.

## Live site

- The live homepage loaded in the browser. DOM text and computed CSS were inspected; no screenshots were taken.
- A read-only script sampled all three theme modes and restored the original theme attribute. The saved script is [`extract-site-tokens.js`](./extract-site-tokens.js).
- The computed token counts and sample values are recorded in [`conflicts.md`](./conflicts.md). A complete value-by-value comparison with the local token file is not done.
- The homepage did not expose the component list or individual component pages. Its counter displayed `0+` during inspection. Names and sections for those pages remain `MISSING`.

## Storybook

- `/v2/index.json` was read. It contains 60 docs entries and 189 story entries.
- Story names were grouped by docs title. Individual story source files, rendered examples, args, and prop tables were not inspected.
- The index format reports `v: 4`; it does not verify the Storybook product version.
- The Installation page's documentation text is readable and shows a setup example using `Experimental_CssVarsProvider` from the package, with a `defaultMode` value that includes `highContrast`.
- The package's published type declarations do not export `Experimental_CssVarsProvider` from its root barrel. MUI 7's declarations mark `CssVarsProvider` deprecated and recommend `ThemeProvider`; its `defaultMode` type is only `light`, `dark`, or `system`. The pilot uses the typed `ThemeProvider` and `useColorScheme` API with the package theme; this discrepancy needs to remain visible when the docs are reconciled.
- The Button Primary and Installation preview iframes showed `Component not found`. Storybook cannot currently verify Button rendering or its props.

## Published React library

- The current npm registry metadata reports `@am92/react-design-system@3.0.2`.
- The package tarball was inspected with `npm pack --ignore-scripts`; no install lifecycle scripts were run. The package declares a `postinstall` script, so a normal install was intentionally avoided.
- The package exports 146 names from its `Components` and `CompositeComponents` barrels. Only the `DsButton` declarations were checked in detail. A complete per-component props and variants inventory remains `MISSING`.
- The `DsButton` types extend MUI `ButtonProps`; the package adds `flushed` to MUI's variant overrides. The inherited MUI prop types were not expanded here.
- Astro's Node prerender cannot load the package root's extensionless directory imports. The pilot uses a client-only React island and static browser rendering; no package files were changed.
- Per the user's decision, component parts must be grouped under parent components, not listed as separate documentation pages.

## Revamp and deliverables

- The repo is plain HTML, CSS, and JavaScript with no package manifest or build step. [`README.md`](../../README.md) and [`serve.py`](../../serve.py) describe the current setup.
- The component grid lists 40 entries. Button now links to `/components/button/`; other entries are marked Coming soon until their documentation pages are built.
- `inventory.csv` is not complete yet. The Storybook base is now settled, but the live component list and Figma variable exports are still missing. Candidate matches and source-only entries are listed in [`conflicts.md`](./conflicts.md); no item has been added or dropped.
- The Button page is grounded in the installed package declarations, Storybook stories, the inspected Figma Button frame, and the supplied variable exports. Exact token-to-Button assignments and several Figma-to-package mappings remain unresolved and are marked **MISSING** on the page.
