export function storagePlugin(ctx, api) {
  api.save = (key, json) => {
    localStorage.setItem(key, JSON.stringify(json));
  };

  api.load = (key) => {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  };
}
