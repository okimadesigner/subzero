/* =====================================================================
   EDIT HERE. All content that is not code lives in this file.
   - INVOICES: dummy data for the Axis Bank "All Invoices" screen.
     Names are neutral placeholders (the supplied screenshot used real
     people and a fictional character).
   - XRAY: the one map behind the inspection lens (see the block near the end).
   - LINKS: internal routes for cards and buttons.
   ===================================================================== */
window.SZ = window.SZ || {};

SZ.LINKS = {
  getStarted: '#/start',
  components: '#/components',
  figmaCommunity: '#/start/designers',
  storybook: '/components/button/'
};

/* ---------- Hero copy ----------
   headline is authored in lines: each line is one masked reveal.
   headlineAlternates are stored for A/B use; the page renders `headline`.
 */
SZ.COPY = {
  eyebrow: ['SUBZERO', 'AXIS BANK DESIGN SYSTEM'],
  headline: ['One system.', 'Design to code.', 'Built for <em>Axis Bank.</em>'],
  headlineAlternates: [
    ['One system.', 'Every Axis Bank', 'product, in sync.'],
    ['Ship Axis Bank products faster,', 'without losing consistency.'],
    ['Faster to build.', 'Consistent at scale.']
  ],
  sub: 'Tokens, components and guidelines for every Axis Bank product, ready for designers, developers and AI tools alike.',
  ctaPrimary: 'Get started',
  ctaSecondary: 'Explore components'
};

/* ---------- Section dots on the home page (dots.js) ----------
   Labels navigate this page, so they differ from the top-nav labels. Ids that do not exist are skipped. */
SZ.DOTS = [
  { id: 'hero', label: 'Intro' },
  { id: 'fnd', label: 'Building blocks' },
  { id: 'write', label: 'Voice' },
  { id: 'ai', label: 'AI-ready' },
  { id: 'who', label: 'Impact' },
  { id: 'news', label: 'What’s new' }
];

/* ---------- Hero 2 copy (?hero=2) ----------
 */
SZ.COPY2 = {
  headline: ['Change it once.', 'It changes everywhere.'],
  sub: 'Tokens, components and guidelines, defined once and applied across every Axis Bank product.',
  switchLabel: 'Switch theme',
  cue: 'Scroll',
  themeCurrent: 'Current',
  wallLabel: 'The Axis Bank All Invoices screen, repeated across a wall of tiles in light, dark and high contrast, built with Subzero',
  dc: { tag: 'Invoice card', codeTitle: 'Markup', codeNote: 'As rendered by this page' },
  ax: { label: 'Focus ring contrast', rule: 'WCAG non-text: 3 : 1', pass: 'Passes AA', fail: 'Below AA' }
};

/* ---------- Navigation ----------
   Routes marked '#/…' are placeholders until the real Subzero routes are supplied.
   '#foundations', '#components', '#content', '#accessibility' and '#resources' exist on this page. */
SZ.NAV = {
  brand: 'Subzero home',
  search: { label: 'Search', hint: '⌘K', hintAlt: 'Ctrl K' },
  items: [
    { id: 'start', label: 'Get started', href: '#/start' },
    { id: 'foundations', label: 'Foundations', menu: {
      label: 'Tokens', cols: 2,
      links: [
        { t: 'Colour', d: 'Action, support and neutral', href: '#/foundations/colour' },
        { t: 'Corner radius', d: 'Zero to pill', href: '#/foundations/radius' },
        { t: 'Typography', d: 'Lato, sizes and line heights', href: '#/foundations/type' },
        { t: 'Border', d: 'Stroke widths', href: '#/foundations/border' },
        { t: 'Spacing', d: 'Zero to plasma', href: '#/foundations/spacing' },
        { t: 'Elevation', d: '0 to 24dp', href: '#/foundations/elevation' }
      ],
      feature: { tag: 'Overview', t: 'All foundations on one page', d: 'Every token you can name, find and copy.', href: '#/foundations' }
    } },
    { id: 'components', label: 'Components', menu: {
      label: 'Browse by type', cols: 2,
      links: [
        { t: 'Actions', d: 'Button, chip, link', href: '#/components/actions' },
        { t: 'Feedback', d: 'Toast, dialog, bottom sheet', href: '#/components/feedback' },
        { t: 'Inputs', d: 'Input field, amount input, switch', href: '#/components/inputs' },
        { t: 'Data display', d: 'Cards, list row, tag', href: '#/components/data' },
        { t: 'Navigation', d: 'App bar, tabs, bottom navigation', href: '#/components/navigation' },
        { t: 'Button', d: 'Explore design, code, and accessibility guidance', href: '/components/button/' }
      ],
      feature: { tag: 'All components', t: 'Every building block', d: 'Browse component details, variants and examples.', href: '#/components' }
    } },
    { id: 'content', label: 'Content', href: '#/content', badge: 'New' },
    { id: 'releases', label: 'Releases', href: '#/releases' },
    { id: 'accessibility', label: 'Accessibility', menu: {
      cols: 1,
      links: [
        { t: 'Practices', d: 'Guidance for accessible experiences', href: '#/accessibility/coverage' },
        { t: 'Themes and languages', d: 'Light, dark, high contrast, text size', href: '#/accessibility/themes' },
        { t: 'Patterns', d: 'Practical accessibility patterns', href: '#/accessibility/research' },
        { t: 'Guidelines', d: 'Rules for design and code', href: '#/accessibility/guidelines' }
      ]
    } },
    { id: 'resources', label: 'Resources', menu: {
      cols: 1,
      links: [
        { t: 'Designer setup', d: 'Figma library setup guide', href: '#/start/designers' },
        { t: 'Developer guide', d: 'Install steps and the Button example', href: '#/start/developers' },
        { t: 'Release notes', d: 'Every update, by platform', href: '#/releases' },
        { t: 'Contribute', d: 'Propose a component or report an issue', href: '#/contribute' }
      ]
    } }
  ]
};

SZ.INVOICES = [
  { name: 'Neha Joshi',  amount: '₹60,000.00', no: 'INV/FY23/KKP/NJ/115', status: 'overdue',   statusLabel: 'Overdue by 10 days', tag: 'TAX-RCM', date: '31/12/2023', due: '31/12/2023', reminder: true },
  { name: 'Rohan Mehta', amount: '₹60,000.00', no: 'INV/FY23/KKP/RM/114', status: 'writtenOff', statusLabel: 'Written off', tag: 'TAX-RCM', date: '01/02/2023', due: '01/02/2023' },
  { name: 'Arjun Nair',  amount: '₹60,000.00', no: 'INV/FY23/KKP/AN/113', status: 'paid',      statusLabel: 'Paid',        tag: 'TAX-RCM', date: '12/12/2023', due: '12/12/2023' },
  { name: 'Kavya Iyer',  amount: '₹60,000.00', no: 'INV/FY23/KKP/KI/112', status: 'cancelled', statusLabel: 'Cancelled',   tag: 'BOS',     date: '01/12/2023', due: '01/12/2023' },
  { name: 'Sameer Khan', amount: '₹60,000.00', no: 'INV/FY23/KKP/SK/111', status: 'paid',      statusLabel: 'Paid',        tag: 'TAX-RCM', date: '01/12/2023', due: '01/12/2023' }
];

