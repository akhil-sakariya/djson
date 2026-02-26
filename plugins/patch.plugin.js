export function patchPlugin(ctx, api) {
  api.patch = (root, newJson) => {
    const newEl = api.toDom(newJson);
    root.replaceWith(newEl);
    return newEl;
  };
}
