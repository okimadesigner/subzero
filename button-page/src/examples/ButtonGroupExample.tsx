import { DsButton, DsButtonGroup } from '@am92/react-design-system';

export function ButtonGroupExample() {
  return (
    <DsButtonGroup size="medium">
      <DsButton variant="contained" color="secondary" size="medium">
        Close
      </DsButton>
      <DsButton variant="contained" color="primary" size="medium">
        Continue
      </DsButton>
    </DsButtonGroup>
  );
}