/* =====================================================================
   X-RAY: one map feeds the data attributes on every element of the rendered
   screen (screen.js → SZ.xa), the lens labels and the inspector panel.
   - Token names (t) and type-style names (y) are real names from tokens.css.
     Values are read live from the computed tokens, so they follow the theme.
   - Component names (c), variants (v), accessible text (a) and code (k) are
     ILLUSTRATIVE until mapped to real Storybook names. Edit them here.
   Fields: s short lens label · c component · v variant · t tokens · y type style
           st state · a accessible name/state · k code · kind (styling hook)
           pad spacing tokens drawn as redlines · nav = reachable in Inspect mode
   Functions receive { inv, i } for invoice-driven elements.
   ===================================================================== */
(function () {
  const SYS = 'Android system font (not a Subzero style)';
  const STAT = {
    paid:       { v: 'Paid',        t: ['--ds-colour-supportPositiveNeutral', '--ds-colour-supportPositive'] },
    writtenOff: { v: 'Written off', t: ['--ds-colour-supportTypicalNeutral', '--ds-colour-supportTypical'] },
    cancelled:  { v: 'Cancelled',   t: ['--ds-colour-supportNegativeNeutral', '--ds-colour-supportNegative'] },
    overdue:    { v: 'Overdue',     t: ['--ds-colour-supportNegativeNeutral', '--ds-colour-supportNegative'] }
  };
  const txt = (s, c, y, t, extra) => Object.assign({ s: y, c, y, t, kind: 'text' }, extra || {});
  const ico = (c, name, t, extra) => Object.assign({ s: name, c, v: name, t, y: '—', kind: 'icon' }, extra || {});
  SZ.XRAY = {
    ui: {
      title: 'Inspector', eyebrow: 'X-RAY · SAME STRUCTURE AS THE SCREEN',
      idle: 'Move across the screen to see its structure. The lens reads the real elements: tokens, type styles and spacing.',
      idleTouch: 'Drag the lens across the screen. Tap a component for its details.',
      cue: 'Drag to inspect', footer: 'Component details · tokens · spacing',
      inspect: 'Inspect', inspectHelp: 'Arrow keys move between components. Esc exits.',
      viewCode: 'View code', listTitle: 'All inspectable components',
      rows: { comp: 'Component', variant: 'Variant', token: 'Tokens', type: 'Type style', state: 'State', a11y: 'Accessible name / state', code: 'Code' },
      close: 'Close inspector'
    },
    els: {
      /* ----- system layer ----- */
      'sys-status': { s: 'StatusBar', c: 'SystemStatusBar', v: 'Light content on the app bar', t: ['--ds-colour-typoOnSurface'], y: SYS, st: 'Always visible', a: 'Not exposed: owned by the OS', k: '/* Android system UI, not part of the app */', kind: 'box', nav: true },
      'sys-time': { s: 'Clock', c: 'SystemClock', t: ['--ds-colour-typoOnSurface'], y: SYS, a: 'Not exposed: owned by the OS', k: '/* OS clock */', kind: 'text' },
      'sys-wifi': ico('SystemIcon', 'Wi-Fi', ['--ds-colour-typoOnSurface'], { a: 'Not exposed: owned by the OS', k: '/* OS icon */' }),
      'sys-cell': ico('SystemIcon', 'Cellular', ['--ds-colour-typoOnSurface'], { a: 'Not exposed: owned by the OS', k: '/* OS icon */' }),
      'sys-battery': ico('SystemIcon', 'Battery', ['--ds-colour-typoOnSurface'], { a: 'Not exposed: owned by the OS', k: '/* OS icon */' }),
      'sys-cam': { s: 'Camera', c: 'Camera cut-out', v: 'Hardware', t: [], y: '—', a: 'Not applicable', k: '/* hardware */', kind: 'box' },
      'sys-nav': { s: 'NavBar', c: 'SystemNavigationBar', v: 'Gesture', t: ['--ds-colour-surfacePrimary'], y: '—', a: 'Not exposed: owned by the OS', k: '/* Android gesture area */', kind: 'box' },
      'sys-handle': { s: 'GestureBar', c: 'GestureHandle', v: 'Gesture', t: ['--ds-colour-typoPrimary'], y: '—', a: 'Not exposed: owned by the OS', k: '/* OS gesture handle */', kind: 'box' },
      /* ----- app bar ----- */
      'app-top': { s: 'AppBar', c: 'AppBar', v: 'Primary', t: ['--ds-colour-actionPrimary', '--ds-colour-typoOnSurface'], y: '—', st: 'Default', a: 'Banner: Invoicing and beyond', k: '<AppBar color="primary" />', kind: 'box', nav: true },
      'app-brandbg': { s: 'BrandTab', c: 'AppBar brand tab', v: 'Primary', t: ['--ds-colour-actionPrimary'], y: '—', a: 'Decorative', k: '<AppBar.Brand />', kind: 'box' },
      'app-axis': { s: 'Axis A', c: 'BrandMark', v: 'Axis A, app bar only', t: ['--ds-colour-typoOnSurface'], y: '—', a: 'Axis Bank (logo)', k: '<AxisMark />', kind: 'icon' },
      'app-bar': { s: 'AppBarBody', c: 'AppBar content', v: 'On surface', t: ['--ds-colour-surfacePrimary'], y: '—', a: '—', k: '<AppBar.Content />', kind: 'box' },
      'app-product': txt('ProductName', 'ProductName', 'supportBlackProductName', ['--ds-colour-typoActionPrimary'], { v: 'Italic, uppercase', a: 'Invoicing and beyond', k: '<Typography variant="supportBlackProductName" />' }),
      'app-avatar': ico('IconButton', 'account-circle-fill', ['--ds-colour-typoTertiary'], { a: 'Account', k: '<IconButton aria-label="Account" />' }),
      'app-menu': ico('IconButton', 'menu-line', ['--ds-colour-typoPrimary'], { a: 'Menu', k: '<IconButton aria-label="Menu" />' }),
      /* ----- title bar ----- */
      'app-title': { s: 'TitleBar', c: 'PageHeader', v: 'With back and settings', t: ['--ds-colour-surfacePrimary', '--ds-elevation-2', '--ds-spacing-bitterCold'], y: '—', st: 'Default', a: 'Heading: All Invoices', k: '<PageHeader title="All Invoices" />', kind: 'box', nav: true },
      'title-back': ico('IconButton', 'arrow-left-line', ['--ds-colour-typoPrimary'], { a: 'Back', k: '<IconButton aria-label="Back" />' }),
      'title-text': txt('Title', 'Typography', 'headingBoldSmall', ['--ds-colour-typoPrimary'], { v: 'Heading', a: 'Heading level 1: All Invoices', k: '<Typography variant="headingBoldSmall" />' }),
      'title-settings': ico('IconButton', 'settings-3-line', ['--ds-colour-typoPrimary'], { a: 'Settings', k: '<IconButton aria-label="Settings" />' }),
      /* ----- invoice card ----- */
      'card': { s: 'InvoiceCard', c: 'InvoiceCard', kind: 'box', nav: true,
        v: x => x.inv.reminder ? 'Overdue with reminder' : 'Default', y: '—',
        t: ['--ds-colour-surfacePrimary', '--ds-colour-strokeDefault', '--ds-spacing-bitterCold', '--ds-spacing-mild'],
        st: x => x.inv.statusLabel, a: x => `${x.inv.name}, ${x.inv.amount}, ${x.inv.statusLabel}`,
        k: x => `<InvoiceCard invoice={invoices[${x.i}]} />` },
      'card-name': txt('Name', 'Typography', 'bodyBoldMedium', ['--ds-colour-typoPrimary'], { v: 'Body bold', a: x => x.inv.name, k: '<Typography variant="bodyBoldMedium">{name}</Typography>' }),
      'card-amount': txt('Amount', 'Typography', 'bodyBoldMedium', ['--ds-colour-typoPrimary'], { v: 'Body bold', a: x => x.inv.amount, k: '<Typography variant="bodyBoldMedium">{amount}</Typography>' }),
      'card-no': txt('InvoiceNo', 'Typography', 'bodyRegularMedium', ['--ds-colour-typoPrimary'], { v: 'Body regular', a: x => 'Invoice ' + x.inv.no, k: '<Typography variant="bodyRegularMedium">{invoiceNo}</Typography>' }),
      'chip': { c: 'StatusChip', kind: 'chip', y: 'supportRegularMetadata',
        s: x => 'Chip · ' + STAT[x.inv.status].v, v: x => STAT[x.inv.status].v, t: x => STAT[x.inv.status].t.concat(['--ds-radius-quickFreeze']),
        st: x => x.inv.statusLabel, a: x => 'Status: ' + x.inv.statusLabel, k: x => `<StatusChip status="${x.inv.status}" />` },
      'tag': { s: 'Tag', c: 'Tag', v: 'Neutral', kind: 'chip', y: 'supportRegularMetadata', t: ['--ds-colour-neutral1', '--ds-colour-typoPrimary', '--ds-radius-quickFreeze'], a: x => 'Tag: ' + x.inv.tag, k: x => `<Tag label="${x.inv.tag}" />` },
      'card-date': txt('Date', 'Typography', 'bodyRegularMedium', ['--ds-colour-typoTertiary'], { v: 'Body regular, tertiary', a: x => 'Invoice date ' + x.inv.date, k: '<Typography variant="bodyRegularMedium" color="tertiary" />' }),
      'card-due': txt('Due', 'Typography', 'bodyRegularMedium', ['--ds-colour-typoTertiary'], { v: 'Body regular, tertiary', a: x => 'Due ' + x.inv.due, k: '<Typography variant="bodyRegularMedium" color="tertiary" />' }),
      /* ----- reminder banner ----- */
      'rem': { s: 'Reminder', c: 'ReminderBanner', v: 'Warning', kind: 'box', nav: true, y: '—', t: ['--ds-colour-supportWarningNeutral', '--ds-radius-glacial', '--ds-spacing-bitterCold'], st: 'Overdue', a: 'Overdue. Send reminder, button', k: '<ReminderBanner onSend={sendReminder} />' },
      'rem-od': txt('Overdue', 'Typography', 'bodyRegularMedium', ['--ds-colour-supportNegative'], { v: 'Body regular, negative', a: 'Overdue', k: '<Typography variant="bodyRegularMedium" color="negative" />' }),
      'rem-send': txt('SendReminder', 'TextButton', 'supportBoldTextButton', ['--ds-colour-typoActionSecondary'], { v: 'Text, uppercase', a: 'Send reminder, button', k: '<TextButton startIcon={<BellIcon />}>Send reminder</TextButton>' }),
      'rem-icon': ico('Icon', 'notification-3-line', ['--ds-colour-typoActionSecondary'], { a: 'Decorative', k: '<BellIcon />' }),
      /* ----- add button ----- */
      'fab': { s: 'Fab', c: 'Fab', v: 'Secondary, 56', kind: 'fab', nav: true, y: '—', t: ['--ds-colour-actionSecondary', '--ds-colour-typoOnSurface', '--ds-elevation-6'], st: 'Default', a: 'Add invoice, button', k: '<Fab color="secondary" aria-label="Add invoice" />' },
      'fab-icon': ico('Icon', 'add-line', ['--ds-colour-typoOnSurface'], { a: 'Decorative', k: '<AddIcon />' })
    }
  };
})();

