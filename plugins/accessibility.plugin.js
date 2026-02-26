export function accessibilityPlugin(ctx, api) {
  api.audit = (node) => {
    const rootJson = node && node.type ? node : (node instanceof Node ? api.toJson(node) : null);
    if (!rootJson) return { error: 'invalid node' };

    const issues = [];

    // check html lang
    if (rootJson.tag === 'html') {
      const lang = rootJson.attributes && rootJson.attributes.lang;
      if (!lang) issues.push({ rule: 'html-lang', message: 'Document has no lang attribute' });
    }

    // traverse to find common issues
    (function walk(n){
      if (!n || typeof n !== 'object') return;
      if (n.tag === 'img') {
        const alt = n.attributes && (n.attributes.alt || n.attributes["data-alt"]);
        if (!alt) issues.push({ rule: 'img-alt', message: 'Image missing alt', node: n.tag });
      }
      if (n.tag === 'input') {
        const id = n.attributes && n.attributes.id;
        const hasLabel = id && (function findLabel(root){
          if (!root) return false;
          if (root.tag === 'label' && root.attributes && root.attributes.for === id) return true;
          for (const c of root.children || []) if (findLabel(c)) return true;
          return false;
        })(rootJson);
        if (!hasLabel) issues.push({ rule: 'input-label', message: 'Input missing associated label', node: n.tag });
      }

      for (const c of n.children || []) walk(c);
    })(rootJson);

    return { issues, count: issues.length };
  };

  return {};
}
