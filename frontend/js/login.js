
/* =====================================
   DocAgent - Login Module
===================================== */

// HTML Elements
const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginButton = document.getElementById("loginBtn");
const loginMessage = document.getElementById("loginMsg");


/* =====================================
   Login Function
===================================== */

async function loginUser(email, password) {

    try {

        const response = await api("/auth/login", {
            method: "POST",
            body: {
                email: email,
                password: password
            }
        });

        if (!response.access_token) {
            throw new Error("Login token not received.");
        }

        // Save authentication token
        localStorage.setItem(
            "docagent_token",
            response.access_token
        );

        // Redirect after successful login
        window.location.href = "chat.html";

    } catch (error) {

        throw error;

    }

}


/* =====================================
   Login Form Submit
===================================== */

if (loginForm) {

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!email || !password) {

            loginMessage.textContent =
                "Please enter email and password.";

            return;
        }

        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";

        loginMessage.textContent = "";

        try {

            await loginUser(email, password);

        } catch (error) {

            loginMessage.textContent =
                "Login failed: " + error.message;

            loginButton.disabled = false;
            loginButton.textContent = "Login";

        }

    });

}
