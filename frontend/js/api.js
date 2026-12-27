
/* DocAgent - Frontend API Connector */

const API = "http://127.0.0.1:8000/api";

const $ = (id) => document.getElementById(id);
const page = document.body.dataset.page;

// Safely create HTML elements using textContent.
function el(tag, text = "", cls = "") {
    const element = document.createElement(tag);
    element.textContent = text;
    element.className = cls;
    return element;
}

// Common API request function.
async function api(path, { method = "GET", body } = {}) {

    const headers = {};
    const token = sessionStorage.getItem("token");

    if (token) {
        headers.Authorization = "Bearer " + token;
    }

    // FormData is used for document uploads.
    if (body && !(body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(body);
    }

    let response;

    try {
        response = await fetch(API + path, {
            method,
            headers,
            body
        });
    } catch (error) {
        throw new Error(
            "Backend is not reachable. Check whether FastAPI is running on port 8000."
        );
    }

    if (response.status === 401 && page !== "login") {
        sessionStorage.removeItem("token");
        location.replace("login.html");
        throw new Error("Please login again.");
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        throw new Error(
            errorData.detail || `API error: ${response.status}`
        );
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}


// Upload actual document to FastAPI.
async function upload(input) {

    const file = input.files[0];

    if (!file) {
        throw new Error("Please select a file first.");
    }

    const allowed = /\.(pdf|csv|xlsx|txt|json)$/i;

    if (!allowed.test(file.name)) {
        throw new Error(
            "Only PDF, CSV, XLSX, TXT and JSON files are supported."
        );
    }

    if (file.size > 20 * 1024 * 1024) {
        throw new Error("File size must be below 20 MB.");
    }

    const formData = new FormData();

    formData.append("file", file);

    const result = await api("/documents", {
        method: "POST",
        body: formData
    });

    input.value = "";

    return result.message || file.name + " uploaded successfully.";
}


// Show API errors.
window.addEventListener("unhandledrejection", (event) => {
    console.error("DocAgent API error:", event.reason);

    if (event.reason) {
        alert(event.reason.message || "Something went wrong.");
    }
});


// Navigation menu.
if (page !== "login") {

    if (!sessionStorage.getItem("token")) {
        location.replace("login.html");
    }

    const nav = document.createElement("nav");

    const pages = [
        ["dashboard", "Dashboard"],
        ["chat", "Chat"],
        ["upload", "Upload data"],
        ["documents", "Documents"],
        ["history", "Chat history"],
        ["analytics", "Analytics"],
        ["login", "Sign out"]
    ];

    for (const [path, label] of pages) {

        const link = el(
            "a",
            label,
            path === page ? "on" : ""
        );

        link.href = path + ".html";

        if (path === "login") {
            link.onclick = () => {
                sessionStorage.removeItem("token");
            };
        }

        nav.append(link);
    }

    document.body.prepend(nav);
}
