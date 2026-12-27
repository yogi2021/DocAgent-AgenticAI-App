api("/analytics").then((a) => {
  const calls = Object.values(a.tool_calls).reduce((x, y) => x + y, 0);
  for (const [label, n] of [["Documents", a.documents], ["Conversations", a.conversations], ["Tool calls", calls]]) {
    const d = el("div", label); d.prepend(el("b", n)); $("stats").append(d);
  }
});
