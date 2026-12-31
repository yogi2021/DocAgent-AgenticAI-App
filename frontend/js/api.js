
/* =====================================
   DocAgent - Frontend API Connector
===================================== */

// Backend API URL
const API = "http://127.0.0.1:8000/api";

// Current page
const page = document.body.dataset.page;


// =====================================
// Common HTML Element Helper
// =====================================

const $ = (id) => document.getElementById(id);

function el(tag, text = "", cls = "") {
    const element = document.createElement(tag);

    element.textContent = text;
    element.className = cls;

    return element;
}


// =====================================
// API Request Function
// =====================================

async function api(path, { method = "GET", body } = {}) {
    const headers = {};

    const token = localStorage.getItem("docagent_token");

    if (token) {
        headers.Authorization = "Bearer " + token;
    }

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
        localStorage.removeItem("docagent_token");
        location.replace("login.html");

        throw new Error("Please login again.");
    }

    if (!response.ok) {
        let errorMessage = `API Error: ${response.status}`;

        try {
            const errorData = await response.json();

            errorMessage =
                errorData.detail || errorMessage;
        } catch {
            // Keep default error message.
        }

        throw new Error(errorMessage);
    }

    if (response.status === 204) {
        return null;
    }

    const contentType =
        response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
        return response.json();
    }

    return null;
}


// =====================================
// Upload Document
// =====================================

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

    const maxSize = 20 * 1024 * 1024;

    if (file.size > maxSize) {
        throw new Error("File size must be below 20 MB.");
    }

    const formData = new FormData();

    formData.append("file", file);

    return await api("/documents", {
        method: "POST",
        body: formData
    });
}


// =====================================
// Navigation Menu
// =====================================

if (page !== "login") {

    if (!localStorage.getItem("docagent_token")) {
        location.replace("login.html");
    }

    const nav = document.createElement("nav");

    nav.className = "docagent-nav";

    const pages = [
        ["dashboard", "Dashboard"],
        ["chat", "Chat"],
        ["upload", "Upload"],
        ["documents", "Documents"],
        ["history", "Chat History"],
        ["analytics", "Analytics"]
    ];

    for (const [path, label] of pages) {
        const link = el(
            "a",
            label,
            path === page ? "on" : ""
        );

        link.href = path + ".html";

        nav.appendChild(link);
    }

    const logoutButton = el(
        "button",
        "Sign Out",
        "btn btn-outline-danger btn-sm"
    );

    logoutButton.type = "button";

    logoutButton.addEventListener("click", () => {
        localStorage.removeItem("docagent_token");
        location.replace("login.html");
    });

    nav.appendChild(logoutButton);

    document.body.prepend(nav);
}
