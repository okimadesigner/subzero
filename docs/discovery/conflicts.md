# Discovery conflicts

Status: scope and Button API decisions recorded. Do not add or drop components without approval.

## Component scope and counts

- The revamp says the library has 64 components and documents 40 entries. The component array in [`../../js/pages.js`](../../js/pages.js) contains 40 cards.
- The Figma file has component pages such as `✅ Button`, `✅ Amount Input Field`, `✅ Data Tables`, and `✅ Date Picker_New`. It also has separate pattern and content-guideline pages.
- The Storybook index has 60 docs entries: 36 under `Design System`, 20 under `Miscellaneous`, and 4 under `Charts`. It also has 189 story entries.
- The published package’s `Components` and `CompositeComponents` barrels export 146 names. These include primitives and component parts, not just page-level design-system components.
- The live site homepage loaded, but it did not expose a component inventory. Its counter was still rendered as `0+`.

The approved base is the 36 Storybook `Design System` docs. Cross-check those against Figma component pages and the live site. Group package sub-parts under their parent; do not create separate pages for them. `Miscellaneous` and `Charts` are later phases. The pilot is Button only.

Figma pages not directly represented by a `Design System` doc include `Add item`, `Amount Input Field`, `Bank Logos`, `Button Group`, `Cards`, `Content slider`, `Data Tables`, `List Row`, `Onboarding & coachmark`, `Scrim`, `Scrollbar`, `Segmented control`, `Side Navigation Bar`, `Virtual keyboard (desktop)`, and `Web Dialog`. `Progress tracker (old)` and `Progress tracker_New (mobile)` are not distinguished by the single Storybook `Progress Tracker` doc. Figma's `Loaders` page is under Patterns, not Components.

Storybook `Design System` docs with no direct Figma component-page match include `Digit Input`, `Pop up`, `Select`, `TextArea`, and `TextField Password`. Keep all of these visible as source-only candidates. Please approve additions or drops before documentation scope changes. The live list is still unavailable, so live-only items cannot yet be identified.

## Button variants, sizes, and states

- Figma’s Button page shows design variants `Primary`, `Secondary`, and `Flushed`; sizes `L`, `M`, and `S`; and states including `Default`, `Loader`, `Hover`, `Focus`, `Pressed`, and `Disabled`.
- Storybook has `Button Primary`, `Button Secondary`, `Button Flushed`, `Button Text Variant`, and `Button With Icon` stories. Its Button and Installation story pages currently show `Component not found` in the preview iframe.
- The revamp playground offers `primary`, `secondary`, and `tertiary` variants; `large`, `medium`, and `small` sizes; and only `default`, `pressed`, and `disabled` states. It also offers icon options.
- The user confirmed the published API: `variant` is `contained`, `text`, or `flushed`; `color` is `primary` or `secondary`. Do not change the library.
- In the published package, `DsButtonProps` extends MUI `ButtonProps`. Its declaration adds `flushed` to MUI's variant overrides.

| Figma design name | Code prop mapping | Status |
| --- | --- | --- |
| `Primary` | `color="primary"`; `variant` mapping is `MISSING` | Need a working Storybook example or a design-to-code mapping. |
| `Secondary` | `color="secondary"`; `variant` mapping is `MISSING` | Need a working Storybook example or a design-to-code mapping. |
| `Flushed` | `variant="flushed"` | Name and published variant match. |
| Storybook `Text Variant` | `variant="text"` | Figma design equivalent is `MISSING`. |

Figma `Loader` is a state, not a named design variant. Confirm its code equivalent during the type audit. Do not keep the revamp's `tertiary` control as a library variant; it is not in the approved Button API.

## Component names

Names differ across sources. Examples:

| Figma | Storybook | Revamp |
| --- | --- | --- |
| `Breadcrumb group` | `Breadcrumbs` | `Breadcrumb` |
| `Checkbox and multiselect` | `CheckBox` | `Checkbox` |
| `Date Picker_New` | `DatePicker` | `Date picker` |
| `Floating action button (FAB)` | `Fab` | No matching card |
| `Search` | `Search Bar` | `Search` |

Use Storybook `Design System` docs as the base display list. Show the exact Figma name beside it. Keep source spellings as-is; do not normalize differences silently.

## Token sources

The live site’s computed CSS exposes 314 `--ds-*`, 160 `--palette-*`, 43 `--font-*`, and 26 `--shadows-*` properties in light and high-contrast themes. Dark mode exposes 163 `--palette-*` properties. The local token file defines light, dark, and high-contrast modes using `data-light`, `data-dark`, and `data-highcontrast`.

The sampled values match between the live site and the local token file:

| Theme | `--ds-colour-actionPrimary` | `--ds-colour-surfaceBackground` | `--ds-colour-typoPrimary` |
| --- | --- | --- | --- |
| Light | `#97144D` | `#FFFFFF` | `#282828` |
| Dark | `#97144D` | `#282828` | `#F9F9F9` |
| High contrast | `#68EBB2` | `#282828` | `#FFFFFF` |

This is a sample, not a full token diff. The user selected the npm library types as the Button API authority. Figma values still come from the supplied variable exports once they are available; no Figma value is inferred here.
