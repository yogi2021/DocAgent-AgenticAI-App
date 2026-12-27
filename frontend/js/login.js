sessionStorage.removeItem("token");
$("form").onsubmit = async (e) => {
  e.preventDefault();
  try {
    const r = await api("/auth/login", { method: "POST", body: { email: $("email").value, password: $("password").value } });
    sessionStorage.setItem("token", r.access_token);
    location.href = "dashboard.html";
  } catch (err) { $("msg").textContent = err.message; }
};
