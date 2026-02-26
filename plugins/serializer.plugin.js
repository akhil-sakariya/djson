export function serializerPlugin(ctx, api) {
  api.serialize = (json, mode = 'pretty', schema) => {
    if (mode === 'compact') return JSON.stringify(json);
    if (mode === 'pretty') return JSON.stringify(json, null, 2);
    if (mode === 'schema') {
      // naive schema: ensure required keys exist
      if (!schema || !schema.required) return JSON.stringify(json, null, 2);
      const missing = [];
      for (const k of schema.required) if (!(k in json)) missing.push(k);
      return { json: JSON.stringify(json, null, 2), missing };
    }
    return JSON.stringify(json, null, 2);
  };

  api.importJson = (str) => {
    try { return JSON.parse(str); } catch { return null; }
  };

  return {};
}
