import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectDir = resolve(scriptDir, '..');
const repoRoot = resolve(projectDir, '..');
const variablesDir = resolve(repoRoot, 'docs', 'discovery', 'figma-variables');
const generatedDir = resolve(projectDir, 'src', 'generated');
const publicDir = resolve(projectDir, 'public', 'components');

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

function getToken(root, path) {
  const token = path.split('.').reduce((value, part) => value?.[part], root);
  if (!token || !('$value' in token)) {
    throw new Error(`Missing Figma token: ${path}`);
  }
  return token;
}

function tokenValue(token) {
  return typeof token.$value === 'object' ? token.$value.hex : token.$value;
}

function colorToken(label, path, themes) {
  const values = {};
  for (const [theme, file] of Object.entries(themes)) {
    const root = file.sz.colour;
    const token = getToken(root, path);
    values[theme] = tokenValue(token);
  }
  return {
    label,
    path: `sz.colour.${path}`,
    values,
    description: getToken(themes.light.sz.colour, path).$description,
  };
}

function dimensionalTokens(root, prefix) {
  return Object.entries(root)
    .filter(([, token]) => token && typeof token === 'object' && '$value' in token)
    .map(([name, token]) => ({
      name,
      path: `${prefix}.${name}`,
      value: tokenValue(token),
    }));
}

function getButtonProps() {
  const configPath = resolve(projectDir, 'tsconfig.json');
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  if (config.error) {
    throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
  }
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, projectDir);
  const probePath = resolve(scriptDir, 'button-props.probe.ts');
  const program = ts.createProgram([probePath], {
    ...parsed.options,
    noEmit: true,
    skipLibCheck: true,
  });
  const probe = program.getSourceFile(probePath);
  if (!probe) throw new Error('Could not load the DsButton type probe.');
  const diagnostics = ts.getPreEmitDiagnostics(program, probe);
  if (diagnostics.length) {
    throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCurrentDirectory: ts.sys.getCurrentDirectory,
      getCanonicalFileName: (fileName) => fileName,
      getNewLine: () => ts.sys.newLine,
    }));
  }
  const alias = probe.statements.find(
    (statement) => ts.isTypeAliasDeclaration(statement) && statement.name.text === 'DsButtonPublicProps',
  );
  if (!alias || !ts.isTypeAliasDeclaration(alias)) {
    throw new Error('Could not resolve DsButton public props.');
  }
  const propsType = program.getTypeChecker().getTypeFromTypeNode(alias.type);
  const checker = program.getTypeChecker();
  const names = ['variant', 'color', 'size', 'disabled', 'loading', 'autoFocus', 'startIcon', 'endIcon', 'children'];
  return names.map((name) => {
    const prop = checker.getPropertiesOfType(propsType).find((item) => item.name === name);
    if (!prop) throw new Error(`DsButton is missing the expected ${name} prop.`);
    const location = prop.valueDeclaration ?? alias;
    return {
      name,
      optional: Boolean(prop.flags & ts.SymbolFlags.Optional),
      type: checker.typeToString(
        checker.getTypeOfSymbolAtLocation(prop, location),
        location,
        ts.TypeFormatFlags.NoTruncation,
      ),
    };
  });
}

const manifest = await readJson(resolve(projectDir, 'button.manifest.json'));
const themes = {
  light: await readJson(resolve(variablesDir, 'Colors-Subzero', 'Light mode.tokens.json')),
  dark: await readJson(resolve(variablesDir, 'Colors-Subzero', 'Dark mode.tokens.json')),
  highContrast: await readJson(resolve(variablesDir, 'Colors-Subzero', 'High Contrast Mode.tokens.json')),
};
const spacing = await readJson(resolve(variablesDir, 'Spacing-Subzero', 'Mode 1.tokens.json'));
const radius = await readJson(resolve(variablesDir, 'Corner-Radius-Subzero', 'Mode 1.tokens.json'));
const border = await readJson(resolve(variablesDir, 'Border', 'Mode 1.tokens.json'));

const colorPaths = [
  ['Action / primary', 'action.primary'],
  ['Action / secondary', 'action.secondary'],
  ['Typography / action-primary', 'typography.action-primary'],
  ['Typography / action-secondary', 'typography.action-secondary'],
  ['Typography / disabled', 'typography.disabled'],
  ['Icon / action-primary', 'icon.action-primary'],
  ['Icon / action-secondary', 'icon.action-secondary'],
  ['Icon / disabled', 'icon.disabled'],
  ['State / selected / primary-hover', 'state.selected.primary-hover'],
  ['State / selected / primary-pressed', 'state.selected.primary-pressed'],
  ['Stroke / default', 'stroke.default'],
  ['Stroke / hover', 'stroke.hover'],
  ['Stroke / disabled', 'stroke.disabled'],
  ['State / disabled / default', 'state.disabled.default'],
  ['State / disabled / surface', 'state.disabled.surface'],
];

const data = {
  manifest,
  props: getButtonProps(),
  colors: colorPaths.map(([label, path]) => colorToken(label, path, themes)),
  spacing: dimensionalTokens(spacing, 'spacing'),
  radius: dimensionalTokens(radius, 'radius'),
  border: dimensionalTokens(border.Width, 'border.Width'),
};

await mkdir(generatedDir, { recursive: true });
await mkdir(publicDir, { recursive: true });
await writeFile(
  resolve(generatedDir, 'button-data.json'),
  `${JSON.stringify(data, null, 2)}\n`,
);

const sections = [
  ['Overview', 'button-overview.mdx'],
  ['Design', 'button-design.mdx'],
  ['Code', 'button-code.mdx'],
  ['Accessibility', 'button-accessibility.mdx'],
];
const markdown = [
  '# Button',
  '',
  `Status: ${manifest.status}`,
  `Package: ${manifest.package}`,
  `Last synced: ${manifest.lastSynced}`,
  `Figma node: ${manifest.figmaNodeId}`,
  '',
  ...await Promise.all(sections.flatMap(async ([heading, file]) => [
    `## ${heading}`,
    '',
    await readFile(resolve(projectDir, 'src', 'content', file), 'utf8'),
    '',
  ])),
  '## Published props',
  '',
  '| Prop | Type | Optional |',
  '| --- | --- | --- |',
  ...data.props.map((prop) => `| \`${prop.name}\` | \`${prop.type}\` | ${prop.optional ? 'Yes' : 'No'} |`),
  '',
];
await writeFile(resolve(publicDir, 'button.md'), markdown.join('\n'));
