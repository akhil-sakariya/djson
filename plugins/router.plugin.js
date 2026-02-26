export function routerPlugin(ctx, api) {
  api.on = (name, handler) => {
    if (!name || typeof handler !== 'function') return;
    ctx.events[name] = handler;
  };

  api.off = (name) => {
    if (ctx.events[name]) delete ctx.events[name];
  };

  api.emit = async (name, ...args) => {
    const h = ctx.events[name];
    if (typeof h === 'function') return await h(...args);
    return null;
  };

  return {};
}
