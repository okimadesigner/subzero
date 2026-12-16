import { DsButton } from '@am92/react-design-system';

export function ButtonVariantsExample() {
  return (
    <>
      <DsButton variant="contained" color="primary" size="medium">
        Continue
      </DsButton>
      <DsButton variant="contained" color="secondary" size="medium">
        Cancel
      </DsButton>
      <DsButton variant="flushed" color="primary" size="medium">
        Pay now
      </DsButton>
      <DsButton variant="text" size="small">
        Learn more
      </DsButton>
    </>
  );
}
