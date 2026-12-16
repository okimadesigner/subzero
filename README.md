# Subzero

**The home of Axis Bank's design system, built the way the system says to build.**

Subzero is the design system behind Axis Bank's digital products. This site is its front door: a scroll-driven story that opens on the Subzero mark, assembles a banking screen from foundations and components, and ends in the code beneath it. It is also a working argument for the system itself. If a page on this site can be calm, consistent and precise using only the tokens, then so can a product.

The root experience remains plain HTML, CSS and JavaScript with GSAP and ScrollTrigger. The Button documentation is a separate Astro build that renders the published React component and generates its API and token data from source files.

---

## The idea: the system, in layers

The Subzero mark is a stack of layers, and so is the product.

> Foundations become components. Components become a banking screen. The screen reveals the code beneath it.

The logo, the scroll animation and the inspector all tell that one story. Anything that did not help explain Subzero was removed.

**Character:** architectural, precise, premium, calm. Not sci-fi, not generic SaaS, not a typical banking microsite.

---

## What's inside

### Home: a scroll-driven hero
- **A layered 3D mark.** Eight stacked slices of the real Subzero path in CSS 3D, with translucent crimson, burgundy edges and one controlled highlight on the top slice. It reads as designed, not extruded.
- **A Pixel-class Android phone.** Thin uniform bezel, concentric corner radii, aluminium edge, right-side keys. The system UI (punch-hole camera, clock, Wi-Fi, cellular, battery, gesture pill) is a persistent layer above the app, never rebuilt or animated away.
- **A banking screen assembled from the system**, with a scoped theme switch beside the phone. Light, dark and high contrast change only the screen, with a transition, not the whole site.
- **Role entry points** for designers and developers, and a single clear Get started call to action.

### Foundations
Every value, named once. Colour, typography, spacing, corner radius, borders and elevation, all read live from the token file and ready to copy. Includes a colour explorer, a type scale that follows your text, a spacing ladder from deepfreeze to plasma, and live radius, border and elevation specimens.

### Components
The component grid lists 40 entries. Button links to its full documentation page, with a live package-backed playground and Overview, Design, Code and Accessibility tabs. Other entries are marked Coming soon.

### AI ready
Subzero is structured so people and AI tools build by the same rules. An animated loan-journey chat (thinking, loading, offer) shows what that looks like in a real banking flow, using the Subzero components themselves.

### Accessibility
Coverage, themes and languages, research and guidelines. High contrast is treated as an accessibility theme with verified contrast and visible focus, not just another palette.

### Content design
Clear words on every screen. Principles, voice, a tone explorer, India-specific rules (number formats, UK spelling, localisation), a word list and a roadmap. Example lines are marked illustrative.

### Get started
- **Designers:** the Figma library and Designer's Toolkit.
- **Developers:** the Storybook library and Developer's Toolkit.
- **Install guides** for Web (npm), Android (Gradle) and iOS (XCFramework): numbered steps, platform logos, and a one-click **Copy** button on every code block.

### Navigation and search
- A 64px top nav with hover-intent, one shared panel that morphs between menus, and a sliding highlight pill.
- Full keyboard support, Esc to close, and an accordion drawer on mobile.
- A command palette on <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> to jump anywhere.

---

## Design rationale

| Decision | Why |
| --- | --- |
| **One source of truth for style** | `css/tokens.css` is the only place colour, type, spacing, radius and elevation are defined. Every page reads from it, so three themes cost nothing extra. |
| **One source of truth for words** | All copy lives in `js/data.js`. Copy changes never touch layout code. |
| **One typeface** | Lato, in a restrained scale. Hierarchy comes from size and weight, not from mixing families. |
| **Restraint over decoration** | If an element does not explain Subzero, it is gone. The result reads calmer and more premium. |
| **Honest content** | Nothing illustrative is presented as fact. Placeholder figures and links are labelled as such. |
| **Headlines that state, not instruct** | No "hover here" or "scroll to see". The page shows the system; it does not coach the visitor. |
| **Real logo, always** | The Subzero mark and wordmark keep their exact geometry. The Axis "A" appears only inside the phone's app bar. |

## Quality bar

- **Performance:** animation uses transform and opacity only, aimed at 60fps on mid-range Android.
- **Accessibility:** text contrast of 4.5:1 or better, visible focus, keyboard, touch and mouse all supported.
- **Reduced motion:** a full alternative path. The hero is understandable with animation off, and there is a skip control.
- **Responsive:** consistent gutters from phones to large desktops, with a dedicated mobile mode and a mobile pin no longer than 1.3 viewports.
- **Themes:** light, dark and high contrast across every page.

## Structure

```
index.html        page shell and routes
css/              tokens first, then one stylesheet per area
js/               data.js (copy), hero/stage (scroll story), pages, nav, start, content
fonts/            Lato, self-hosted
v/                short looping previews used on the home page
```

## Status

A design and interaction prototype. Figma, Storybook and GitHub destinations, and any route marked as a placeholder, are stand-ins until the real links are supplied. Illustrative figures and code in the inspector must be mapped to production before publication.
