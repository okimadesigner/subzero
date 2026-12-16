import { useMemo, useState } from 'react';
import {
  DsBox,
  DsButton,
  DsCssBaseline,
  DsPaper,
  DsStack,
  DsTypography,
  getTheme,
} from '@am92/react-design-system';
import { ThemeProvider, useColorScheme } from '@mui/material/styles';

type Scheme = 'light' | 'dark' | 'highContrast';
type Variant = 'contained' | 'text' | 'flushed';
type ButtonColor = 'primary' | 'secondary';
type ButtonSize = 'small' | 'medium' | 'large';
type TextSize = 'small' | 'medium' | 'large';

const schemes: Scheme[] = ['light', 'dark', 'highContrast'];
const variants: Variant[] = ['contained', 'text', 'flushed'];
const colors: ButtonColor[] = ['primary', 'secondary'];
const sizes: ButtonSize[] = ['small', 'medium', 'large'];
const textSizes: TextSize[] = ['small', 'medium', 'large'];

function isScheme(value: string): value is Scheme {
  return schemes.some((scheme) => scheme === value);
}

function isVariant(value: string): value is Variant {
  return variants.some((variant) => variant === value);
}

function isColor(value: string): value is ButtonColor {
  return colors.some((color) => color === value);
}

function isSize(value: string): value is ButtonSize {
  return sizes.some((size) => size === value);
}

function isTextSize(value: string): value is TextSize {
  return textSizes.some((size) => size === value);
}

function ThemeControls({
  textSize,
  onTextSizeChange,
}: {
  textSize: TextSize;
  onTextSizeChange: (value: TextSize) => void;
}) {
  const { colorScheme, setColorScheme } = useColorScheme();
  const selectedScheme = schemes.find((scheme) => scheme === colorScheme) ?? 'light';

  return (
    <DsStack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
      <label className="control">
        <span>Theme</span>
        <select
          aria-label="Theme"
          value={selectedScheme}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (isScheme(value)) setColorScheme(value);
          }}
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="highContrast">High contrast</option>
        </select>
      </label>
      <label className="control">
        <span>Text size</span>
        <select
          aria-label="Text size"
          value={textSize}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (isTextSize(value)) onTextSizeChange(value);
          }}
        >
          {textSizes.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    </DsStack>
  );
}

function ButtonExamples({
  variant,
  color,
  size,
  onVariantChange,
  onColorChange,
  onSizeChange,
}: {
  variant: Variant;
  color: ButtonColor;
  size: ButtonSize;
  onVariantChange: (value: Variant) => void;
  onColorChange: (value: ButtonColor) => void;
  onSizeChange: (value: ButtonSize) => void;
}) {
  const code = [
    "import { DsButton } from '@am92/react-design-system';",
    '',
    '<DsButton',
    `  variant="${variant}"`,
    `  color="${color}"`,
    `  size="${size}"`,
    '>',
    '  Continue',
    '</DsButton>',
  ].join('\n');

  return (
    <DsStack spacing={3}>
      <DsPaper variant="outlined" sx={{ p: 3 }}>
        <DsTypography component="h2" variant="headingBoldLarge">
          Playground
        </DsTypography>
        <DsTypography component="h3" variant="headingBoldMedium" sx={{ mt: 2 }}>
          Button props
        </DsTypography>
        <DsStack
          alignItems="center"
          justifyContent="space-between"
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ mt: 2 }}
        >
          <DsButton variant={variant} color={color} size={size} data-testid="playground-button">
            Continue
          </DsButton>
          <DsStack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <label className="control">
              <span>Variant</span>
              <select
                aria-label="Button variant"
                value={variant}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  if (isVariant(value)) onVariantChange(value);
                }}
              >
                {variants.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <label className="control">
              <span>Color</span>
              <select
                aria-label="Button color"
                value={color}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  if (isColor(value)) onColorChange(value);
                }}
              >
                {colors.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <label className="control">
              <span>Button size</span>
              <select
                aria-label="Button size"
                value={size}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  if (isSize(value)) onSizeChange(value);
                }}
              >
                {sizes.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </DsStack>
        </DsStack>
      </DsPaper>

      <DsPaper variant="outlined" sx={{ p: 3 }}>
        <DsTypography component="h2" variant="headingBoldLarge">
          Published variants
        </DsTypography>
        <DsStack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2 }}>
          {variants.map((option) => (
            <DsButton
              key={option}
              variant={option}
              color="primary"
              data-testid={`variant-${option}`}
            >
              {option}
            </DsButton>
          ))}
        </DsStack>
      </DsPaper>

      <DsPaper variant="outlined" sx={{ p: 3 }}>
        <DsTypography component="h2" variant="headingBoldLarge">
          Code for the playground button
        </DsTypography>
        <DsTypography
          component="pre"
          variant="bodyRegularSmall"
          sx={{ m: 0, mt: 2, overflowX: 'auto', whiteSpace: 'pre' }}
          data-testid="playground-code"
        >
          {code}
        </DsTypography>
      </DsPaper>
    </DsStack>
  );
}

function PilotContent({
  textSize,
  onTextSizeChange,
}: {
  textSize: TextSize;
  onTextSizeChange: (value: TextSize) => void;
}) {
  const [variant, setVariant] = useState<Variant>('contained');
  const [color, setColor] = useState<ButtonColor>('primary');
  const [size, setSize] = useState<ButtonSize>('medium');

  return (
    <DsBox
      component="main"
      data-text-size={textSize}
      sx={{ mx: 'auto', maxWidth: 1200, p: { xs: 2, md: 4 } }}
    >
      <DsStack spacing={3}>
        <header>
          <DsTypography component="h1" variant="headingBoldExtraLarge">
            Button pilot
          </DsTypography>
          <DsTypography variant="bodyRegularMedium" color="text.secondary" sx={{ mt: 1 }}>
            Integration proof using the published SubZero React design system.
          </DsTypography>
          <DsButton href="/#/components" variant="text" sx={{ mt: 1 }}>
            Back to Components
          </DsButton>
        </header>
        <ThemeControls
          textSize={textSize}
          onTextSizeChange={onTextSizeChange}
        />
        <ButtonExamples
          variant={variant}
          color={color}
          size={size}
          onVariantChange={setVariant}
          onColorChange={setColor}
          onSizeChange={setSize}
        />
      </DsStack>
    </DsBox>
  );
}

export default function ButtonPilot() {
  const [textSize, setTextSize] = useState<TextSize>('medium');
  const theme = useMemo(() => getTheme(), []);

  return (
    <ThemeProvider theme={theme} defaultMode="light">
      <DsCssBaseline enableColorScheme />
      <PilotContent textSize={textSize} onTextSizeChange={setTextSize} />
    </ThemeProvider>
  );
}
