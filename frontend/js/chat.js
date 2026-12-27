
/* DocAgent - Chat Module */

let currentSessionId = null;

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

function addMessage(role, content, sources = []) {

    const wrapper = document.createElement("div");
    wrapper.className = `message ${role}`;

    const heading = document.createElement("strong");
    heading.textContent = role === "user" ? "You" : "DocAgent";

    const text = document.createElement("p");
    text.textContent = content;

    wrapper.append(heading, text);

    if (sources.length > 0) {

        const sourceText = document.createElement("small");
        sourceText.textContent = "Sources: " + sources.join(", ");

        wrapper.append(sourceText);
    }

    chatMessages.append(wrapper);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendMessage(message) {

    if (!message.trim()) return;

    addMessage("user", message);

    const loading = document.createElement("p");
    loading.textContent = "DocAgent is thinking...";
    loading.id = "chatLoading";

    chatMessages.append(loading);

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
            response.content,
            response.sources || []
        );

    } catch (error) {

        loading.remove();

        addMessage(
            "assistant",
            "Sorry, something went wrong: " + error.message
        );
    }
}

if (chatForm && chatInput && chatMessages) {

    chatForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const message = chatInput.value.trim();

        if (!message) return;

        chatInput.value = "";

        await sendMessage(message);

    });
}
