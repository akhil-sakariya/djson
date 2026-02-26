export function historyPlugin(ctx, api) {
  const stack = [];
  let index = -1;

  api.snapshot = (json) => {
    stack.splice(index + 1);
    stack.push(JSON.parse(JSON.stringify(json)));
    index++;
  };

  api.undo = () => {
    if (index <= 0) return null;
    index--;
    return stack[index];
  };

  api.redo = () => {
    if (index >= stack.length - 1) return null;
    index++;
    return stack[index];
  };
}