/* =====================================================================
   CONTENT DESIGN: everything on the #/content page.
   Source: "Content Design System 2.0 · phase-wise deliveries and guidelines".
   - Rules, tables and the roadmap are taken from that document.
   - `ex` lines (examples in the tone explorer) are ILLUSTRATIVE and written for this page.
   - Where the source document contradicts itself, the choice made is listed in `notes`.
   ===================================================================== */
SZ.CONTENT = {
  hero: {
    crumb: 'Content',
    h1: ['Clear words', 'on every screen'],
    lead: 'Our content design system helps every team write the same way: simple, trustworthy and purposeful.',
    nav: [['Principles', 'principles', 'c-principles'], ['Voice', 'voice', 'c-voice'], ['Tone', 'tone', 'c-tone'], ['India rules', 'india', 'c-india'], ['Words', 'words', 'c-words'], ['Audit skill', 'skill', 'c-skill'], ['Roadmap', 'roadmap', 'c-roadmap']]
  },
  principles: {
    n: '01', title: 'Principles', lead: 'Four ideas sit behind every message we write.',
    items: [
      { t: 'Write clearly and concisely', do: 'Users only glance at copy, so we write clear, concise sentences.', dont: 'Too much information raises the effort, and people leave the journey.' },
      { t: 'Write for all reading levels', do: 'We write simply, like an 8th grader, and speak to the user directly with “you” and “your”.', dont: 'We avoid marketing language, slang, jargon, industry terms and standard UX language.' },
      { t: 'Convey essential information', do: 'We give users what they need to carry on without interruption.', dont: 'We skip information that is not relevant to the task.' },
      { t: 'Stay consistent', do: 'Tone, voice and guidelines stay the same across every product.', dont: 'We do not let each team invent its own way of writing.' }
    ]
  },
  voice: {
    n: '02', title: 'Voice', lead: 'In banking, voice and tone are part of the brand. They build trust and help us explain money clearly.',
    traits: [
      { t: 'Simple', d: 'Financial decisions can be big ones. We keep conversations warm, engaging and easy to follow, so every platform feels friendly and accessible.' },
      { t: 'Trustworthy', d: 'We speak in a real, honest way and stay transparent. Whether we inform, help or guide, our voice stays clear and authentic.' },
      { t: 'Purposeful', d: 'We give the information and help that truly matter, so every interaction is valuable and matches what the customer needs.' }
    ],
    grammarTitle: 'Grammar we bend for our users',
    grammar: ['Write in the present tense.', 'Use active voice.', 'Leave out “the”, “a” and “an” in headings.', 'Do not use metaphors, idioms or phrases.', 'Do not overuse “please” and “sorry”.']
  },
  tone: {
    n: '03', title: 'Tone explorer', lead: 'Tone changes with the moment and with the person. It also differs for a new and an existing user.',
    users: [['new', 'New user'], ['existing', 'Existing user']],
    labels: { moments: 'Moments', emotion: 'Emotional range', tone: 'Tone', write: 'How to write', ex: 'Example', exNote: 'Content rule', note: 'These patterns help product designers write for all users, not one specific group.' },
    moments: [
      { id: 'onboarding', t: 'Onboarding',
        new: { emotion: 'Curious, cautious, confused, hopeful, overwhelmed', tone: 'Welcoming, simple, confidence-building', write: ['Short steps (1–2 lines)', 'Avoid jargon', 'Explain “why” for every detail you ask', 'Use verbs first (“Add PAN”)'], ex: 'Add your PAN to start. We use it to verify who you are.' },
        existing: { emotion: 'Impatient, goal-focused, expecting continuity', tone: 'Direct, respectful of time', write: ['Skip introductions', 'Keep instructions minimal', 'Show progress (“2 steps left”)'], ex: 'Add your PAN. 2 steps left.' } },
      { id: 'login', t: 'Login',
        new: { emotion: 'Doubtful, unsure about safety', tone: 'Reassuring and clear', write: ['Short steps (1–2 lines)', 'Avoid jargon', 'Explain “why” for every detail you ask', 'Use verbs first (“Add PAN”)'], ex: 'Enter your mobile number. We will send a one-time password to this number only.' },
        existing: { emotion: 'Impatient, goal-focused, expecting continuity', tone: 'Direct, respectful of time', write: ['Skip introductions', 'Keep instructions minimal', 'Show progress (“2 steps left”)'], ex: 'Log in with your mPIN.' } },
      { id: 'loader', t: 'Loader and waiting screens',
        new: { emotion: 'Anxious, afraid of errors', tone: 'Calming and guiding', write: ['Use human reassurance (“We are verifying your details”)', 'Avoid jokes', 'Give a timeframe if possible'], ex: 'We are verifying your details. This takes about 30 s.' },
        existing: { emotion: 'Impatient', tone: 'Neutral, time-aware', write: ['State what is happening', 'Keep it short (“Almost done”)'], ex: 'Almost done' } },
      { id: 'help', t: 'Help and feedback',
        new: { emotion: 'Lost, hesitant, afraid to make mistakes', tone: 'Supportive, friendly', write: ['Offer clear ways to reach for help', 'Use plain words', 'No technical terms'], ex: 'Need a hand? Chat with us or call. We are here to help.' },
        existing: { emotion: 'Seeking confirmation, slight frustration', tone: 'Empathetic, solution-focused', write: ['Keep answers to the point', 'Link to action (“Try again”, “Update details”)'], ex: 'Your KYC needs one more step. Update details' } },
      { id: 'warning', t: 'Warning messages',
        new: { emotion: 'Alarmed, confused', tone: 'Supportive, friendly', write: ['Offer clear ways to reach for help', 'Use plain words', 'No technical terms'], ex: 'This payment is more than your daily limit. Pay a smaller amount, or call us to raise your limit.' },
        existing: { emotion: 'Alert, wants a quick fix', tone: 'Direct and corrective', write: ['Clear consequence', 'Clear action', 'No moral tone'], ex: 'Your card expires on 31/12/2026. Update it to avoid failed payments.' } },
      { id: 'info', t: 'Information messages',
        new: { emotion: 'Curious, unsure', tone: 'Clear and educational', write: ['Use everyday language', 'Keep one fact per message'], ex: 'An FD is money you keep with the bank for a fixed time, and it earns interest.' },
        existing: { emotion: 'Seeking clarity', tone: 'Neutral and factual', write: ['Straight to the point', 'Highlight important numbers (₹, %)'], ex: 'Your FD earns 7.1% yearly. It matures on 12/03/2027.' } },
      { id: 'error', t: 'Error messages',
        new: { emotion: 'Stressed, embarrassed, stuck', tone: 'Soft, non-blaming', write: ['Say what went wrong, simply', 'Give a fix', 'No technical words'], ex: 'We could not send ₹5,000. Check your balance and try again.' },
        existing: { emotion: 'Irritated, in a hurry', tone: 'Straightforward, solution-first', write: ['Focus on the next step', 'Keep text minimal'], ex: 'Payment failed. Try again.' } },
      { id: 'notifications', t: 'Notifications',
        new: { emotion: 'Curious, cautious', tone: 'Friendly and concise', write: ['Start with the benefit', 'Keep it one line'], ex: 'Save time: pay your bills from one place.' },
        existing: { emotion: 'Routine, selective attention', tone: 'Value-first', write: ['Highlight why it matters', 'Remove fluff'], ex: 'Your credit card bill of ₹12,400 is due on 5 Dec.' } },
      { id: 'labels', t: 'Labels (form fields and buttons)',
        new: { emotion: 'Confused, seeking clarity', tone: 'Literal and simple', write: ['Use the most common Indian terms (Mobile number, PAN)', 'Avoid abbreviations'], ex: 'Mobile number' },
        existing: { emotion: 'Familiar, skimming', tone: 'Precise', write: ['Use short, verb-first CTAs (“Add PAN”, “View details”)'], ex: 'View details' } },
      { id: 'empty', t: 'Empty states',
        new: { emotion: 'Unsure, confused', tone: 'Guiding, encouraging', write: ['Tell them what to do', 'Keep sentences short'], ex: 'No payees yet. Add your first payee to send money.' },
        existing: { emotion: 'Neutral, exploring', tone: 'Helpful and instructive', write: ['Provide 1 action point', 'Avoid philosophical lines'], ex: 'No payees yet. Add payee' } },
      { id: 'modal', t: 'Modal dialogues',
        new: { emotion: 'Curious but overwhelmed', tone: 'Simplified and benefit-first', write: ['Start with why it matters', 'Use bullet-style phrasing'], ex: 'Turn on autopay to:\n• Never miss a due date\n• Pay without opening the app' },
        existing: { emotion: 'Quick decision-maker', tone: 'Crisp, high-value', write: ['Highlight the key benefit', 'Add 1 clear action (“Continue”)'], ex: 'Never miss a due date. Continue' } },
      { id: 'success', t: 'Task completion (success screens)',
        new: { emotion: 'Relief, confidence, happiness', tone: 'Positive and reassuring', write: ['Acknowledge the user (“Well done”)', 'State what is done', 'Show what is next'], ex: 'Well done! Your account is open. Next, set your mPIN.' },
        existing: { emotion: 'Quick confirmation, moving on', tone: 'Short and affirming', write: ['Keep copy short (“Done”)', 'Add an optional next action'], ex: 'Done. View receipt' } },
      { id: 'otp', t: 'OTP flow',
        new: { emotion: 'Nervous, unsure about safety', tone: 'Trust-building and clear', write: ['State why OTP is needed', 'Mention it is secure', 'Keep instructions simple'], ex: 'We sent a one-time password to confirm it is you. It is secure and works once.' },
        existing: { emotion: 'Routine, impatient', tone: 'Direct, predictable', write: ['Show a timer', 'Keep the CTA simple (“Verify OTP”)'], ex: 'Enter OTP. Resend in 0:30. Verify OTP' } }
    ]
  },
  india: {
    n: '04', title: 'India rules', lead: 'Our customers do not speak formal British English, and many global finance terms confuse them. These rules keep our words, numbers and dates familiar.',
    usage: ['Indian English began as British English and has grown its own words and grammar.', 'Simple, familiar Indian English is easier for people with basic English literacy.'],
    numTitle: 'The 3:2:2 rule', numLead: 'In the Indian system, the first comma comes after 3 digits, then every 2 digits. Both systems, side by side.',
    numPresets: [10000, 100000, 1000000, 10000000],
    numLabels: { amount: 'Amount in rupees', india: 'Indian (3:2:2)', intl: 'International (3:3:3)', say: 'In words' },
    table: {
      title: 'Localisation and formatting', head: ['Category', 'Do', 'Don’t', 'Why'],
      rows: [
        ['Big numbers', '10 lakh, 100 crore', 'Million, 1 billion', 'Critical. The Indian mass market does not think in millions.'],
        ['Commas', '1,00,000', '100,000', 'The first comma is after 3 digits, then every 2. Count backwards from the right.'],
        ['Dates', '05/12/2023 or 5 December 2023', '12/05/2023', 'The US format causes major errors in India. Spell the month when you can.'],
        ['Currency', '₹', 'Rs. or INR', 'The rupee symbol is recognisable and saves space.'],
        ['Mobile', 'Recharge, Mobile', 'Top up, Cell phone', '“Top up” is British, “cell phone” is American. “Recharge” and “mobile” are Indian.'],
        ['Codes', 'Pincode', 'Zip code, Postcode', '“Zip code” is American and confuses. Everyone knows “Pincode”.'],
        ['Banking', 'IFSC code', 'Routing number, Sort code', 'Ask for the local clearing code in placeholders.']
      ]
    },
    dtTitle: 'Dates and time',
    dt: [['Date', '5 October 2023, or 05/10/2023', 'Abbreviate only when space is tight: 5 Oct. Never 2023/10/05 or October 5th.'], ['Time', '11:00 am to 12:00 pm', 'Lowercase am and pm, with a colon. In tight spaces use an en dash with spaces: 11:00 am – 12:00 pm.'], ['Days and months', 'Mon, Tue, Wed… Jan, Feb, Mar…', 'First three letters, only when space is tight.']],
    spellTitle: 'British or American?', spellLead: 'We use British spellings. Here is what to change.',
    spellSample: 'Your loyalty program lets you organize a check on your behavior. Your cancelled order will not be canceled twice.',
    spellNote: 'This flags the clear-cut pairs. “License” and “practice” depend on noun or verb, so check those yourself. Computer code always uses “program”.',
    spell: [
      ['Cheque', 'Check', 'Chequebook, not checkbook.'], ['Programme', 'Program', 'Loyalty programme. In computer code it is always “program”.'], ['Defence', 'Defense', 'UK uses “c” for nouns (defence, offence).'],
      ['Licence', 'License', 'Noun is licence, verb is license. The US uses license for both.'], ['Practise', 'Practice', 'Verb is practise, noun is practice. The US uses practice for both.'], ['Organise', 'Organize', 'UK accepts -ise as standard.'],
      ['Labour', 'Labor', 'Labour costs, labour union.'], ['Behaviour', 'Behavior', 'Consumer behaviour.'], ['Cancelled', 'Canceled', 'UK doubles the “l”: cancelled, cancelling.'], ['Jewellery', 'Jewelry', 'Relevant for asset and insurance contexts.']
    ],
    spellLabels: { uk: 'UK', us: 'US', flagged: 'to change', clean: 'No American spellings found.' }
  },
  words: {
    n: '05', title: 'Words', lead: 'The same idea can be said many ways. These are the words we choose, and why.',
    search: 'Search words', none: 'No words match. Try “continue” or “log in”.',
    saysTitle: 'Say this, not that', say: 'Say', not: 'Not', why: 'Why',
    says: [
      ['Reviewing', 'Assessing', 'Softer and less technical than “assessing”.'],
      ['Continue', 'Proceed', '“Proceed” sounds robotic and legalistic. “Continue” is conversational and standard for buttons.'],
      ['International', 'Abroad, overseas', '“Abroad” is fine in everyday Indian English, but for cards and usage “international” is the clearest standard.'],
      ['Yearly', 'Annually', 'A simpler root word. “Annually” feels like a contract term.'],
      ['Late fee, charges', 'Penalty', '“Penalty” is hostile language.'],
      ['Working day', 'Business day', 'In India “5–7 working days” is the standard phrase. “Business day” sounds American.'],
      ['Change mobile number', 'Update mobile number', ''],
      ['Select', 'Choose', 'In Indian digital forms and dropdowns, “Select” is commonly understood (“Select city”).'],
      ['Payment mode', 'Mode of payment', 'Shorter, punchier and easier to scan than the bureaucratic “mode of payment”.'],
      ['Block, Block account', 'Freeze account', '“Freeze” is intense and sounds permanent. “Block” is the familiar banking term, and it implies you can unblock later.'],
      ['Loan details', 'Loan breakup, loan breakdown', '“Breakup” is for relationships and “breakdown” is technical. “Loan details” is the most straightforward.'],
      ['Mother’s maiden name', 'Mother’s surname before marriage', 'It is the standard banking security question. If literacy is a concern, use “Mother’s name before marriage”.'],
      ['Not safe, not secure', 'Unsafe, unsecure', '“Unsafe” suggests physical danger. “Not secure” works better in digital contexts like websites and passwords.'],
      ['In-person verification', 'Physical verification', '“Physical” sounds medical or like a property inspection. “In-person” clearly means meeting a human.'],
      ['Try again', 'Retry', '“Retry” is computer jargon. “Try again” is human and conversational.']
    ],
    consTitle: 'Spell it one way', write: 'Write', dont: 'Don’t write', open: 'Under discussion',
    cons: [
      ['email', 'Email or email. Use “email” when space is tight. Sentence case mid-sentence.', 'e-mail, email ID, EMAIL'],
      ['log in', 'For CTAs and when you want the user to act. Sentence case mid-sentence.', 'Capitalising it mid-sentence'],
      ['logout', 'For CTAs only. In a sentence, write “log out”.', 'log-out'],
      ['ID', 'ID', 'id, Id'],
      ['mPIN', 'mPIN', 'MPIN, Mpin'],
      ['chequebook', 'chequebook, in sentence case mid-sentence.', 'checkbook, cheque book'],
      ['PAN card', 'PAN card', 'PAN Id, PAN ID, Pan, pan card'],
      ['e-PAN', 'e-PAN', 'E-PAN, E-Pan'],
      ['e-KYC', 'e-KYC', 'E-KYC, ekyc, eKYC'],
      ['Aadhaar card', 'Aadhaar card', 'aadhar card, UIDAI'],
      ['up to', 'up to', 'Upto, upto'],
      ['set up', 'set up, as a verb.', 'Setup, setup (as a verb)'],
      ['Open an account', null, null],
      ['Net banking', null, null]
    ]
  },
  skill: {
    n: '06', title: 'Content review', lead: 'Use shared writing rules to review interface copy for clarity, consistency and local conventions.',
    steps: [['Start with the rules', 'Use one shared set of content guidance.'], ['Review the interface copy', 'Check wording, numbers, dates and currency.'], ['Make the next step clear', 'Revise messages so people know what to do.']],
    findingsTitle: 'Content rules in practice', findingsNote: 'Before-and-after examples based on the writing guidance.',
    findings: [['Proceed', 'Continue', 'Say this, not that'], ['Rs. 100000', '₹1,00,000', 'Currency and Indian commas'], ['program', 'programme', 'British spelling'], ['2:00 PM', '2:00 pm', 'Time format']],
    cta: 'Browse the rules it uses', ctaHref: '#c-words'
  },
  roadmap: {
    n: '07', title: 'Writing roadmap', lead: 'Explore content guidance across four phases and 23 topics.',
    dates: '', onPage: 'Available on this page', soon: 'In the roadmap',
    statuses: { Delivered: 'done', Done: 'done', 'In progress': 'live', Paused: 'paused', 'Not started': 'idle' },
    phases: [
      { n: 'Phase 1', t: 'Base', topics: [['English language selection: British or Indian', 'Delivered', 1], ['UXW principles', 'Delivered', 1], ['Tone of voice', 'Delivered', 1], ['Punctuation', 'Done', 0], ['Abbreviations', 'Done', 0], ['Word lists', 'Done', 1], ['Date', 'Delivered', 1], ['Time', 'Delivered', 1], ['Months', 'Delivered', 1], ['Days of the week', 'Delivered', 1], ['Numerals', 'Done', 1]] },
      { n: 'Phase 2', t: 'Mid', topics: [['Microcopy', 'Delivered', 0], ['Button', 'Delivered', 0], ['Error', 'Delivered', 0], ['Empty state', 'Delivered', 0]] },
      { n: 'Phase 3', t: 'Advanced', topics: [['Push notifications', 'In progress', 0], ['Banner', 'Paused', 0], ['Inclusivity: DE&I, alt text, word contractions', 'Paused', 0]] },
      { n: 'Phase 4', t: 'Advanced', topics: [['Coachmarks', 'In progress', 0], ['Badge', 'Paused', 0], ['Tooltips', 'Paused', 0], ['Nudges', 'Not started', 0], ['Welcome screens', 'Not started', 0]] }
    ]
  },
  notes: {
    title: 'Writing conventions',
    lead: 'Use these conventions to keep product language clear and consistent.',
    items: [
      'Use lowercase am and pm, for example 11:00 am.',
      'Write dates as 5 October 2023. Use a numeric date only when space is tight.',
      'Use e-KYC and e-PAN consistently.',
      'Use “log in” as a verb and “logout” as a noun.',
      'Use “Almost done” without an ellipsis on waiting screens.',
      'Use the ₹ symbol and Indian number formatting.',
      'Use sentence case and direct calls to action.'
    ]
  }
};

