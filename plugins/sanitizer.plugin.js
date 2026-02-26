function sanitize(obj) {
  if (!obj || typeof obj !== "object") return obj;

  // remove dangerous node types
  if (obj.type === "element") {
    const tag = (obj.tag || "").toLowerCase();
    if (tag === "script" || tag === "iframe" || tag === "object") return null;
  }

  // remove event attributes
  if (obj.attributes) {
    for (const k of Object.keys(obj.attributes)) {
      if (k.startsWith("on")) delete obj.attributes[k];
    }
  }

  // remove events map
  if (obj.events) delete obj.events;

  // recurse children
  if (Array.isArray(obj.children)) {
    obj.children = obj.children.map(sanitize).filter(Boolean);
  }

  return obj;
}

export function sanitizerPlugin(ctx, api) {
  return {
    hooks: {
      beforeToDom: (obj) => {
        try { sanitize(obj); } catch (e) { console.error("[sanitizer]", e); }
      }
    }
  };
}
