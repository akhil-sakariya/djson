export function crawlerPlugin(ctx, api) {
  // Basic same-origin crawler with depth and limit.
  api.crawl = async (startUrl, opts = {}) => {
    const { depth = 1, limit = 20 } = opts;
    const seen = new Set();
    const out = [];

    const origin = new URL(startUrl).origin;

    const queue = [{ url: startUrl, d: 0 }];

    const fetchPage = async (url) => {
      try {
        if (api.loadUrlToJson) return { url, json: await api.loadUrlToJson(url) };
        const r = await fetch(url);
        if (!r.ok) return null;
        const text = await r.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(text, "text/html");
        return { url, json: api.toJson(doc.documentElement) };
      } catch (e) { return null; }
    };

    while (queue.length && out.length < limit) {
      const item = queue.shift();
      if (seen.has(item.url) || item.d > depth) continue;
      seen.add(item.url);

      const page = await fetchPage(item.url);
      if (!page) continue;
      out.push(page);

      // extract links
      try {
        const html = page.json;
        const anchors = [];
        (function walk(n){
          if (!n) return;
          if (n.tag === 'a' && n.attributes && n.attributes.href) anchors.push(n.attributes.href);
          (n.children||[]).forEach(walk);
        })(html);

        for (const href of anchors) {
          try {
            const resolved = new URL(href, item.url).toString();
            if (resolved.startsWith(origin) && !seen.has(resolved)) queue.push({ url: resolved, d: item.d + 1 });
          } catch {}
        }
      } catch {}
    }

    return out;
  };

  return {};
}
