import { DsButton, DsCssBaseline, getTheme } from '@am92/react-design-system';
import { ThemeProvider } from '@mui/material/styles';

const theme = getTheme();

export function ContinueButtonExample() {
  return (
    <ThemeProvider theme={theme}>
      <DsCssBaseline enableColorScheme />
      <DsButton variant="contained" color="primary" size="medium">
        Continue
      </DsButton>
    </ThemeProvider>
  );
}