/* Layered banking UI panels behind the hero phone + theme switch labels */
SZ.BEATS = [
  { n: '01', label: 'Foundation' },
  { n: '02', label: 'Structure' },
  { n: '03', label: 'Components' },
  { n: '04', label: 'Implementation' },
  { n: '05', label: 'Experience' }
];

SZ.THEMES = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'highcontrast', label: 'High contrast' }
];

SZ.PANELS = {
  invoice: {
    eyebrow: 'INVOICE DETAIL',
    title: 'Pranav Enterprises',
    status: 'Due in 2 days',
    statusTone: 'warning',
    no: 'INV-2041',
    amount: '₹48,250.00',
    rows: [
      { label: 'Subtotal', value: '₹40,890.00' },
      { label: 'GST (18%)', value: '₹7,360.00' },
      { label: 'Account', value: 'Current •• 4821' }
    ],
    cta: 'Approve & pay'
  },
  payment: {
    eyebrow: 'PAYMENT SUMMARY',
    title: 'NEFT Settlement',
    status: 'Scheduled',
    statusTone: 'positive',
    amount: '₹48,250.00',
    meta: 'Axis Corporate · Today, 4:30 PM',
    chips: ['Verified', 'Auto-reconcile'],
    note: 'Matched to Purchase Order #PO-8814'
  }
};

