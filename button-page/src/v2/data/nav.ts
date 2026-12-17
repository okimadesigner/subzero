/* v2 information architecture. Routes not yet rebuilt in v2 point at their v1 page so no link is dead. */
export const FIGMA_URL = 'https://www.figma.com/design/9o1qfErgy23YgsDzoaXpw7/Subzero-V.2.0-Design-System';
export const STORYBOOK_URL = 'https://storybook.axis.bank.in/v2/';
export const NPM_URL = 'https://www.npmjs.com/package/@am92/react-design-system';
export const PACKAGE_VERSION = '3.0.2';
export const COMPONENT_COUNT = 36;

export interface NavLink { label: string; href: string; note?: string; external?: boolean }
export interface NavMenu {
  id: string;
  label: string;
  href: string;
  intro: string;
  links: NavLink[];
  more?: NavLink[];
  feature: { eyebrow: string; title: string; href: string; art: 'colour' | 'button' | 'content' | 'a11y' | 'resources' };
  filter?: boolean;
}

/* The 36 Storybook "Design System" docs (storybook.axis.bank.in/v2/index.json, read 16 Dec 2026), spelled as Storybook spells them. */
export const COMPONENTS: string[] = ['Accordion', 'AppBar', 'Avatar', 'Badge', 'Bottom Navigation', 'Bottom Sheet', 'Breadcrumbs', 'Button', 'Carousel', 'CheckBox', 'Chip', 'DatePicker', 'Dialog', 'Digit Input', 'Divider', 'Fab', 'File Uploader', 'Header', 'Link', 'Loader', 'Menu', 'Pop up', 'Progress Tracker', 'Radio', 'Search Bar', 'Select', 'Slider', 'Switch', 'Tabs', 'Tag', 'TextArea', 'TextField', 'TextField Password', 'Toast', 'Toggle', 'Tooltip'];
export const DOCUMENTED: Record<string, string> = { Button: '/components/button/' };

export const START: NavLink = { label: 'Get started', href: '/#/start' };

export const MENUS: NavMenu[] = [
  {
    id: 'foundations', label: 'Foundations', href: '/#/foundations',
    intro: 'Colour, type, spacing, radius, border and elevation. Every value is named once, as a token.',
    links: [
      { label: 'Colour', href: '/v2/foundations/colour/', note: '61 tokens, three themes' },
      { label: 'Typography', href: '/#/foundations/type', note: 'Lato, one family' },
      { label: 'Spacing', href: '/#/foundations/spacing', note: 'zero to plasma' },
    ],
    more: [
      { label: 'Corner radius', href: '/#/foundations/radius' },
      { label: 'Border', href: '/#/foundations/border' },
      { label: 'Elevation', href: '/#/foundations/elevation' },
    ],
    feature: { eyebrow: 'Foundation', title: 'Colour that holds in every theme', href: '/v2/foundations/colour/', art: 'colour' },
  },
  {
    id: 'components', label: 'Components', href: '/#/components', filter: true,
    intro: `${COMPONENT_COUNT} components in the React library, with design specs in Figma.`,
    links: [
      { label: 'Actions', href: '/#/components/actions' },
      { label: 'Inputs', href: '/#/components/inputs' },
      { label: 'Navigation', href: '/#/components/navigation' },
    ],
    more: [
      { label: 'Feedback', href: '/#/components/feedback' },
      { label: 'Data display', href: '/#/components/data' },
      { label: `Browse all ${COMPONENT_COUNT}`, href: '/#/components' },
    ],
    feature: { eyebrow: 'Fully documented', title: 'Button', href: '/components/button/', art: 'button' },
  },
  {
    id: 'content', label: 'Content', href: '/#/content',
    intro: 'Clear, simple and kind. The rules for every word on an Axis Bank screen.',
    links: [
      { label: 'Overview', href: '/#/content', note: 'Principles, voice and tone' },
      { label: 'Word list', href: '/#/content/words', note: 'Preferred words and spellings' },
    ],
    feature: { eyebrow: 'Content design', title: 'Words are a layer too', href: '/#/content', art: 'content' },
  },
  {
    id: 'accessibility', label: 'Accessibility', href: '/#/accessibility',
    intro: 'Three themes, three text sizes and guidance for building for every customer.',
    links: [
      { label: 'Overview', href: '/#/accessibility' },
      { label: 'Coverage', href: '/#/accessibility/coverage' },
      { label: 'Themes', href: '/#/accessibility/themes' },
    ],
    more: [
      { label: 'Research', href: '/#/accessibility/research' },
      { label: 'Guidelines', href: '/#/accessibility/guidelines' },
    ],
    feature: { eyebrow: 'Accessibility', title: 'Checked in light, dark and high contrast', href: '/#/accessibility/themes', art: 'a11y' },
  },
  {
    id: 'resources', label: 'Resources', href: '/#/releases',
    intro: 'Releases, AI readiness, contribution and the source files.',
    links: [
      { label: 'Releases', href: '/#/releases' },
      { label: 'AI readiness', href: '/#/home/ai' },
      { label: 'Contribute', href: '/#/contribute' },
    ],
    more: [
      { label: 'Figma library', href: FIGMA_URL, external: true },
      { label: 'Storybook', href: STORYBOOK_URL, external: true },
      { label: 'npm package', href: NPM_URL, external: true },
    ],
    feature: { eyebrow: `Version ${PACKAGE_VERSION}`, title: 'Install from npm', href: '/#/start/web', art: 'resources' },
  },
];

export const FOOTER: { title: string; links: NavLink[] }[] = [
  { title: 'Foundations', links: [MENUS[0].links[0], MENUS[0].links[1], MENUS[0].links[2], ...(MENUS[0].more ?? [])] },
  { title: 'Build', links: [{ label: 'Components', href: '/#/components' }, { label: 'Button', href: '/components/button/' }, { label: 'Content design', href: '/#/content' }, { label: 'Accessibility', href: '/#/accessibility' }] },
  { title: 'Start', links: [{ label: 'Designers', href: '/#/start/designers' }, { label: 'Developers', href: '/#/start/developers' }, { label: 'Web', href: '/#/start/web' }, { label: 'Android', href: '/#/start/android' }, { label: 'iOS', href: '/#/start/ios' }] },
  { title: 'Resources', links: [{ label: 'Releases', href: '/#/releases' }, { label: 'Contribute', href: '/#/contribute' }, { label: 'Figma library', href: FIGMA_URL, external: true }, { label: 'Storybook', href: STORYBOOK_URL, external: true }, { label: 'npm', href: NPM_URL, external: true }] },
];
