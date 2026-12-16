import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  DsButton,
  DsCssBaseline,
  DsPaper,
  getTheme,
} from '@am92/react-design-system';
import { ThemeProvider, useColorScheme } from '@mui/material/styles';

type Scheme = 'light' | 'dark' | 'highContrast';
type Variant = 'contained' | 'text' | 'flushed';
type ButtonColor = 'primary' | 'secondary';
type ButtonSize = 'small' | 'medium' | 'large';
type ButtonState = 'default' | 'loader' | 'hover' | 'focus' | 'pressed' | 'disabled';
type IconPosition = 'none' | 'leading' | 'trailing';
type CopyScale = 'regular' | 'large' | 'largest';

interface PlaygroundSettings {
  variant: Variant;
  color: ButtonColor;
  size: ButtonSize;
  state: ButtonState;
  icon: IconPosition;
  label: string;
}

const variants: Variant[] = ['contained', 'text', 'flushed'];
const colors: ButtonColor[] = ['primary', 'secondary'];
const sizes: ButtonSize[] = ['small', 'medium', 'large'];
const states: ButtonState[] = ['default', 'loader', 'hover', 'focus', 'pressed', 'disabled'];
const iconPositions: IconPosition[] = ['none', 'leading', 'trailing'];
const scales: { value: CopyScale; label: string }[] = [
  { value: 'regular', label: 'Aa' },
  { value: 'large', label: 'Aa+' },
  { value: 'largest', label: 'Aa++' },
];

function escapeJsxText(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('{', '&#123;')
    .replaceAll('}', '&#125;');
}

function buildButtonCode(settings: PlaygroundSettings) {
  const props = [
    `variant="${settings.variant}"`,
    `color="${settings.color}"`,
    `size="${settings.size}"`,
  ];
  if (settings.icon === 'leading') props.push('startIcon={<span aria-hidden="true">←</span>}');
  if (settings.icon === 'trailing') props.push('endIcon={<span aria-hidden="true">→</span>}');
  if (settings.state === 'loader') props.push('loading');
  if (settings.state === 'focus') props.push('autoFocus');
  if (settings.state === 'disabled') props.push('disabled');

  const note = settings.state === 'hover' || settings.state === 'pressed'
    ? `  // ${settings.state === 'hover' ? 'Hover' : 'Pressed'} is shown by pointer interaction; no explicit DsButton prop is documented.`
    : null;
  return [
    "import { DsButton } from '@am92/react-design-system';",
    '',
    'export function ButtonExample() {',
    ...(note ? [note] : []),
    '  return (',
    `    <DsButton ${props.join('\n      ')}>`,
    `      ${escapeJsxText(settings.label)}`,
    '    </DsButton>',
    '  );',
    '}',
  ].filter(Boolean).join('\n');
}

