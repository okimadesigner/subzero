/* Build-time reader for /css/tokens.css (imported raw by Vite) (the single source of truth) and the Figma variable exports.
   Runs in Astro frontmatter only. Nothing here is hand-typed: names and values come from the files. */
import tokensCss from '../../../../css/tokens.css?raw';
import figmaLight from '../../../../docs/discovery/figma-variables/Colors-Subzero/Light mode.tokens.json';

export type Theme = 'light' | 'dark' | 'highcontrast';
export const THEMES: { id: Theme; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'highcontrast', label: 'High contrast' },
];

type Block = Record<string, string>;
let cache: Record<Theme, Block> | null = null;

function parseBlock(css: string, selector: string): Block {
  const start = css.indexOf(selector);
  if (start < 0) throw new Error(`tokens.css: selector not found: ${selector}`);
  const open = css.indexOf('{', start);
  const close = css.indexOf('\n}', open);
  const out: Block = {};
  for (const m of css.slice(open + 1, close).matchAll(/--(ds-[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

export function tokens(): Record<Theme, Block> {
  if (cache) return cache;
  const css = tokensCss;
  const light = parseBlock(css, ':root,[data-light]{');
  cache = { light, dark: { ...light, ...parseBlock(css, '[data-dark]{') }, highcontrast: { ...light, ...parseBlock(css, '[data-highcontrast]{') } };
  return cache;
}

export interface ColourToken { name: string; css: string; values: Record<Theme, string>; description?: string }
export interface ColourGroup { id: string; title: string; tokens: ColourToken[] }

const GROUPS: [string, string][] = [
  ['action', 'Action'], ['surface', 'Surface'], ['typo', 'Text'], ['icon', 'Icon'], ['stroke', 'Stroke'],
  ['support', 'Support'], ['neutral', 'Neutral'], ['state', 'State'], ['other', 'Overlay and loader'],
];

/* Figma path (typography.action-primary) to CSS name (typoActionPrimary). */
function figmaToCss(path: string): string {
  const parts = path.split('.').map((p, i) => (i === 0 && p === 'typography' ? 'typo' : p));
  if (parts[0] === 'neutral') return 'neutral' + parts[1].replace('neutral-', '');
  const camel = parts.join('-').replace(/-([a-z0-9])/gi, (_, c: string) => c.toUpperCase());
  return camel.charAt(0).toLowerCase() + camel.slice(1);
}

function figmaDescriptions(): Record<string, string> {
  const root = (figmaLight as { sz: { colour: Record<string, unknown> } }).sz.colour;
  const out: Record<string, string> = {};
  const walk = (node: Record<string, unknown>, path: string[]) => {
    for (const [key, value] of Object.entries(node)) {
      const v = value as Record<string, unknown>;
      if (v && typeof v === 'object' && '$value' in v) {
        if (typeof v.$description === 'string' && v.$description.trim()) out[figmaToCss([...path, key].join('.'))] = v.$description.trim();
      } else if (v && typeof v === 'object') walk(v, [...path, key]);
    }
  };
  walk(root, []);
  return out;
}

export function colourGroups(): ColourGroup[] {
  const t = tokens();
  const desc = figmaDescriptions();
  const names = Object.keys(t.light).filter((k) => k.startsWith('ds-colour-')).map((k) => k.replace('ds-colour-', ''));
  const groups = GROUPS.map(([id, title]) => ({ id, title, tokens: [] as ColourToken[] }));
  for (const name of names) {
    const g = groups.find((x) => x.id !== 'other' && name.startsWith(x.id)) ?? groups[groups.length - 1];
    const css = `--ds-colour-${name}`;
    g.tokens.push({ name, css, values: { light: t.light[`ds-colour-${name}`], dark: t.dark[`ds-colour-${name}`], highcontrast: t.highcontrast[`ds-colour-${name}`] }, description: desc[name] });
  }
  return groups.filter((g) => g.tokens.length);
}

export function scale(prefix: 'spacing' | 'radius'): { name: string; value: string }[] {
  const t = tokens().light;
  return Object.entries(t).filter(([k]) => k.startsWith(`ds-${prefix}-`)).map(([k, value]) => ({ name: k.replace(`ds-${prefix}-`, ''), value }));
}
