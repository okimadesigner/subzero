# Button page benchmark

Reviewed 16 Dec 2026. This is a guidance benchmark, not a component API source.
The published SubZero package types remain the authority for React props.

## What other systems do

| System | Guidance used |
| --- | --- |
| Carbon | Buttons trigger actions, not navigation. Labels say what the action does. It recommends one primary action per screen and a live, controllable demo. [Button guidelines](https://carbondesignsystem.com/building-blocks/core/components/button/guidelines) |
| Material 3 | Button styles communicate emphasis. Filled buttons are prominent, while text buttons are lower emphasis. Labels should be brief, and optional icons should support the action. [Button guidelines](https://m3.material.io/components/buttons/guidelines) |
| Apple HIG | A button combines style, content, and role. Its label or symbol should make its purpose clear. Apple recommends a 44 by 44 pt hit region. [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) |
| Adobe Spectrum | Buttons support a visible label and optional icon, plus mouse, keyboard, and touch interaction. Its React Spectrum v3 docs also distinguish disabled and pending behavior. [Button, React Spectrum v3](https://react-spectrum.adobe.com/v3/Button.html) |

## What this page will do better

- Keep the Button example live and render `DsButton` from the published package.
- Generate the displayed React example from the same variant, color, size, state, icon, and label settings as the live preview.
- Show Figma names beside code props. Mark mappings and behavior as `MISSING` when the available sources do not define them.
- Show Figma token names and values from the supplied exports instead of inventing values.
- Keep theme and page text-size controls separate from the Button `size` prop. The source does not define whether text scaling changes a Button label, so that behavior stays `MISSING`.
- Make tabs linkable, label controls, preserve keyboard focus, and verify the page at 360 px.

## Limits

The public Button type extends MUI `ButtonProps`; it adds the `flushed` variant. The Figma page lists Primary, Secondary, and Flushed design variants, but the mapping from Primary and Secondary to package props is not established by the sources inspected so far. The page will display that mapping as `MISSING`.

The previous Storybook Button preview was unavailable during discovery. Story names are not enough to claim that all examples or states match.
