// Set MOCK to false once the FastAPI backend has these endpoints.
const MOCK = true, API = "/api";
const $ = (id) => document.getElementById(id);
const page = document.body.dataset.page;
const store = {
  get: (k, d) => JSON.parse(localStorage.getItem(k)) ?? d,
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

// Builds elements with textContent, so server or user text is never run as HTML.
function el(tag, text = "", cls = "") {
  const e = document.createElement(tag);
  e.textContent = text; e.className = cls;
  return e;
}

async function api(path, { method = "GET", body } = {}) {
  if (MOCK) return mock(path, method, body);
  const headers = {}, token = sessionStorage.getItem("token");
  if (token) headers.Authorization = "Bearer " + token;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  const res = await fetch(API + path, { method, headers, body });
  if (res.status === 401 && page !== "login") location.href = "login.html";
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).detail || "Request failed");
  return res.status === 204 ? null : res.json();
}

async function mock(path, method, body) {
  await new Promise((r) => setTimeout(r, 500));
  const docs = store.get("docs", [{ id: 1, name: "sample_sales.csv", size: 2048 }]);
  const chats = store.get("chats", []);
  if (path === "/auth/login") return { access_token: "demo" };
  if (path === "/documents" && method === "GET") return docs;
  if (path === "/documents") {
    const f = body.get("file");
    docs.push({ id: Date.now(), name: f.name, size: f.size });
    store.set("docs", docs); return {};
  }
  if (path.startsWith("/documents/")) {
    store.set("docs", docs.filter((d) => d.id != path.split("/")[2])); return null;
  }
  if (path === "/chat") {
    let c = chats.find((x) => x.id === body.session_id);
    if (!c) chats.unshift((c = { id: Date.now(), title: body.message.slice(0, 40), messages: [] }));
    const reply = { role: "assistant", content: "Demo reply. Connect the backend to get real answers.", sources: ["sample_sales.csv, rows 1-10"] };
    c.messages.push({ role: "user", content: body.message }, reply);
    store.set("chats", chats); return { session_id: c.id, ...reply };
  }
  if (path === "/sessions") return chats;
  if (path === "/analytics") return { documents: docs.length, conversations: chats.length,
    tool_calls: { "Document search": 12, "Dataset analysis": 7, "Calculator": 3 } };
}

async function upload(input) {
  const file = input.files[0];
  if (!file) throw new Error("Choose a file first.");
  if (!/\.(pdf|csv|xlsx|txt|json)$/i.test(file.name)) throw new Error("Use a PDF, CSV, XLSX, TXT or JSON file.");
  if (file.size > 20 * 1024 * 1024) throw new Error("The file is over 20 MB.");
  const data = new FormData();
  data.append("file", file);
  await api("/documents", { method: "POST", body: data });
  input.value = "";
  return file.name + " uploaded.";
}

window.addEventListener("unhandledrejection", (e) => alert(e.reason.message));

if (page !== "login") {
  if (!sessionStorage.getItem("token")) location.replace("login.html");
  const nav = document.createElement("nav");
  for (const [p, label] of [["dashboard", "Dashboard"], ["chat", "Chat"], ["upload", "Upload data"],
    ["documents", "Documents"], ["history", "Chat history"], ["analytics", "Analytics"], ["login", "Sign out"]]) {
    const a = el("a", label, p === page ? "on" : "");
    a.href = p + ".html";
    nav.append(a);
  }
  document.body.prepend(nav);
}
