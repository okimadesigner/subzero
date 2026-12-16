import { DsButton } from '@am92/react-design-system';

export function ButtonStatesExample() {
  return (
    <>
      <DsButton variant="contained" color="primary" loading aria-label="Submit, loading">
        Submit
      </DsButton>
      <DsButton variant="contained" color="primary" disabled>
        Submit
      </DsButton>
      <DsButton variant="contained" color="primary" endIcon={<span aria-hidden="true">+</span>}>
        Add account
      </DsButton>
    </>
  );
}
