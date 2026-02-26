export function bindingPlugin(ctx, api) {
  api.bind = (data) => {
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const key = el.dataset.bind;

      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
        el.value = data[key] ?? "";

        el.oninput = () => {
          data[key] = el.value;
        };
      } else {
        el.textContent = data[key] ?? "";
      }
    });
  };
}
