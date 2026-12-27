async function load() {
  const docs = await api("/documents");
  $("rows").replaceChildren(...docs.map((d) => {
    const tr = el("tr");
    for (const v of [d.name, d.name.split(".").pop().toUpperCase(), (d.size / 1024).toFixed(1) + " KB"]) tr.append(el("td", v));
    const del = el("button", "Delete", "btn btn-sm btn-outline-danger");
    del.onclick = async () => {
      if (confirm("Delete " + d.name + "?")) { await api("/documents/" + d.id, { method: "DELETE" }); load(); }
    };
    const td = el("td"); td.append(del); tr.append(td);
    return tr;
  }));
}
load();
