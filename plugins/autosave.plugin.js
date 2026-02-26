export function autosavePlugin(ctx, api) {
  const timers = new Map();

  api.autoSave = (key, getJsonFn, interval = 5000) => {
    if (timers.has(key)) return;
    const id = setInterval(() => {
      try {
        const json = getJsonFn();
        if (json) localStorage.setItem(key, JSON.stringify(json));
      } catch (e) { console.error("[autosave]", e); }
    }, interval);
    timers.set(key, id);
  };

  api.stopAutoSave = (key) => {
    const id = timers.get(key);
    if (id) { clearInterval(id); timers.delete(key); }
  };

  return {};
}
