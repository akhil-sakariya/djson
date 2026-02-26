/* =========================================================
   DJSON — DOM ⇄ JSON Engine
   Tiny • Safe • Plugin-based • Framework-free
========================================================= */

export default function DJSON(userOptions = {}) {
  /* =========================================================
     Options
  ========================================================= */

  const options = {
    hydrateEvents: true,

    includeStyle: true,
    includeEvents: true,
    includeAttributes: true,

    ...userOptions,
  };

  /* =========================================================
     Context (internal only)
  ========================================================= */

  const ctx = {
    options,
    events: {},

    plugins: [],

    hooks: {
      beforeToJson: [],
      afterToJson: [],
      beforeToDom: [],
      afterToDom: [],
    },
  };

  /* =========================================================
     Hook runner
  ========================================================= */

  const run = (name, payload) => {
    const list = ctx.hooks[name];
    if (!list?.length) return;

    for (const fn of list) {
      try {
        fn(payload, ctx);
      } catch (e) {
        console.error("[DJSON hook error]", e);
      }
    }
  };

  /* =========================================================
     Plugin system
     plugin(ctx, api)
  ========================================================= */

  function use(plugin) {
    if (typeof plugin !== "function") return api;

    ctx.plugins.push(plugin);

    const res = plugin(ctx, api);

    /* register hooks */
    if (res?.hooks) {
      for (const k in res.hooks) {
        if (ctx.hooks[k]) ctx.hooks[k].push(res.hooks[k]);
      }
    }

    return api;
  }

  /* =========================================================
     Utils
  ========================================================= */

  const safeParse = (str) => {
    try {
      return str ? JSON.parse(str) : null;
    } catch {
      return null;
    }
  };

  const cssToJson = (css) => {
    if (!options.includeStyle || !css?.length) return undefined;

    const out = {};

    for (let i = 0; i < css.length; i++) {
      const p = css[i];
      const v = css.getPropertyValue(p);
      if (v) out[p] = v;
    }

    return Object.keys(out).length ? out : undefined;
  };

  const attachEvents = (el, map) => {
    if (!options.hydrateEvents || !options.includeEvents) return;

    for (const type in map) {
      const handler = ctx.events[map[type]];
      if (typeof handler === "function") {
        el.addEventListener(type, handler);
      }
    }
  };

  /* =========================================================
     DOM → JSON (SAFE)
  ========================================================= */

  function toJson(node) {
    if (!node) return null;

    run("beforeToJson", node);

    let result = null;

    /* text */
    if (node.nodeType === 3) {
      result = {
        type: "text",
        content: node.textContent ?? "",
      };
    } else if (node.nodeType === 8) {

    /* comment */
      result = {
        type: "comment",
        content: node.textContent ?? "",
      };
    } else if (node.nodeType === 11) {

    /* fragment */
      result = {
        type: "fragment",
        children: [...node.childNodes].map(toJson).filter(Boolean),
      };
    } else if (node.nodeType === 1) {

    /* element */
      const obj = {
        type: "element",
        tag: node.tagName.toLowerCase(),
      };

      /* attributes */
      if (options.includeAttributes && node.attributes.length) {
        const attrs = {};

        for (const a of node.attributes) {
          if (a.name !== "style" && a.name !== "data-event") {
            attrs[a.name] = a.value || true;
          }
        }

        if (Object.keys(attrs).length) obj.attributes = attrs;
      }

      /* style */
      const style = cssToJson(node.style);
      if (style) obj.style = style;

      /* events */
      if (options.includeEvents) {
        const ev = safeParse(node.dataset.event);
        if (ev) obj.events = ev;
      }

      /* children */
      if (node.childNodes.length) {
        obj.children = [...node.childNodes].map(toJson).filter(Boolean);
      }

      result = obj;
    }

    run("afterToJson", result);

    return result;
  }

  /* =========================================================
     JSON → DOM (CRASH-PROOF)
  ========================================================= */

  function toDom(obj) {
    run("beforeToDom", obj);

    if (!obj || typeof obj !== "object") return null;

    let el = null;

    /* text */
    if (obj.type === "text") {
      el = document.createTextNode(obj.content ?? "");
    } else if (obj.type === "comment") {

    /* comment */
      el = document.createComment(obj.content ?? "");
    } else if (obj.type === "fragment") {

    /* fragment */
      el = document.createDocumentFragment();

      obj.children?.forEach((c) => {
        const child = toDom(c);

        /* SAFE append */
        if (child instanceof Node) {
          el.appendChild(child);
        }
      });
    } else if (obj.type === "element") {

    /* element */
      el = document.createElement(obj.tag || "div");

      /* attributes */
      if (options.includeAttributes && obj.attributes) {
        for (const k in obj.attributes) {
          const v = obj.attributes[k];

          if (v === true) el.setAttribute(k, "");
          else if (v != null) el.setAttribute(k, v);
        }
      }

      /* style */
      if (options.includeStyle && obj.style) {
        for (const p in obj.style) {
          el.style.setProperty(p, obj.style[p]);
        }
      }

      /* events */
      if (options.includeEvents && obj.events) {
        el.dataset.event = JSON.stringify(obj.events);
        attachEvents(el, obj.events);
      }

      /* children */
      obj.children?.forEach((c) => {
        const child = toDom(c);

        /* SAFE append */
        if (child instanceof Node) {
          el.appendChild(child);
        }
      });
    }

    run("afterToDom", el);

    return el instanceof Node ? el : null;
  }

  /* =========================================================
     Public API
  ========================================================= */

  const api = {
    toJson,
    toDom,
    use,
    events: ctx.events,
    options,
  };

  return api;
}
