---
name: subzero-foundations
disable-model-invocation: true
description: Build and verify tokens, type styles and component names
---
Read `docs/discovery/` and my answers first. If a conflict is still open, ask.

1. Create one token source file (W3C design tokens JSON) covering colour, typography, spacing, radius, elevation, border and motion, for light, dark and high-contrast. Record where each value came from.
2. Generate the site's CSS variables from that file with a script.
3. Write a comparison script: for every token, Figma value, live value, current revamp value. Output `docs/discovery/token-diff.md` with counts of match, mismatch and missing.
4. Do the same for component names.
5. Check text and background contrast in all three themes by calculation.

Done means: the script runs clean or every mismatch is listed for my decision. Do not eyeball values.
