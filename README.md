<p align="center">
  <img src="logo.svg" alt="DJSON logo" width="640" />
</p>

# DJSON

DOM ⇄ JSON Engine — Tiny • Safe • Plugin-based • Framework-free

## Description

DJSON converts DOM to a safe JSON representation and back (JSON → DOM), with a small, plugin-based API. It focuses on safety (no executing scripts), portability (JSON serialization), and extensibility via plugins.

Core implementation: `core/djson.js` — a compact, crash-proof converter with hooks and plugin support.

## Features

- Safe DOM → JSON and JSON → DOM conversion
- Plugin system for features like binding, storage, sanitization, routing, and more
- Utilities: serialization, diffing, patching, SEO extraction, and remote fetching
- Small, framework-agnostic, intended for browser usage

## Installation

Copy `core/djson.js` and desired plugins from the `plugins/` folder into your project, or import directly if using ES modules.

Example (browser ESM):

```html
<script type="module">
  import DJSON from './core/djson.js';
  import { storagePlugin } from './plugins/storage.plugin.js';

  const djson = DJSON();
  djson.use(storagePlugin);
  // use djson.toJson(node) and djson.toDom(json)
</script>
```

## Plugins — Descriptions & Examples

Below are the included plugins with a short description and a minimal usage example. All plugins follow the pattern: import the plugin, `djson.use(plugin)`, then call the exposed helper method(s) (many plugins attach helpers directly onto the `djson` instance).

- accessibility.plugin.js
  - Description: Audits a DJSON/DOM tree for common accessibility issues (missing `lang`, images without `alt`, inputs missing labels).
  - Example:

    ```js
    import DJSON from './core/djson.js';
    import { accessibilityPlugin } from './plugins/accessibility.plugin.js';

    const djson = DJSON();
    djson.use(accessibilityPlugin);
    const report = djson.audit(document.documentElement);
    console.log(report);
    ```

- annotation.plugin.js
  - Description: Save small annotations (snippets of DJSON) into `localStorage` with convenience helpers.
  - Example:

    ```js
    import { annotationPlugin } from './plugins/annotation.plugin.js';
    djson.use(annotationPlugin);
    const note = djson.addAnnotation(document.querySelector('#article'), 'Important note');
    console.log(djson.listAnnotations());
    ```

- autosave.plugin.js
  - Description: Periodically persists JSON snapshots to `localStorage` (auto-save behavior).
  - Example:

    ```js
    import { autosavePlugin } from './plugins/autosave.plugin.js';
    djson.use(autosavePlugin);
    djson.autoSave('doc-v1', () => djson.toJson(document.body), 5000);
    ```

- binding.plugin.js
  - Description: Simple `data-bind` binding for inputs and non-input elements.
  - Example:

    ```html
    <input data-bind="name" />
    <div data-bind="name"></div>
    ```
    ```js
    import { bindingPlugin } from './plugins/binding.plugin.js';
    djson.use(bindingPlugin);
    djson.bind({ name: 'Alice' });
    ```

- component.plugin.js
  - Description: Register JSON-driven components (type `component`) that return JSON or DOM.
  - Example:

    ```js
    import { componentPlugin } from './plugins/component.plugin.js';
    djson.use(componentPlugin);
    djson.component('hello', (obj) => ({ type: 'element', tag: 'div', children: [{ type: 'text', content: 'Hello!' }] }));
    const el = djson.toDom({ type: 'component', name: 'hello' });
    ```

- crawler.plugin.js
  - Description: Same-origin crawler that fetches pages and converts them to DJSON JSON.
  - Example:

    ```js
    import { crawlerPlugin } from './plugins/crawler.plugin.js';
    djson.use(crawlerPlugin);
    const pages = await djson.crawl('https://example.com', { depth: 1, limit: 10 });
    ```

- diff.plugin.js
  - Description: Compute structural diffs between JSONs and animate patches on the DOM.
  - Example:

    ```js
    import { diffPlugin } from './plugins/diff.plugin.js';
    djson.use(diffPlugin);
    const diffs = djson.diff(oldJson, newJson);
    djson.animatePatch(document.querySelector('#root'), newJson, { duration: 600 });
    ```

- form.plugin.js
  - Description: Small validation helpers using functions, RegExp or the string `'required'`.
  - Example:

    ```js
    import { formPlugin } from './plugins/form.plugin.js';
    djson.use(formPlugin);
    const errors = djson.validate({ email: 'x' }, { email: /@/ });
    ```

- history.plugin.js
  - Description: Snapshot / undo / redo helpers for JSON states.
  - Example:

    ```js
    import { historyPlugin } from './plugins/history.plugin.js';
    djson.use(historyPlugin);
    djson.snapshot(currentJson);
    const prev = djson.undo();
    ```

- html.plugin.js
  - Description: Convert a DJSON JSON object to an HTML string.
  - Example:

    ```js
    import { htmlPlugin } from './plugins/html.plugin.js';
    djson.use(htmlPlugin);
    const html = djson.toHtml(json);
    ```

- inliner.plugin.js
  - Description: Inline computed styles into element `style` attributes and produce inline HTML.
  - Example:

    ```js
    import { inlinerPlugin } from './plugins/inliner.plugin.js';
    djson.use(inlinerPlugin);
    const inline = djson.toHtmlInline(json);
    ```

- inspector.plugin.js
  - Description: Interactive inspector — logs element JSON when enabled and clicked.
  - Example:

    ```js
    import { inspectorPlugin } from './plugins/inspector.plugin.js';
    djson.use(inspectorPlugin);
    djson.enableInspector(); // click to log JSON
    ```

