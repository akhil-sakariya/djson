function simpleDiff(a, b, path = "") {
  const diffs = [];
  if (a === b) return diffs;
  if (typeof a !== typeof b) { diffs.push({ path, a, b }); return diffs; }
  if (typeof a !== 'object' || a === null || b === null) { diffs.push({ path, a, b }); return diffs; }

  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    const pa = a[k];
    const pb = b[k];
    const p = path ? `${path}.${k}` : k;
    if (typeof pa === 'object' && pa !== null && typeof pb === 'object' && pb !== null) {
      diffs.push(...simpleDiff(pa, pb, p));
    } else if (pa !== pb) {
      diffs.push({ path: p, a: pa, b: pb });
    }
  }
  return diffs;
}

export function diffPlugin(ctx, api) {
  api.diff = (a, b) => simpleDiff(a, b);

  api.animatePatch = (root, newJson, opts = {}) => {
    const el = api.patch(root, newJson);
    try {
      el.classList.add('djson-patch-anim');
      setTimeout(() => el.classList.remove('djson-patch-anim'), opts.duration || 500);
    } catch (e) {}
    return el;
  };

  return {};
}
