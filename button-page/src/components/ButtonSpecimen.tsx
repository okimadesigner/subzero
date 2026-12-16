import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { DsButton, DsButtonGroup, DsCssBaseline, getTheme } from '@am92/react-design-system';
import { ThemeProvider, useColorScheme } from '@mui/material/styles';
import { useEffect } from 'react';

export type SpecimenKind =
  | 'hero'
  | 'variants'
  | 'groups'
  | 'emphasis'
  | 'states'
  | 'anatomy-container'
  | 'anatomy-group'
  | 'anatomy-text'
  | 'best-practices';

export interface PracticePair {
  slug: string;
  do: readonly [string, string];
  dont: readonly [string, string];
}

function ThemeSync() {
  const { setColorScheme } = useColorScheme();
  useEffect(() => {
    const read = (value?: string) => {
      const scheme = value ?? (document.documentElement.hasAttribute('data-dark')
        ? 'dark'
        : document.documentElement.hasAttribute('data-highcontrast') ? 'highcontrast' : 'light');
      setColorScheme(scheme === 'dark' ? 'dark' : scheme === 'highcontrast' ? 'highContrast' : 'light');
    };
    read();
    const onTheme = (event: Event) => {
      if (event instanceof CustomEvent && typeof event.detail === 'string') read(event.detail);
    };
    document.addEventListener('sz:theme', onTheme);
    return () => document.removeEventListener('sz:theme', onTheme);
  }, [setColorScheme]);
  return null;
}

const ArrowLine = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
const ArrowFill = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg>
);

const noop = (event: { preventDefault: () => void }) => event.preventDefault();

function Cell({ title, children, wide }: { title: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={`bp-cell${wide ? ' bp-cell--wide' : ''}`}>
      <div className="bp-cell__stage">{children}</div>
      <p className="bp-cell__title">{title}</p>
    </div>
  );
}

function Hero() {
  return (
    <div className="bp-art" aria-hidden="true" inert>
      <div className="bp-art__row">
        <DsButton variant="contained" color="primary" size="medium">Primary</DsButton>
        <DsButton variant="contained" color="secondary" size="medium">Secondary</DsButton>
      </div>
      <div className="bp-art__row bp-art__row--bar">
        <DsButton variant="flushed" color="primary" size="medium" fullWidth>Flushed</DsButton>
      </div>
      <div className="bp-art__row">
        <DsButton variant="text" size="medium">Text button</DsButton>
        <DsButton variant="contained" color="primary" size="small" endIcon={<ArrowLine />}>Next</DsButton>
      </div>
    </div>
  );
}

function Variants() {
  return (
    <div className="bp-cells">
      <Cell title="Primary"><DsButton variant="contained" color="primary" size="medium">Continue</DsButton></Cell>
      <Cell title="Secondary"><DsButton variant="contained" color="secondary" size="medium">Cancel</DsButton></Cell>
      <Cell title="Flushed"><DsButton variant="flushed" color="primary" size="medium" fullWidth>Pay now</DsButton></Cell>
      <Cell title="Text"><DsButton variant="text" size="small">Learn more</DsButton></Cell>
    </div>
  );
}

function Groups() {
  return (
    <div className="bp-cells bp-cells--3">
      <Cell title="Mobile: with padding around the group">
        <div className="bp-pad"><DsButtonGroup size="medium" fullWidth>
          <DsButton variant="contained" color="secondary" size="medium">Close</DsButton>
          <DsButton variant="contained" color="primary" size="medium">Continue</DsButton>
        </DsButtonGroup></div>
      </Cell>
      <Cell title="Web: no clickable area around the group">
        <DsButtonGroup size="medium" noPadding>
          <DsButton variant="contained" color="secondary" size="medium">Close</DsButton>
          <DsButton variant="contained" color="primary" size="medium">Continue</DsButton>
        </DsButtonGroup>
      </Cell>
      <Cell title="Text button group">
        <DsButtonGroup size="small" noPadding>
          <DsButton variant="text" size="small">Dismiss</DsButton>
          <DsButton variant="text" size="small">View</DsButton>
        </DsButtonGroup>
      </Cell>
    </div>
  );
}

function Emphasis() {
  const tiers: [string, string, ReactNode][] = [
    ['High', 'Primary. One per screen.', <DsButton key="p" variant="contained" color="primary" size="medium">Primary</DsButton>],
    ['Medium', 'Secondary. Less important actions.', <DsButton key="s" variant="contained" color="secondary" size="medium">Secondary</DsButton>],
    ['Low', 'Text button. Many actions or navigation.', <DsButton key="t" variant="text" size="medium">Text button</DsButton>],
  ];
  return (
    <ol className="bp-tiers">
      {tiers.map(([level, text, node], i) => (
        <li key={level} className="bp-tier" style={{ '--w': `${100 - i * 12}%` } as CSSProperties}>
          <div className="bp-tier__label"><b>{level} emphasis</b><span>{text}</span></div>
          <div className="bp-tier__demo">{node}</div>
        </li>
      ))}
    </ol>
  );
}

