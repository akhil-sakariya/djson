export function inspectorPlugin(ctx, api) {
  let enabled = false;
  let handler = null;

  api.inspectNode = (el) => {
    if (!(el instanceof Node)) return null;
    return api.toJson(el);
  };

  api.enableInspector = (opts = {}) => {
    if (enabled) return;
    handler = (e) => {
      e.preventDefault();
      const el = e.target;
      const json = api.toJson(el);
      console.log("[inspector] element JSON:", json);
    };
    document.addEventListener("click", handler, true);
    enabled = true;
  };

  api.disableInspector = () => {
    if (!enabled) return;
    document.removeEventListener("click", handler, true);
    handler = null;
    enabled = false;
  };

  return {};
}
