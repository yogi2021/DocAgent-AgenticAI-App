
/* =====================================
   DocAgent - Chat Module
===================================== */

let currentSessionId = null;

// HTML Elements
const chatForm = document.getElementById("form");
const chatInput = document.getElementById("q");
const chatLog = document.getElementById("log");
const sendButton = document.getElementById("send");
const newChatButton = document.getElementById("new");
const sessionsContainer = document.getElementById("sessions");
const fileInput = document.getElementById("file");
const statusMessage = document.getElementById("msg");


/* =====================================
   Display Message
===================================== */

function addMessage(role, content, sources = []) {

    if (!chatLog) return;

    const wrapper = document.createElement("div");
    wrapper.className = `message ${role} mb-3`;

    const heading = document.createElement("strong");

    heading.textContent =
        role === "user" ? "You" : "DocAgent";

    const messageText = document.createElement("p");
    messageText.textContent = content;

    wrapper.appendChild(heading);
    wrapper.appendChild(messageText);

    // Display document sources
    if (sources.length > 0) {

        const sourceText = document.createElement("small");

        sourceText.textContent =
            "Sources: " + sources.join(", ");

        wrapper.appendChild(sourceText);
    }

    chatLog.appendChild(wrapper);

    chatLog.scrollTop = chatLog.scrollHeight;
}


/* =====================================
   Send Message to Backend
===================================== */

async function sendMessage(message) {

    if (!message.trim()) return;

    addMessage("user", message);

    const loading = document.createElement("p");

    loading.textContent = "DocAgent is thinking...";
    loading.className = "text-muted";
    loading.id = "chatLoading";

    chatLog.appendChild(loading);

    if (sendButton) {
        sendButton.disabled = true;
    }

    try {

        const response = await api("/chat", {
            method: "POST",
            body: {
                message: message,
                session_id: currentSessionId
            }
        });

        currentSessionId = response.session_id;

        loading.remove();

        addMessage(
            "assistant",
            response.content || "No response received.",
            response.sources || []
        );

        await loadSessions();

    } catch (error) {

        loading.remove();

        addMessage(
            "assistant",
            "Error: " + error.message
        );

    } finally {

        if (sendButton) {
            sendButton.disabled = false;
        }

        if (chatInput) {
            chatInput.focus();
        }

    }
}


/* =====================================
   Chat Form Submit
===================================== */

if (chatForm) {

    chatForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const message = chatInput.value.trim();

        if (!message) return;

        chatInput.value = "";

        await sendMessage(message);

    });

}


/* =====================================
   New Chat
===================================== */

if (newChatButton) {

    newChatButton.addEventListener("click", () => {

        currentSessionId = null;

        chatLog.innerHTML = `
            <div class="text-center text-muted py-4">
                <h5>New Chat Started</h5>
                <p>Ask a question about your documents.</p>
            </div>
        `;

        chatInput.value = "";

        if (statusMessage) {
            statusMessage.textContent = "";
        }

        chatInput.focus();

    });

}


/* =====================================
   Load Recent Sessions
===================================== */

async function loadSessions() {

    if (!sessionsContainer) return;

    try {

        const response = await api("/sessions");

        const sessions = Array.isArray(response)
            ? response
            : response.sessions || [];

        sessionsContainer.innerHTML = "";

        if (sessions.length === 0) {

            sessionsContainer.textContent = "No recent chats.";

            return;
        }

        sessions.forEach((session) => {

            const button = document.createElement("button");

            button.type = "button";

            button.className =
                "btn btn-light w-100 text-start mb-2";

            button.textContent =
                session.title ||
                session.name ||
                `Chat ${session.id}`;

            button.addEventListener("click", () => {

                currentSessionId = session.id;

                chatLog.innerHTML = "";

                addMessage(
                    "assistant",
                    "Session selected. You can continue asking questions."
                );

            });

            sessionsContainer.appendChild(button);

        });

    } catch (error) {

        sessionsContainer.textContent =
            "Unable to load recent chats.";

    }

}


/* =====================================
   Upload Document
===================================== */

if (fileInput) {

    fileInput.addEventListener("change", async () => {

        if (!fileInput.files.length) return;

        try {

            // Function comes from upload.js
            await handleDocumentUpload(
                fileInput,
                statusMessage
            );

            addMessage(
                "assistant",
                "Your document has been uploaded successfully. You can now ask questions about it."
            );

        } catch (error) {

            console.error("Upload error:", error);

        }

    });

}


/* =====================================
   Initial Load
===================================== */

loadSessions();
