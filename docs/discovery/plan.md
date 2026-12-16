# Discovery plan

## Recommendation

Use Astro with MDX for documentation pages and React islands for interactive examples. Keep the current home page as the entry point and preserve its visual design during migration.

Astro is approved for the Button pilot only. Do not build the full page until the small proof below passes and the user reviews the source gaps.

## Options

| Option | Benefits | Trade-offs |
| --- | --- | --- |
| Astro with MDX and React islands | Fits a content-heavy docs site. MDX can hold reviewed guidance, while React islands can render examples from the published React library. Static pages can keep the current site lightweight. | Adds a build step and framework dependencies. Real examples still need a working theme/provider setup and type checks. |
| Next.js | A single React application can support richer interactive examples, routing, and shared client state. | Requires a larger migration from the current HTML/CSS/JS shell. Server rendering is not needed for mostly static reference pages. |
| Stay static | Preserves the current shell and avoids introducing a framework. It is the smallest change. | MDX, generated props tables, component examples, and validation would need custom tooling. Scaling and keeping generated content consistent would take more maintenance. |

Astro is the best fit if the approved pages are mostly reference content with isolated interactive examples. If the playground needs shared state across many components or a fully React-driven app, compare Next.js again before choosing.

## Runtime compatibility

The pilot pins Astro to 6.4.8 and `@astrojs/react` to 6.0.6 because the installed Node.js is 22.17.1. Astro 7.5.2 requires Node.js `>=22.23.4`; upgrade the runtime to at least 22.23.4 before moving the pilot to Astro 7. Astro 6 requires Vite 7, so the pilot pins Vite to 7.3.8 rather than allowing npm to select Vite 8.

## Button pilot proof

Keep the current home page and hash URLs working. Add only a small Button pilot route and use `DsButton` from the published package.

The pilot must prove all four checks:

1. `DsButton` renders with the SubZero theme in both the Astro dev server and production build.
2. Theme and text-size switching updates every live example on the page.
3. The displayed playground code matches the rendered Button props.
4. It deploys to a Vercel preview, never production.

If any check fails, stop and compare the approach with Next.js before doing more work.

The repository-root `vercel.json` keeps the pilot's install, build, and output settings in the branch. The existing Vercel project's production branch is `main`; push `docs-pilot` and verify the resulting deployment is labeled Preview.

The published package root uses extensionless directory imports that Node cannot load during Astro prerender. The Button island is client-only so Astro can build static output without changing the library; verify the rendered page in both dev and production browsers.

## After the proof

1. Review the Button design-name-to-code-prop mapping. Keep Figma names visible beside code props. List unmatched variants as gaps.
2. Obtain the Figma Variables JSON and the live component list. Record every collection, mode, variable count, and alias. Ask the user to confirm the export is complete.
3. Compare each of the 36 Storybook `Design System` docs with Figma and the live site. List components found in only one or two sources. Ask before adding or dropping any.
4. Group package sub-parts under their parent component. Keep `Miscellaneous` and `Charts` out of this phase.
5. Only after approval, build the full Button page and use it as the template for other approved components.

## Questions to settle

- Which source defines the component scope and canonical component name?
- Should docs cover all 146 package exports, the 36 Storybook `Design System` docs, Figma component pages, or an approved subset?
- Which Button variants, sizes, and states are supported?
- Can you provide the Figma Variables JSON export and the current live component list?
- Is Astro acceptable if examples require React islands, or do you prefer a React-only site?
