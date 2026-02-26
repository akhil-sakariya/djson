export function inlinerPlugin(ctx, api) {
  api.inlineDom = (el) => {
    if (!(el instanceof Element)) return null;
    const all = el.querySelectorAll("*");
    const applied = [];
    all.forEach((node) => {
      try {
        const cs = getComputedStyle(node);
        const style = [];
        for (let i = 0; i < cs.length; i++) {
          const prop = cs[i];
          const val = cs.getPropertyValue(prop);
          if (val) style.push(`${prop}: ${val}`);
        }
        if (style.length) {
          node.setAttribute("style", style.join("; "));
          applied.push(node);
        }
      } catch (e) { }
    });
    return el.outerHTML;
  };

  api.toHtmlInline = (json) => {
    const dom = api.toDom(json);
    const wrapper = document.createElement("div");
    wrapper.appendChild(dom);
    return api.inlineDom(wrapper.firstElementChild);
  };

  return {};
}
