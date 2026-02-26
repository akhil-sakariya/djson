export function htmlPlugin(ctx, api) {
  api.toHtml = (json) => {
    const el = api.toDom(json);
    const div = document.createElement("div");
    div.appendChild(el);
    return div.innerHTML;
  };
}