- patch.plugin.js
  - Description: Replace a DOM root node with a new DOM node created from DJSON JSON.
  - Example:

    ```js
    import { patchPlugin } from './plugins/patch.plugin.js';
    djson.use(patchPlugin);
    djson.patch(document.querySelector('#root'), newJson);
    ```

- remote.plugin.js
  - Description: Load a URL and parse it into DJSON JSON; download JSON as a file.
  - Example:

    ```js
    import { remotePlugin } from './plugins/remote.plugin.js';
    djson.use(remotePlugin);
    const json = await djson.loadUrlToJson('https://example.com');
    djson.downloadJson(json, 'page.json');
    ```

- router.plugin.js
  - Description: Lightweight event registry (`on`, `off`, `emit`) — useful for wiring app events.
  - Example:

    ```js
    import { routerPlugin } from './plugins/router.plugin.js';
    djson.use(routerPlugin);
    djson.on('save', () => console.log('save triggered'));
    djson.emit('save');
    ```

- sanitizer.plugin.js
  - Description: Hook that sanitizes JSON before rendering (removes scripts, iframes, event attributes).
  - Example:

    ```js
    import { sanitizerPlugin } from './plugins/sanitizer.plugin.js';
    djson.use(sanitizerPlugin);
    // sanitizer runs automatically via hooks on rendering
    ```

- seo.plugin.js
  - Description: Extract `title`, `meta`, `link`, and `application/ld+json` from an HTML JSON tree.
  - Example:

    ```js
    import { seoPlugin } from './plugins/seo.plugin.js';
    djson.use(seoPlugin);
    const seo = djson.extractSeo(document.documentElement);
    ```

- serializer.plugin.js
  - Description: Serialize/import JSON with `pretty`/`compact` modes and a naive schema check.
  - Example:

    ```js
    import { serializerPlugin } from './plugins/serializer.plugin.js';
    djson.use(serializerPlugin);
    const text = djson.serialize(json, 'pretty');
    const obj = djson.importJson(text);
    ```

- storage.plugin.js
  - Description: Simple `localStorage` save/load helpers for JSON.
  - Example:

    ```js
    import { storagePlugin } from './plugins/storage.plugin.js';
    djson.use(storagePlugin);
    djson.save('doc', json);
    const loaded = djson.load('doc');
    ```

For exact exports and full examples see `plugins/index.js` and the individual plugin files in the `plugins/` folder.

## Plugin Development

Plugins follow the signature: `plugin(ctx, api)` and are registered with `djson.use(plugin)`.

- `ctx` — internal context (options, events, hooks, plugin list). Plugins may read `ctx` but should avoid mutating internal structures unless necessary.
- `api` — the public DJSON API object (e.g., `toJson`, `toDom`, `use`, `events`, `options`). Plugins should attach new helper methods to `api` to expose functionality.

Return value: a plugin may return an object with a `hooks` map to register lifecycle hooks. Supported hook names:

- `beforeToJson(node)` — called before converting a DOM `Node` to JSON
- `afterToJson(json)` — called after DOM → JSON conversion
- `beforeToDom(json)` — called before converting JSON → DOM (good place to sanitize or transform JSON)
- `afterToDom(domNode)` — called after JSON → DOM conversion

Example plugin template:

```js
export function myPlugin(ctx, api) {
  // attach helpers to the public API
  api.myHelper = (arg) => {
    // ...implementation
  };

  // return hooks to be called by the core
  return {
    hooks: {
      beforeToDom: (json) => {
        // inspect or mutate the JSON safely (e.g. sanitize)
      },
      afterToJson: (json) => {
        // logging, indexing, or caching
      }
    }
  };
}
```

Best practices

- Prefer attaching public helpers to `api` instead of mutating `ctx` internals.
- Keep hooks lightweight and resilient — wrap potentially failing code in `try/catch` so a plugin error doesn't break core behavior.
- When modifying JSON in `beforeToDom`, operate on a copy if you need to preserve the original for other plugins.
- Return minimal state; avoid global side effects where possible. If you register event listeners, provide a cleanup method via the API (e.g., `api.disableFeature = () => { /* remove listeners */ }`).

Example: small sanitizer plugin that removes script tags via a hook

```js
export function exampleSanitizer(ctx, api) {
  function removeScripts(node) {
    if (!node || typeof node !== 'object') return node;
    if (node.type === 'element' && (node.tag || '').toLowerCase() === 'script') return null;
    if (Array.isArray(node.children)) node.children = node.children.map(removeScripts).filter(Boolean);
    return node;
  }

  return {
    hooks: {
      beforeToDom: (json) => {
        try { removeScripts(json); } catch (e) { /* safe-fail */ }
      }
    }
  };
}
```

Registering and using a plugin

```js
import DJSON from './core/djson.js';
import { myPlugin } from './plugins/my.plugin.js';

const djson = DJSON();
djson.use(myPlugin);
// now call djson.myHelper(), or rely on hook behavior during conversions
```

If you want, I can add a minimal plugin template file under `plugins/` and a tiny demo page wiring a few plugins together. 

## Usage

Core API (from `core/djson.js`):

- `toJson(node)` — convert a DOM `Node` to DJSON JSON
- `toDom(json)` — convert DJSON JSON back to DOM `Node`
- `use(plugin)` — register a plugin (plugin signature: `plugin(ctx, api)`)
- `events` and `options` — runtime hooks and options

## Contributing

PRs welcome. Keep changes minimal and plugin-scoped. Follow the MIT license.

## License

This project is licensed under the MIT License — see `LICENSE`.
