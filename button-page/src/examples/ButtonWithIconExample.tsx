import { DsButton } from '@am92/react-design-system';

export function ButtonWithIconExample() {
  return (
    <DsButton
      variant="contained"
      color="primary"
      size="medium"
      endIcon={
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      }
    >
      Next
    </DsButton>
  );
}