/* ---------- AI chat card (home, AI readiness). ---------- */
SZ.AICHAT = {
label: 'AI-assisted personal loan flow',
tag: 'AI assistant',
  badge: 'AI',
  steps: [
    { t: 'u', text: 'I would like to apply for a personal loan' },
    { t: 'think', text: 'Checking what you may be eligible for' },
    { t: 'ai', title: 'Compare repayment terms', body: 'Review the available term options and monthly repayment before you choose.', chips: ['48 months', '60 months'] },
    { t: 'u', text: '60 months' },
    { t: 'think', text: 'Preparing your offer' },
    { t: 'ai', title: 'Review your application', body: 'Check the details before you continue.', chips: ['Review details'] }
  ]
};
/* ---------- Release notes page.
   Entries are SAMPLE content: replace dates, versions and changes with real release data.
   `b` lists the builds a change ships in; the page derives the Web / iOS / Android filters from it. ---------- */
SZ.RELEASES = {
  title: 'Release notes',
  h1: ['What’s new', 'in SubZero.'],
  lead: 'Every release, for every build. See what is new, what improved and what to update, by platform.',
  builds: {
    react: { g: 'web', l: 'React' },
    uikit: { g: 'ios', l: 'UIKit' },
    swiftui: { g: 'ios', l: 'SwiftUI' },
    kmm: { g: 'android', l: 'Arctic KMM' },
    compose: { g: 'android', l: 'Jetpack Compose' }
  },
  groups: [
    { id: 'web', t: 'Web', logo: 'web' },
    { id: 'ios', t: 'iOS', logo: 'ios' },
    { id: 'android', t: 'Android', logo: 'android' }
  ],
  types: [
    { id: 'new', t: 'New' },
    { id: 'improved', t: 'Improved' },
    { id: 'fixed', t: 'Fixed' },
    { id: 'deprecated', t: 'Deprecated' }
  ],
  items: [
    { id: 'v2-0', v: '2.0', date: '14 Nov 2026', t: 'New foundations and themes',
      p: 'Six foundations now ship as named tokens, with light, dark and high contrast built in.',
      builds: { react: '2.0.0', uikit: '2.0.0', swiftui: '2.0.0', kmm: '2.2.3', compose: '2.0.0' },
      changes: [
        { type: 'new', area: 'Foundations', t: 'Colour, type, spacing, radius, border and elevation published as named tokens.', b: ['react', 'uikit', 'swiftui', 'kmm', 'compose'] },
        { type: 'new', area: 'Accessibility', t: 'High contrast theme, alongside light and dark.', b: ['react', 'uikit', 'swiftui', 'kmm', 'compose'] },
        { type: 'improved', area: 'Foundations', t: 'Spacing and radius follow the temperature scale, from zero to plasma.', b: ['react', 'uikit', 'swiftui', 'kmm', 'compose'] },
        { type: 'deprecated', area: 'Foundations', t: 'Numeric spacing tokens. Move to the temperature names before 3.0.', b: ['react', 'kmm'] }
      ] },
    { id: 'v1-9', v: '1.9', date: '20 Oct 2026', t: 'Amount input and OTP patterns',
      p: 'Two patterns that most money flows need, ready to drop in.',
      builds: { react: '1.9.2', uikit: '1.9.0', swiftui: '1.9.0', kmm: '2.1.0', compose: '1.9.1' },
      changes: [
        { type: 'new', area: 'Components', t: 'Amount input with rupee formatting and inline validation.', b: ['react', 'uikit', 'swiftui', 'kmm', 'compose'] },
        { type: 'new', area: 'Patterns', t: 'OTP entry with auto-fill and a resend timer.', b: ['react', 'uikit', 'swiftui', 'compose'] },
        { type: 'improved', area: 'Components', t: 'Input field error messages say what to do next.', b: ['react', 'uikit', 'swiftui', 'kmm', 'compose'] },
        { type: 'fixed', area: 'Components', t: 'Input field label no longer overlaps helper text at the largest text size.', b: ['uikit', 'swiftui'] }
      ] },
    { id: 'v1-8', v: '1.8', date: '18 Sep 2026', t: 'High contrast mode for all buttons',
      p: 'Buttons, chips and links now hold their contrast in the high contrast theme.',
      builds: { react: '1.8.0', uikit: '1.8.0', swiftui: '1.8.0', kmm: '2.0.4', compose: '1.8.0' },
      changes: [
        { type: 'improved', area: 'Accessibility', t: 'Buttons, chips and links meet the high contrast target in every state.', b: ['react', 'uikit', 'swiftui', 'kmm', 'compose'] },
        { type: 'fixed', area: 'Components', t: 'Focus ring is no longer clipped inside cards.', b: ['react'] },
        { type: 'fixed', area: 'Components', t: 'Switch thumb now has a visible border in high contrast.', b: ['kmm', 'compose'] }
      ] },
    { id: 'v1-7', v: '1.7', date: '21 Aug 2026', t: 'Content guidance and motion',
      p: 'Content rules arrive in the system, and feedback components get consistent motion.',
      builds: { react: '1.7.1', uikit: '1.7.0', swiftui: '1.7.0', kmm: '2.0.0', compose: '1.7.0' },
      changes: [
        { type: 'new', area: 'Content', t: 'Voice and tone, and house rules for dates, numbers and punctuation.', b: ['react', 'uikit', 'swiftui', 'kmm', 'compose'] },
        { type: 'improved', area: 'Components', t: 'Toast and dialog share one set of motion timings.', b: ['react', 'uikit', 'swiftui', 'kmm', 'compose'] },
        { type: 'fixed', area: 'Components', t: 'Bottom sheet no longer jumps when the keyboard opens.', b: ['kmm', 'compose'] }
      ] }
  ]
};

