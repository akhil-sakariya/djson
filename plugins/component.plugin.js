export function componentPlugin(ctx, api) {
  const registry = {};

  /* register */
  api.component = (name, factory) => {
    registry[name.toLowerCase()] = factory;
  };

  const original = api.toDom;

  api.toDom = function (obj) {
    if (!obj) return null;

    /* handle component FIRST */
    if (obj.type === "component") {
      const comp = registry[obj.name?.toLowerCase()];
      if (!comp) return null;

      const result = comp(obj, ctx);

      /* if returns real DOM */
      if (result instanceof Node) return result;

      /* if returns JSON → process again (allow nested components) */
      return api.toDom(result);
    }

    return original(obj);
  };
}