function States() {
  const cols: [string, Record<string, unknown>][] = [
    ['Default', {}],
    ['Progress', { loading: true }],
    ['Disabled', { disabled: true }],
  ];
  const rows: [string, 'primary' | 'secondary', 'contained' | 'flushed'][] = [
    ['Primary', 'primary', 'contained'],
    ['Secondary', 'secondary', 'contained'],
    ['Flushed', 'primary', 'flushed'],
  ];
  return (
    <div className="bp-matrix-wrap" role="region" aria-label="Button states" tabIndex={0}>
      <table className="bp-matrix">
        <thead>
          <tr><th scope="col"><span className="bp-vh">Variant</span></th>{cols.map(([c]) => <th key={c} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(([name, color, variant]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {cols.map(([c, props]) => (
                <td key={c}>
                  <DsButton variant={variant} color={color} size="medium" onClick={noop} aria-label={c === 'Progress' ? `${name}, loading` : undefined} {...props}>{name}</DsButton>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="bp-matrix__note">Hover, pressed and focus are live. Move the pointer over a button, press it, or Tab to it.</p>
    </div>
  );
}

interface Marker { ref: RefObject<HTMLElement | null>; side: 'top' | 'bottom'; label: string }

function Anatomy({ title, children, markers, wrapRef }: { title: string; children: ReactNode; markers: Marker[]; wrapRef: RefObject<HTMLDivElement | null> }) {
  const [pos, setPos] = useState<{ x: number; y: number; y2: number; side: 'top' | 'bottom' }[]>([]);
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const measure = () => {
      const base = wrap.getBoundingClientRect();
      setPos(markers.map((m) => {
        const r = m.ref.current?.getBoundingClientRect();
        if (!r) return { x: 0, y: 0, y2: 0, side: m.side };
        const x = r.left - base.left + r.width / 2;
        return m.side === 'top'
          ? { x, y: r.top - base.top, y2: 8, side: m.side }
          : { x, y: r.bottom - base.top - 6, y2: base.height - 14, side: m.side };
      }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [markers, wrapRef]);

  return (
    <div className="bp-anat" role="group" aria-label={title}>
      <div className="bp-anat__stage" ref={wrapRef}>
        <div className="bp-anat__demo" aria-hidden="true" inert>{children}</div>
        {pos.map((p, i) => (
          <span key={i} className="bp-anat__mk" style={{ left: p.x }} aria-hidden="true">
            <span
              className="bp-anat__line"
              style={{ top: Math.min(p.y, p.y2), height: Math.abs(p.y2 - p.y) }}
            />
            <span className="bp-anat__dot" style={{ top: p.y - 3 }} />
            <span className="bp-anat__num" style={{ top: p.side === 'top' ? 0 : undefined, bottom: p.side === 'bottom' ? 0 : undefined }}>{i + 1}</span>
          </span>
        ))}
      </div>
      <ol className="bp-anat__list">{markers.map((m) => <li key={m.label}>{m.label}</li>)}</ol>
    </div>
  );
}

function AnatomyContainer() {
  const wrap = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLElement>(null);
  const text = useRef<HTMLElement>(null);
  const icon = useRef<HTMLElement>(null);
  const markers = useMemo<Marker[]>(() => [
    { ref: box, side: 'top', label: 'Container' },
    { ref: text, side: 'bottom', label: 'Text label' },
    { ref: icon, side: 'bottom', label: 'Icon (optional)' },
  ], []);
  return (
    <Anatomy title="Anatomy of a container button" markers={markers} wrapRef={wrap}>
      <span ref={box}>
        <DsButton variant="contained" color="primary" size="large" tabIndex={-1} endIcon={<span ref={icon} style={{ display: 'inline-flex' }}><ArrowLine /></span>}>
          <span ref={text}>Continue</span>
        </DsButton>
      </span>
    </Anatomy>
  );
}

function AnatomyGroup() {
  const wrap = useRef<HTMLDivElement>(null);
  const one = useRef<HTMLElement>(null);
  const group = useRef<HTMLElement>(null);
  const markers = useMemo<Marker[]>(() => [
    { ref: one, side: 'bottom', label: 'Button' },
    { ref: group, side: 'top', label: 'Button group' },
  ], []);
  return (
    <Anatomy title="Anatomy of a button group" markers={markers} wrapRef={wrap}>
      <span ref={group}>
        <DsButtonGroup size="large" noPadding>
          <span ref={one}><DsButton variant="contained" color="secondary" size="large" tabIndex={-1}>Close</DsButton></span>
          <DsButton variant="contained" color="primary" size="large" tabIndex={-1}>Continue</DsButton>
        </DsButtonGroup>
      </span>
    </Anatomy>
  );
}

function AnatomyText() {
  const wrap = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLElement>(null);
  const lead = useRef<HTMLElement>(null);
  const trail = useRef<HTMLElement>(null);
  const markers = useMemo<Marker[]>(() => [
    { ref: text, side: 'bottom', label: 'Text label' },
    { ref: lead, side: 'top', label: 'Leading icon' },
    { ref: trail, side: 'top', label: 'Trailing icon' },
  ], []);
  return (
    <Anatomy title="Anatomy of a text button" markers={markers} wrapRef={wrap}>
      <DsButton
        variant="text"
        size="medium"
        tabIndex={-1}
        startIcon={<span ref={lead} style={{ display: 'inline-flex' }}><ArrowLine /></span>}
        endIcon={<span ref={trail} style={{ display: 'inline-flex' }}><ArrowLine /></span>}
      >
        <span ref={text}>Read more</span>
      </DsButton>
    </Anatomy>
  );
}

function Practice({ slug, side }: { slug: string; side: 'do' | 'dont' }) {
  const good = side === 'do';
  const P = { variant: 'contained', color: 'primary', size: 'medium' } as const;
  const S = { variant: 'contained', color: 'secondary', size: 'medium' } as const;
  switch (slug) {
    case 'minimal-text':
      return <div className="bp-narrow"><DsButton {...P}>{good ? 'Continue' : 'Continue to review your application details'}</DsButton></div>;
    case 'justify':
      return good
        ? <DsButton {...P}>Download statement</DsButton>
        : <DsButton {...P} sx={{ width: 96, minWidth: 0, justifyContent: 'flex-start', overflow: 'hidden', whiteSpace: 'nowrap' }}>Download statement</DsButton>;
    case 'icon-right':
      return good ? <DsButton {...P} endIcon={<ArrowLine />}>Continue</DsButton> : <DsButton {...P} startIcon={<ArrowLine />}>Continue</DsButton>;
    case 'line-icons':
      return good ? <DsButton {...P} endIcon={<ArrowLine />}>Continue</DsButton> : <DsButton {...P} endIcon={<ArrowFill />}>Continue</DsButton>;
    case 'align':
      return (
        <div className={`bp-foot ${good ? 'bp-foot--right' : 'bp-foot--left'}`}>
          <span className="bp-foot__bar" aria-hidden="true" /><span className="bp-foot__bar bp-foot__bar--short" aria-hidden="true" />
          <div className="bp-foot__actions"><DsButton {...P} size="small">Continue</DsButton></div>
        </div>
      );
    case 'pair':
      return (
        <DsButtonGroup size="medium" noPadding>
          <DsButton {...(good ? S : P)}>Cancel</DsButton>
          <DsButton {...P}>Continue</DsButton>
        </DsButtonGroup>
      );
    case 'equal-width':
      return (
        <DsButtonGroup size="medium" noPadding>
          <DsButton {...S} sx={good ? undefined : { minWidth: 72 }}>Close</DsButton>
          <DsButton {...P} sx={good ? undefined : { minWidth: 168 }}>Continue</DsButton>
        </DsButtonGroup>
      );
    default:
      return null;
  }
}

function BestPractices({ pairs }: { pairs: PracticePair[] }) {
  return (
    <div className="bp-pairs">
      {pairs.map((pair) => (
        <div className="bp-pair" key={pair.slug}>
          {(['do', 'dont'] as const).map((side) => (
            <figure key={side} className={side === 'do' ? 'bp-do' : 'bp-dont'}>
              <div className="bp-pair__stage" inert><Practice slug={pair.slug} side={side} /></div>
              <figcaption>
                <b><span className="bp-vh">{side === 'do' ? 'Do: ' : 'Don’t: '}</span>{pair[side][0]}</b>
                <span>{pair[side][1]}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function ButtonSpecimen({ kind, pairs }: { kind: SpecimenKind; pairs?: PracticePair[] }) {
  const theme = useMemo(() => getTheme(), []);
  return (
    <ThemeProvider theme={theme} defaultMode="light">
      <DsCssBaseline enableColorScheme />
      <ThemeSync />
      {kind === 'hero' && <Hero />}
      {kind === 'variants' && <Variants />}
      {kind === 'groups' && <Groups />}
      {kind === 'emphasis' && <Emphasis />}
      {kind === 'states' && <States />}
      {kind === 'anatomy-container' && <AnatomyContainer />}
      {kind === 'anatomy-group' && <AnatomyGroup />}
      {kind === 'anatomy-text' && <AnatomyText />}
      {kind === 'best-practices' && pairs && <BestPractices pairs={pairs} />}
    </ThemeProvider>
  );
}