/* ---------- Get started page. ---------- */
SZ.START = {
  title: 'Get started',
  h1: ['Start with', 'Subzero.'],
  lead: 'Design-system guidance for Figma, install guides for web, Android and iOS, and an interactive Button playground.',
  paths: [
    { id: 'designers', logo: 'figma', t: 'Designers', d: 'Figma library', href: '#/start/designers' },
    { id: 'web', logo: 'web', t: 'Web', d: 'React', href: '#/start/web' },
    { id: 'android', logo: 'android', t: 'Android', d: 'Gradle', href: '#/start/android' },
    { id: 'ios', logo: 'ios', t: 'iOS', d: 'XCFramework', href: '#/start/ios' }
  ],
  designers: {
    k: 'For designers', t: 'Designer’s Toolkit',
    p: 'Subzero is a collection of UI components, foundations and standards that help teams create exceptional product experiences. Explore how our design guidelines and Figma tools can elevate Axis Bank customers’ journeys.',
    card: { logo: 'figma', t: 'Figma design-system guide', d: 'Use the SubZero foundations and component guidance in your Figma workflow.', cta: 'View design guidance', link: 'figmaCommunity' },
    inside: [
      { t: 'Components', d: 'Browse components and variants', href: '#/components' },
      { t: 'Foundations', d: 'Tokens for colour, type, space and depth', href: '#/foundations' },
      { t: 'Standards', d: 'Accessibility and content guidelines', href: '#/accessibility' }
    ]
  },
  developers: {
    k: 'For developers', t: 'Developer’s Toolkit',
    p: 'Subzero is a collection of guidelines and components shared by designers and developers, so Axis Bank customers get one seamless experience.',
    card: { logo: 'storybook', t: 'Button component', d: 'Explore the interactive Button example and its documentation.', cta: 'Open Button docs', link: 'storybook' },
    setupT: 'How to set up and install Subzero',
    setupP: 'Everything you need to get up and running as a developer.',
    releaseT: 'Release notes',
    releaseP: 'The latest updates and enhancements to Subzero, and everything that changed.',
    releaseCta: 'Read the release notes',
    releaseHref: '#/releases',
    platforms: [
      { id: 'web', logo: 'web', t: 'Web', h: 'Install Subzero for React', quick: { label: 'Default installation', code: 'npm install @am92/react-design-system' },
        steps: [
          { t: 'Install the package', p: 'Add the Subzero React package to your project.', code: [{ l: 'Terminal', c: 'npm install @am92/react-design-system' }] },
          { t: 'Configure the theme', note: 'If you are using the latest boilerplate code to create your app, all configuration is already in place. You can use it out of the box.',
            p: 'Import the theme and the theme provider from the package in your App.tsx file.',
            code: [{ l: 'App.tsx', c: "import {\n  getTheme,\n  DsCssBaseline,\n  Experimental_CssVarsProvider as CssVarsProvider\n} from '@am92/react-design-system'" }] },
          { t: 'Create the theme object', p: 'The getTheme function returns the whole theme object. Pass it as a prop to CssVarsProvider.', code: [{ l: 'App.tsx', c: 'const AppTheme = getTheme()' }] },
          { t: 'Wrap your app', p: 'Wrap your children, whether components or routers, inside the provider and a Suspense with any Loader component. This gives the theme to the whole application. You can also set a default theme.',
            code: [{ l: 'App.tsx', c: 'return (\n  <CssVarsProvider\n    theme={AppTheme}\n    defaultMode={themeMode}\n  >\n    <DsCssBaseline enableColorScheme>\n      <Suspense fallback={<Loader />}>{children}</Suspense>\n    </DsCssBaseline>\n  </CssVarsProvider>\n)' }] },
          { t: 'Add the icon and font links', p: 'Add these links to the root file of your project, for example index.html or index.ejs. They load the icons and the Subzero font.',
            code: [{ l: 'index.html', c: '<link rel="preload" href="https://cdn.jsdelivr.net/npm/remixicon@3.2.0/fonts/remixicon.css"\n  as="style"\n  onload="this.onload=null;this.rel=\'stylesheet\'" />\n\n<link rel="preload" href="https://subzero.axis.bank.in/fonts/lato.css"\n  as="style"\n  onload="this.onload=null;this.rel=\'stylesheet\'" />' }] }
        ],
        more: { p: 'Our boilerplate shows the full setup. Use the TypeScript repository for TypeScript projects and the JavaScript repository for JavaScript projects.',
          links: [{ t: 'TypeScript GitHub repo', toast: 'Repository link coming soon' }, { t: 'JavaScript GitHub repo', toast: 'Repository link coming soon' }] } },
      { id: 'android', logo: 'android', t: 'Android', h: 'Install Subzero with Gradle', quick: { label: 'Library dependency', code: "implementation 'arctic:ui:2.2.3'" },
        steps: [
          { t: 'Open your project', p: 'Make sure an Android project is open in Android Studio. If you do not have one yet, create a new project.', code: [{ l: 'Android Studio', c: 'File > New > New Project' }] },
          { t: 'Add the repository', p: 'Specify the repository in your project-level build.gradle file.', code: [{ l: 'build.gradle (project)', c: 'repositories {\n   google()\n   mavenCentral()\n   maven {\n      url = uri("https://subzero.axis.bank.in/sdk/Android/")\n   }\n}' }] },
          { t: 'Add the library dependency', p: 'In your module-level build.gradle, add Subzero as a dependency.', code: [{ l: 'build.gradle (module)', c: "dependencies {\n   implementation 'arctic:ui:2.2.3'\n}" }] },
          { t: 'Sync the project', p: 'Sync so Android Studio can download and set up the library. Click Sync Now at the top of the build.gradle file, or use the menu.', code: [{ l: 'Android Studio', c: 'File > Sync Project with Gradle Files' }] },
          { t: 'Build and run', p: 'Once the project has synced, you can use the Subzero library in your code.' }
        ] },
      { id: 'ios', logo: 'ios', t: 'iOS', h: 'Integrate the Subzero XCFramework', quick: { label: 'SDK download', code: 'https://subzero.axis.bank.in/sdk/iOS/SubZeroDoc.zip' },
        steps: [
          { t: 'Get Subzero.xcframework', p: 'Download the latest iOS Subzero SDK (XCFramework) from the S3 bucket.',
            list: ['Open the URL below in your Mac’s web browser.', 'Find the downloaded iOS Subzero SDK and unzip it.', 'Copy the unzipped Subzero.xcframework into your app directory, for example App/Frameworks.'],
            code: [{ l: 'SDK URL', c: 'https://subzero.axis.bank.in/sdk/iOS/SubZeroDoc.zip' }] },
          { t: 'Add it to your project', p: 'Open your existing project in Xcode.',
            list: ['In the Project Navigator, click your project file to open the project editor.', 'Under Targets, select your target.', 'Open the General tab.', 'Scroll to Frameworks, Libraries, and Embedded Content.', 'Click the + button and select the Subzero.xcframework you just added.', 'Choose Embed & Sign. Use this for a dynamic framework that needs signing.'] },
          { t: 'Import the framework', p: 'With Subzero.xcframework integrated, you can use it in your view controller code.',
            code: [{ l: 'ViewController.swift', c: 'import UIKit\nimport SubZero\n\nclass ViewController: UIViewController {\n\n    private lazy var lblHeader = SZLabel().apply { label in\n        label.translatesAutoresizingMaskIntoConstraints = false\n    }\n\n    lazy var btnContinue = PrimaryButton(size: .medium).apply { btn in\n        btn.translatesAutoresizingMaskIntoConstraints = false\n    }\n\n    override func viewDidLoad() {\n        super.viewDidLoad()\n        // Do any additional setup after loading the view.\n    }\n}' }] },
          { t: 'Build and run', p: 'Press Command + B to build and make sure everything links correctly. Then run the app on a simulator or a device to check the integration.' }
        ] }
    ]
  }
};