function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="button-playground__field">
      <legend>{label}</legend>
      <div className="button-playground__segments" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function TextScaleControl({
  value,
  onChange,
}: {
  value: CopyScale;
  onChange: (value: CopyScale) => void;
}) {
  return (
    <fieldset className="button-playground__field">
      <legend>Documentation text size</legend>
      <div className="button-playground__segments" role="group" aria-label="Documentation text size">
        {scales.map((scale) => (
          <button
            key={scale.value}
            type="button"
            aria-label={`Set documentation text size to ${scale.label}`}
            aria-pressed={scale.value === value}
            onClick={() => onChange(scale.value)}
          >
            {scale.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ThemeSync() {
  const { setColorScheme } = useColorScheme();
  useEffect(() => {
    const applyScheme = (scheme: string) => {
      const next: Scheme = scheme === 'dark' ? 'dark' : scheme === 'highcontrast' ? 'highContrast' : 'light';
      setColorScheme(next);
    };
    applyScheme(document.documentElement.hasAttribute('data-dark')
      ? 'dark'
      : document.documentElement.hasAttribute('data-highcontrast')
        ? 'highcontrast'
        : 'light');
    const sync = (event: Event) => {
      if (event instanceof CustomEvent && typeof event.detail === 'string') applyScheme(event.detail);
    };
    document.addEventListener('sz:theme', sync);
    return () => document.removeEventListener('sz:theme', sync);
  }, [setColorScheme]);
  return null;
}

function PlaygroundContent() {
  const [settings, setSettings] = useState<PlaygroundSettings>({
    variant: 'contained',
    color: 'primary',
    size: 'medium',
    state: 'default',
    icon: 'none',
    label: 'Continue',
  });
  const [copyScale, setCopyScale] = useState<CopyScale>('regular');
  const [codeTab, setCodeTab] = useState<'react' | 'tokens'>('react');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [dimensions, setDimensions] = useState('Measuring Button…');
  const code = useMemo(() => buildButtonCode(settings), [settings]);

  useEffect(() => {
    const root = document.documentElement;
    const previousScale = root.getAttribute('data-button-copy-scale');
    root.setAttribute('data-button-copy-scale', copyScale);
    return () => {
      if (previousScale) root.setAttribute('data-button-copy-scale', previousScale);
      else root.removeAttribute('data-button-copy-scale');
    };
  }, [copyScale]);

  const update = <K extends keyof PlaygroundSettings>(key: K, value: PlaygroundSettings[K]) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  useLayoutEffect(() => {
    const button = buttonRef.current;
    if (!button) return;
    const measure = () => setDimensions(`${button.offsetWidth} × ${button.offsetHeight} px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(button);
    return () => observer.disconnect();
  }, [settings]);

  useEffect(() => {
    if (settings.state === 'focus') buttonRef.current?.focus();
  }, [settings.state]);

  const icon = <span aria-hidden="true">←</span>;

  return (
      <div className="button-playground">
        <header className="button-playground__heading">
          <div>
            <p className="button-page__eyebrow">Interactive example</p>
            <h2>Button playground</h2>
          </div>
          <TextScaleControl
            value={copyScale}
            onChange={setCopyScale}
          />
        </header>
        <div className="button-playground__layout">
          <DsPaper className="button-playground__controls" variant="outlined">
            <h3>Button settings</h3>
            <SegmentedControl
              label="Variant"
              value={settings.variant}
              options={variants}
              onChange={(value) => update('variant', value)}
            />
            <SegmentedControl
              label="Color"
              value={settings.color}
              options={colors}
              onChange={(value) => update('color', value)}
            />
            <SegmentedControl
              label="Size"
              value={settings.size}
              options={sizes}
              onChange={(value) => update('size', value)}
            />
            <SegmentedControl
              label="State"
              value={settings.state}
              options={states}
              onChange={(value) => update('state', value)}
            />
            <SegmentedControl
              label="Icon"
              value={settings.icon}
              options={iconPositions}
              onChange={(value) => update('icon', value)}
            />
            <label className="button-playground__label">
              Label
              <input
                type="text"
                value={settings.label}
                onChange={(event) => update('label', event.currentTarget.value)}
              />
            </label>
          </DsPaper>

          <div className="button-playground__output">
            <DsPaper className="button-playground__preview" variant="outlined">
              <p className="button-page__eyebrow">
                Button / {settings.variant} / {settings.size}
              </p>
              <div className="button-playground__canvas">
                <DsButton
                  ref={buttonRef}
                  variant={settings.variant}
                  color={settings.color}
                  size={settings.size}
                  loading={settings.state === 'loader'}
                  disabled={settings.state === 'disabled'}
                  autoFocus={settings.state === 'focus'}
                  startIcon={settings.icon === 'leading' ? icon : undefined}
                  endIcon={settings.icon === 'trailing' ? <span aria-hidden="true">→</span> : undefined}
                  data-testid="button-preview"
                >
                  {settings.label}
                </DsButton>
                <output className="button-playground__dimensions" aria-live="polite">
                  Size readout: {dimensions}
                </output>
              </div>
              {(settings.state === 'hover' || settings.state === 'pressed') && (
                <p className="button-playground__hint" role="status">
                  {settings.state === 'hover'
                    ? 'Move the pointer over the Button to inspect its real hover treatment.'
                    : 'Press and hold the Button to inspect its real pressed treatment.'}
                </p>
              )}
            </DsPaper>

            <DsPaper className="button-playground__code" variant="outlined">
              <div className="button-playground__code-tabs" role="tablist" aria-label="Output type">
                <button
                  id="button-react-tab"
                  type="button"
                  role="tab"
                  aria-selected={codeTab === 'react'}
                  aria-controls="button-react-panel"
                  onClick={() => setCodeTab('react')}
                >
                  React
                </button>
                <button
                  id="button-tokens-tab"
                  type="button"
                  role="tab"
                  aria-selected={codeTab === 'tokens'}
                  aria-controls="button-tokens-panel"
                  onClick={() => setCodeTab('tokens')}
                >
                  Tokens
                </button>
              </div>
              {codeTab === 'react' ? (
                <pre id="button-react-panel" role="tabpanel" aria-labelledby="button-react-tab" tabIndex={0}><code>{code}</code></pre>
              ) : (
                <div id="button-tokens-panel" role="tabpanel" aria-labelledby="button-tokens-tab">
                  <p>Button token assignments are <strong>MISSING</strong>.</p>
                  <p>Available Figma variables are listed in the Design tab. No token is inferred from the selected props.</p>
                </div>
              )}
            </DsPaper>
          </div>
        </div>
    </div>
  );
}

export default function ButtonPlayground() {
  const theme = useMemo(() => getTheme(), []);
  return (
    <ThemeProvider theme={theme} defaultMode="light">
      <DsCssBaseline enableColorScheme />
      <ThemeSync />
      <PlaygroundContent />
    </ThemeProvider>
  );
}
