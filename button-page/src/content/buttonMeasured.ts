// Measured on 2026-12-16 from the rendered package (@am92/react-design-system 3.0.2)
// using computed CSS in Chromium. Ratio = WCAG 2.x relative-luminance contrast of text on its fill.
// Hover, pressed and focus were not recorded: the computed values were not stable across runs.

export type ContrastRow = {
  variant: string;
  fg: [string, string, string]; // light, dark, high contrast
  bg: [string, string, string];
  ratio: [number, number, number];
};

export const contrastRows: ContrastRow[] = [
  { variant: 'Contained, primary', fg: ['#FFFFFF', '#FFFFFF', '#282828'], bg: ['#97144D', '#97144D', '#68EBB2'], ratio: [8.32, 8.32, 9.91] },
  { variant: 'Contained, secondary', fg: ['#97144D', '#FFFFFF', '#68EBB2'], bg: ['#F9F9F9', '#404040', '#282828'], ratio: [7.91, 10.37, 9.91] },
  { variant: 'Flushed', fg: ['#282828', '#FFFFFF', '#FFFFFF'], bg: ['#FFFFFF', '#282828', '#000000'], ratio: [14.74, 14.74, 21] },
  { variant: 'Text button', fg: ['#282828', '#FFFFFF', '#FFFFFF'], bg: ['#FFFFFF', '#282828', '#000000'], ratio: [14.74, 14.74, 21] },
];

export const disabledRow = {
  fg: ['#FFFFFF', '#FFFFFF', '#282828'],
  bg: ['#B4B4B4', '#9D9D9D', '#9D9D9D'],
  ratio: [2.07, 2.71, 5.44],
};

export const measuredSizes = [
  ['Contained, medium', '48 px high'],
  ['Contained, medium, inside a group', '50 px high'],
  ['Text button', '28 px high'],
] as const;

export const propRows = [
  { name: 'variant', type: "'contained' | 'text' | 'flushed' | 'outlined'", def: "'contained'", note: 'Visual style. Figma documents contained, text and flushed. outlined comes from MUI and is not in Figma.', source: 'package' },
  { name: 'color', type: "'primary' | 'secondary' | 'inherit' | 'success' | 'error' | 'info' | 'warning'", def: "'primary'", note: 'Emphasis colour. Only primary and secondary are documented in Figma.', source: 'package' },
  { name: 'size', type: "'small' | 'medium' | 'large'", def: "'small'", note: 'Button height. Note the default is small, not medium.', source: 'package' },
  { name: 'disabled', type: 'boolean', def: 'false', note: 'Stops all interaction and dims the button.', source: 'package' },
  { name: 'loading', type: 'boolean | null', def: 'undefined', note: 'Shows the three-dot loader and blocks clicks. Add an aria-label: the loading button has no accessible name.', source: 'package' },
  { name: 'startIcon', type: 'ReactNode', def: 'undefined', note: 'Icon before the label.', source: 'package' },
  { name: 'endIcon', type: 'ReactNode', def: 'undefined', note: 'Icon after the label.', source: 'package' },
  { name: 'autoFocus', type: 'boolean', def: 'false', note: 'Focus the button when it mounts.', source: 'package' },
  { name: 'children', type: 'ReactNode', def: 'undefined', note: 'The label. Keep it to 2–3 words.', source: 'package' },
  { name: 'fullWidth', type: 'boolean', def: 'false', note: 'Stretch to the width of the container.', source: 'MUI ButtonProps' },
  { name: 'href', type: 'string', def: 'undefined', note: 'Renders an anchor. MISSING: SubZero guidance on link vs button.', source: 'MUI ButtonProps' },
  { name: 'onClick', type: 'MouseEventHandler', def: 'undefined', note: 'Runs on click, Enter and Space.', source: 'MUI ButtonProps' },
] as const;
