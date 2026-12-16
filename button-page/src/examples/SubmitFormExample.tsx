import { useState } from 'react';
import { DsButton, DsButtonGroup } from '@am92/react-design-system';

export function SubmitFormExample() {
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  }

  return (
    <DsButtonGroup size="medium">
      <DsButton variant="contained" color="secondary" size="medium" disabled={saving}>
        Cancel
      </DsButton>
      <DsButton
        variant="contained"
        color="primary"
        size="medium"
        loading={saving}
        aria-label={saving ? 'Saving' : undefined}
        onClick={save}
      >
        Save
      </DsButton>
    </DsButtonGroup>
  );
}
