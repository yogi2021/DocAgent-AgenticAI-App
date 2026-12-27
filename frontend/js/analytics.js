api("/analytics").then((a) => {
  const max = Math.max(1, ...Object.values(a.tool_calls));
  for (const [name, n] of Object.entries(a.tool_calls)) {
    const bar = el("div", "", "bar");
    bar.style.width = (n / max) * 100 + "%";
    $("bars").append(el("div", `${name}: ${n}`), bar);
  }
});
