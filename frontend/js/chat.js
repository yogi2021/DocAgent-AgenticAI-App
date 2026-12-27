let session = Number(new URLSearchParams(location.search).get("id")) || null;

function bubble(m) {
  const b = el("div", m.content, "bubble " + m.role);
  if (m.sources?.length) {
    const s = el("div");
    m.sources.forEach((x) => s.append(el("span", x, "cite")));
    b.append(s);
  }
  $("log").append(b);
  $("log").scrollTop = $("log").scrollHeight;
  return b;
}
function open(chat) {
  session = chat?.id ?? null;
  $("log").replaceChildren();
  chat?.messages.forEach(bubble);
  if (!chat) $("log").append(el("p", "Ask a question, or add a file below."));
}
async function refresh(first) {
  const chats = await api("/sessions");
  $("sessions").replaceChildren(...chats.map((c) => {
    const b = el("button", c.title, "session");
    b.onclick = () => open(c);
    return b;
  }));
  if (first) open(chats.find((c) => c.id === session));
}
$("new").onclick = () => open();
$("form").onsubmit = async (e) => {
  e.preventDefault();
  const message = $("q").value.trim();
  if (!message) return;
  if (!session) $("log").replaceChildren();
  bubble({ role: "user", content: message });
  const wait = bubble({ role: "assistant", content: "" });
  wait.append(el("span", "", "spinner-border spinner-border-sm"));
  $("q").value = ""; $("send").disabled = true;
  try {
    const r = await api("/chat", { method: "POST", body: { session_id: session, message } });
    session = r.session_id;
    bubble(r);
    await refresh();
  } catch (err) { bubble({ role: "assistant", content: "Couldn't get an answer: " + err.message }); }
  finally { wait.remove(); $("send").disabled = false; }
};
$("file").onchange = async () => {
  try { $("msg").textContent = await upload($("file")); }
  catch (err) { $("msg").textContent = err.message; }
};
refresh(true);
