export const variants = [
  { group: 'Contained button', items: [
    ['Primary', 'High-emphasis actions. Use it for the vital call to action. It should appear once on a screen.'],
    ['Secondary', 'Medium-emphasis actions. It is usually paired with a primary action button.'],
    ['Flushed', 'Use in a panel or an overlay that has only one vital action, so the button is always easy to reach.'],
  ] },
  { group: 'Text button', items: [
    ['Text button', 'Placed inside other components such as cards. It lets the user take a less pronounced action, or works as navigation with low emphasis compared to primary.'],
  ] },
  { group: 'Button group', items: [
    ['Mobile', 'On mobile screens, use a button group with padding around it.'],
    ['Web', 'On web screens, use a button group with no clickable area around it.'],
    ['Text button group', 'Use inside components such as cards and content sliders, where the user needs a less pronounced action.'],
  ] },
];

export const structureRows = [
  ['Contained button', '34', '44', '56', 'Width is justified as per resolution.'],
  ['Button group', '34', '48', '56', 'Primary and secondary buttons have equal width.'],
];

export const iconButtonRows = [
  ['S', '34', '16', '8', '56'],
  ['M', '48', '20', '8', '76'],
  ['L', '56', '24', '8', '88'],
];

export const paddingRows = [
  ['Contained button', 'S', '16 sides, 8 top and bottom', '4', 'bittercold, glacial', 'quickfreeze'],
  ['Contained button', 'M', '16 sides, 12 top and bottom', '8', 'bittercold, frostbite', 'glacial'],
  ['Contained button', 'L', '16 on all sides', '8', 'bittercold', 'glacial'],
  ['Button group', 'All', 'Gap between buttons: 12', '', 'frostbite', ''],
  ['Text button', 'All', '8 vertical, 4 horizontal', '8 (single), 12 (grouped)', 'glacial, quick-freeze', 'glacial, frostbite'],
  ['Floating button', 'S / M / L', '8 / 12 / 16', '8', 'glacial / frostbite / bittercold', 'glacial'],
];

export const states = {
  contained: ['Default', 'Hover', 'Focus', 'Pressed', 'Disabled', 'Progress'],
  text: ['Default', 'Disabled'],
  floating: ['Active', 'Inactive'],
};

export const bestPractices = [
  {
    slug: 'minimal-text',
    do: ['Use minimal text', 'Use 2–3 words for a button.'],
    dont: ['Don’t wrap text', 'Too many words create cognitive load for users. Do not use more than 2–3 words for an action.'],
  },
  {
    slug: 'justify',
    do: ['Justify text and padding', 'The button width should set itself to fit the text.'],
    dont: ['Don’t truncate text', 'The button width should not be narrower than the text length.'],
  },
  {
    slug: 'icon-right',
    do: ['Place the icon on the right', 'Always place the icon to the right of the text on a primary button.'],
    dont: ['Don’t place the icon on the left', 'Do not place the icon to the left of the text in a container button.'],
  },
  {
    slug: 'line-icons',
    do: ['Use line icons', 'Icons are interchangeable. Trailing and leading icons must both be line icons.'],
    dont: ['Don’t use fill icons', 'Always use line icons only for buttons.'],
  },
  {
    slug: 'align',
    do: ['Align the button to the bottom or the right', 'The primary button and groups are always at the bottom. Text buttons and groups can sit at the bottom or on the right, depending on the context.'],
    dont: ['Don’t place the button on the left', 'Containers and text buttons are always aligned to the right.'],
  },
  {
    slug: 'pair',
    do: ['Use primary and secondary together', 'If a screen needs two actions, use a button group. It gives high and medium emphasis on one screen.'],
    dont: ['Don’t use two primary or two secondary buttons', 'Two buttons of the same emphasis do not create a visual hierarchy and can mislead users.'],
  },
  {
    slug: 'equal-width',
    do: ['Maintain equal width', 'Keep the primary and secondary buttons in a group at equal width.'],
    dont: ['Don’t change the width', 'Do not change the width of either the primary or the secondary button in a group.'],
  },
] as const;
