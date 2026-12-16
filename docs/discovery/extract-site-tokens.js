(() => {
  const root = document.documentElement;
  const themeAttributes = ['data-light', 'data-dark', 'data-highcontrast'];
  const originalThemes = themeAttributes.filter(attribute => root.hasAttribute(attribute));
  const result = {};
  const prefixes = ['--ds-', '--palette-', '--font-', '--shadows-'];

  try {
    for (const theme of themeAttributes) {
      for (const attribute of themeAttributes) root.removeAttribute(attribute);
      root.setAttribute(theme, '');

      const style = getComputedStyle(root);
      const names = Array.from({ length: style.length }, (_, index) => style[index])
        .filter(name => prefixes.some(prefix => name.startsWith(prefix)));
      const values = Object.fromEntries(
        names.map(name => [name, style.getPropertyValue(name).trim()])
      );
      result[theme] = values;
    }
  } finally {
    for (const attribute of themeAttributes) root.removeAttribute(attribute);
    for (const attribute of originalThemes) root.setAttribute(attribute, '');
  }

  return result;
})();
