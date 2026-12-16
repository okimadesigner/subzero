# SubZero 2.0 docs revamp: project context

SubZero 2.0 is Axis Bank's design system. This repo is a revamp of its documentation site.
Goal: component documentation as good as or better than Carbon, Material, Apple HIG, Spectrum and Polaris.
Readers: designers and developers equally, slightly more developers for now.

## Sources
| Source | Where | Use it for |
| --- | --- | --- |
| Figma library | https://www.figma.com/design/9o1qfErgy23YgsDzoaXpw7/Subzero-V.2.0-Design-System?m=auto&node-id=1-292&t=ACM0lIzSPfu1jNrJ-1 (read with Figma MCP) | Variables, styles, component names, anatomy, variants, states |
| Live site | https://www.subzero.axis.bank.in/ | What is in production: colours, type, tokens, component list, existing guidance |
| Storybook 7.6 | https://storybook.axis.bank.in/v2/ (index: /v2/index.json) | Stories, examples, args. No MCP server. |
| React library | npm `@am92/react-design-system` (read `dist/**/*.d.ts`) | The only authority on props and types. We do not have its source. |
| Current revamp | https://subzero-ds.vercel.app/ and this repo | Look and shell to keep |

Facts observed on 16 Dec 2026 (re-check, do not assume):
- Live site: 35 components; CSS variables `--palette-*`, `--font-*`, `--shadows-*`; light, `[data-dark]`, `[data-highcontrast]`; font Lato; Remix Icon 4.6.0.
- Revamp: static HTML/CSS/JS with hash routes; `css/tokens.css` holds `--ds-*` tokens; 40 components listed, 64 claimed.
- Library 3.0.2: built on MUI 7; Button is `DsButton`, variants `contained`, `text`, `flushed`; `primary` and `secondary` are `color` values.

## Rules
1. Never invent a token, value, prop, variant, component name or usage rule. If a source does not give it, write `MISSING` and list it.
2. When sources disagree, show each value with its source and ask. Do not pick one silently.
3. Every code sample must import from the published package and type-check.
4. Use tokens, never raw hex or pixel values where a token exists.
5. Keep token and component names exactly as spelled in the source. Report suspected typos; do not fix them silently.
6. Inspect websites through the DOM and computed CSS. Do not take screenshots unless asked.
7. Work on a branch. Never push to the production branch or deploy to production without approval.
8. Never commit access tokens or other secrets.
9. State what you verified and how. Say what you could not check.
10. Plain English, short sentences, in both chat and docs copy.
