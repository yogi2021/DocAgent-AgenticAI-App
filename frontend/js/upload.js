$("form").onsubmit = async (e) => {
  e.preventDefault();
  try { $("msg").textContent = await upload($("file")); }
  catch (err) { $("msg").textContent = err.message; }
};
