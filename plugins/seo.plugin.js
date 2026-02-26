export function seoPlugin(ctx, api) {
  api.extractSeo = (input) => {
    // accepts DOM Node or DJSON JSON
    let json = null;
    if (input && typeof input === "object" && input.type) json = input;
    else if (input instanceof Node) json = api.toJson(input);
    else return null;

    const head = (json.tag === "html" ? (json.children || []).find(c => c.tag === 'head') : null) || null;
    const out = { title: null, metas: {}, links: {}, jsonLd: [] };

    if (!head) return out;

    for (const node of head.children || []) {
      if (node.tag === "title") out.title = (node.children && node.children[0]?.content) || null;
      if (node.tag === "meta") {
        const attrs = node.attributes || {};
        if (attrs.name) out.metas[attrs.name] = attrs.content || true;
        if (attrs.property) out.metas[attrs.property] = attrs.content || true;
      }
      if (node.tag === "link") {
        const attrs = node.attributes || {};
        if (attrs.rel && attrs.href) out.links[attrs.rel] = attrs.href;
      }
      if (node.tag === "script") {
        const attrs = node.attributes || {};
        if (attrs.type === "application/ld+json") {
          try { out.jsonLd.push(JSON.parse(node.children?.[0]?.content || "null")); } catch { }
        }
      }
    }

    return out;
  };

  return {};
}
