import buttonData from '../generated/button-data.json';

const { manifest, colors, spacing, radius, border } = buttonData;

function TokenTable({
  tokens,
}: {
  tokens: { label?: string; name?: string; path: string; value?: string | number; values?: Record<string, string> }[];
}) {
  return (
    <div className="button-page__table-wrap" role="region" aria-label="Figma token values" tabIndex={0}>
      <table className="button-page__table">
        <thead>
          <tr><th scope="col">Name</th><th scope="col">Token path</th><th scope="col">Value</th></tr>
        </thead>
        <tbody>
          {tokens.map((token) => (
            <tr key={token.path}>
              <th scope="row">{token.label ?? token.name}</th>
              <td><code>{token.path}</code></td>
              <td>
                {token.values
                  ? Object.entries(token.values).map(([theme, value]) => (
                    <span className="button-page__token-value" key={theme}>
                      {theme}: <code>{value}</code>
                    </span>
                  ))
                  : <code>{token.value}</code>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ButtonDesignData() {
  return (
    <div className="button-page__copy">
      <section className="button-page__section">
        <h3>Figma snapshot</h3>
        <p>Page: <code>{manifest.snapshot.figmaPageName}</code> · Node <code>{manifest.figmaNodeId}</code></p>
        <p>Source link is kept in a local, gitignored file and is not included in this page.</p>
        <div className="button-page__table-wrap" role="region" aria-label="Figma size measurements" tabIndex={0}>
          <table className="button-page__table">
            <thead>
              <tr><th scope="col">Design size</th><th scope="col">Figma label</th><th scope="col">Captured frame height</th></tr>
            </thead>
            <tbody>
              {manifest.snapshot.figmaSizes.map((size) => (
                <tr key={size.label}>
                  <th scope="row">{size.name}</th><td><code>{size.label}</code></td><td>{size.frameHeightPx} px</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Package `size` mapping is <strong>MISSING</strong>. Frame heights are observations, not implementation specifications.</p>
      </section>

      <section className="button-page__section">
        <h3>Available component variants and states</h3>
        <p>Figma variants: {manifest.snapshot.figmaVariants.map((variant) => <code key={variant}>{variant} </code>)}</p>
        <p>Published package variants: {manifest.snapshot.packageVariants.map((variant) => <code key={variant}>{variant} </code>)}</p>
        <p>Figma states: {manifest.snapshot.figmaStates.map((state) => <code key={state}>{state} </code>)}</p>
        <p>Figma-to-package mapping: Primary and Secondary are <strong>MISSING</strong>. `Flushed` maps by name to `variant="flushed"`.</p>
      </section>

      <section className="button-page__section">
        <h3>Available Figma variables</h3>
        <p>Values below come from the supplied exports. Their assignment to Button parts and states is <strong>MISSING</strong>.</p>
        <details>
          <summary>Color variables by theme</summary>
          <TokenTable tokens={colors} />
        </details>
        <details>
          <summary>Spacing variables</summary>
          <TokenTable tokens={spacing} />
        </details>
        <details>
          <summary>Corner-radius variables</summary>
          <TokenTable tokens={radius} />
        </details>
        <details>
          <summary>Border-width variables</summary>
          <TokenTable tokens={border} />
        </details>
      </section>
    </div>
  );
}
