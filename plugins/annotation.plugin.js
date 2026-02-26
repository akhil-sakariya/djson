export function annotationPlugin(ctx, api) {
  const KEY = 'djson.annotations';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  }

  function save(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

  api.addAnnotation = (targetEl, text) => {
    if (!(targetEl instanceof Node)) return null;
    const json = api.toJson(targetEl);
    const list = load();
    const entry = { id: 'a' + Date.now(), ts: Date.now(), text: text || '', snippet: json };
    list.unshift(entry);
    save(list);
    return entry;
  };

  api.listAnnotations = () => load();

  api.clearAnnotations = () => { localStorage.removeItem(KEY); };

  api.enableQuickAnnotate = () => {
    const handler = (e) => {
      e.preventDefault();
      const t = prompt('Annotation text (empty to cancel):');
      if (!t) return;
      const entry = api.addAnnotation(e.target, t);
      console.log('[annotation] saved', entry);
    };
    document.addEventListener('click', handler, true);
    return () => document.removeEventListener('click', handler, true);
  };

  return {};
}
