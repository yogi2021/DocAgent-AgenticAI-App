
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
    heading.textContent = role === "user" ? "You" : "DocAgent";

    const messageText = document.createElement("p");
    messageText.textContent = content;

    wrapper.append(heading, messageText);

    if (sources.length > 0) {
        const sourceText = document.createElement("small");
        sourceText.textContent = "Sources: " + sources.join(", ");
        wrapper.appendChild(sourceText);
    }

    chatLog.appendChild(wrapper);
    chatLog.scrollTop = chatLog.scrollHeight;
}


/* =====================================
   Display Welcome Message
===================================== */

function showWelcomeMessage() {
    if (!chatLog) return;

    chatLog.replaceChildren();

    const welcome = document.createElement("div");
    welcome.className = "text-center text-muted py-4";

    const heading = document.createElement("h5");
    heading.textContent = "Welcome to DocAgent";

    const paragraph = document.createElement("p");
    paragraph.textContent = "Ask a question about your documents.";

    welcome.append(heading, paragraph);
    chatLog.appendChild(welcome);
}


/* =====================================
   Load One Chat Session
===================================== */

async function loadChatSession(sessionId) {
    if (!sessionId) return;

    try {
        if (statusMessage) {
            statusMessage.textContent = "Loading conversation...";
        }

        const session = await api(`/sessions/${sessionId}`);

        currentSessionId = session.id;

        chatLog.replaceChildren();

        if (!session.messages || session.messages.length === 0) {
            showWelcomeMessage();
        } else {
            session.messages.forEach((message) => {
                addMessage(
                    message.role,
                    message.content,
                    message.sources || []
                );
            });
        }

        if (statusMessage) {
            statusMessage.textContent = "";
        }

        await loadSessions();

    } catch (error) {
        console.error("Session loading error:", error);

        if (statusMessage) {
            statusMessage.textContent = "Unable to load conversation.";
        }
    }
}


/* =====================================
   Send Message
===================================== */

async function sendMessage(message) {
    if (!message.trim()) return;

    addMessage("user", message);

    const loading = document.createElement("p");
    loading.textContent = "DocAgent is thinking...";
    loading.className = "text-muted";
    loading.id = "chatLoading";

    chatLog.appendChild(loading);

    if (sendButton) sendButton.disabled = true;

    try {
        const response = await api("/chat", {
            method: "POST",
            body: {
                message,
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
        if (sendButton) sendButton.disabled = false;
        if (chatInput) chatInput.focus();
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

        showWelcomeMessage();

        if (chatInput) {
            chatInput.value = "";
            chatInput.focus();
        }

        if (statusMessage) {
            statusMessage.textContent = "";
        }

        // Remove previous session from URL.
        window.history.replaceState(
            {},
            "",
            window.location.pathname
        );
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

        sessionsContainer.replaceChildren();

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
                session.title || `Chat ${session.id}`;

            if (session.id === currentSessionId) {
                button.classList.add("active");
            }

            button.addEventListener("click", () => {
                window.history.replaceState(
                    {},
                    "",
                    `chat.html?session_id=${session.id}`
                );

                loadChatSession(session.id);
            });

            sessionsContainer.appendChild(button);
        });

    } catch (error) {
        console.error("Session list error:", error);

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
            const result = await handleDocumentUpload(
                fileInput,
                statusMessage
            );

            if (result) {
                addMessage(
                    "assistant",
                    "Your document has been uploaded successfully. You can now ask questions about it."
                );
            }

        } catch (error) {
            console.error("Upload error:", error);
        }
    });
}


/* =====================================
   Initial Load
===================================== */

async function initializeChat() {
    await loadSessions();

    const params = new URLSearchParams(
        window.location.search
    );

    const sessionId = params.get("session_id");

    if (sessionId) {
        await loadChatSession(sessionId);
    } else {
        showWelcomeMessage();
    }
}

initializeChat();
