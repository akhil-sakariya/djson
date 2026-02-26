export function formPlugin(ctx, api) {
  // rules: { field: fn|RegExp|string } -> returns errors map
  api.validate = (data, rules = {}) => {
    const errors = {};
    for (const k in rules) {
      const rule = rules[k];
      const val = data[k];

      if (typeof rule === "function") {
        const res = rule(val, data);
        if (res) errors[k] = res;
      } else if (rule instanceof RegExp) {
        if (!rule.test(String(val ?? ""))) errors[k] = "invalid";
      } else if (rule === "required") {
        if (val === undefined || val === null || val === "") errors[k] = "required";
      }
    }
    return Object.keys(errors).length ? errors : null;
  };

  return {};
}
