
/* =====================================
   DocAgent - Login Module
===================================== */

// HTML Elements
const loginForm = document.getElementById("form");

const emailInput = document.getElementById("email");

const passwordInput = document.getElementById("password");

const loginButton = document.getElementById("loginBtn");

const loginMessage = document.getElementById("msg");


/* =====================================
   Login Function
===================================== */

async function loginUser(email, password) {

    const response = await api("/auth/login", {
        method: "POST",

        body: {
            email: email,
            password: password
        }
    });

    // Check authentication token
    if (!response.access_token) {

        throw new Error("Login token not received.");

    }

    // Save authentication token
    localStorage.setItem(
        "docagent_token",
        response.access_token
    );

    // Redirect to chat page
    window.location.href = "chat.html";

}


/* =====================================
   Login Form Submit
===================================== */

if (loginForm) {

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = emailInput.value.trim();

        const password = passwordInput.value;

        // Validate inputs
        if (!email || !password) {

            loginMessage.textContent =
                "Please enter email and password.";

            return;

        }

        // Disable button
        loginButton.disabled = true;

        loginButton.textContent = "Logging in...";

        loginMessage.textContent = "";

        try {

            await loginUser(email, password);

        } catch (error) {

            loginMessage.textContent =
                "Login failed: " + error.message;

            loginButton.disabled = false;

            loginButton.textContent = "Sign In";

        }

    });

}
