api("/sessions").then((chats) => {
  $("rows").replaceChildren(...chats.map((c) => {
    const tr = el("tr");
    tr.append(el("td", c.title), el("td", c.messages.length));
    const a = el("a", "Open chat"); a.href = "chat.html?id=" + c.id;
    const td = el("td"); td.append(a); tr.append(td);
    return tr;
  }));
  if (!chats.length) $("rows").append(el("tr", "No conversations yet. Start one from Chat."));
});
