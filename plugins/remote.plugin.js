export function remotePlugin(ctx, api) {
  // Fetch a URL, parse HTML into a Document, convert to DJSON JSON
  api.loadUrlToJson = async (url, fetchOptions = {}) => {
    try {
      const res = await fetch(url, { method: "GET", ...fetchOptions });
      if (!res.ok) throw new Error(`Network error: ${res.status}`);

      const text = await res.text();

      const parser = new DOMParser();
      const doc = parser.parseFromString(text, "text/html");

      // Convert the full document element (<html>) to JSON
      const json = api.toJson(doc.documentElement);
      return json;
    } catch (err) {
      console.error("[remotePlugin] loadUrlToJson error", err);
      return null;
    }
  };

  // Download JSON as a file from the browser
  api.downloadJson = (json, filename = "export.json") => {
    try {
      const content = JSON.stringify(json, null, 2);
      const blob = new Blob([content], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("[remotePlugin] downloadJson error", err);
    }
  };

  // Convenience: fetch + download
  api.loadUrlAndDownload = async (url, filename = "export.json", fetchOptions = {}) => {
    const j = await api.loadUrlToJson(url, fetchOptions);
    if (j) api.downloadJson(j, filename);
    return j;
  };
}
