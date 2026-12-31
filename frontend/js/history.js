async function loadChatHistory() {
    const rows = $("rows");
    const historyMsg = $("historyMsg");
    const refreshButton = $("refreshHistory");

    try {
        if (historyMsg) {
            historyMsg.textContent = "Loading chat history...";
        }

        const chats = await api("/sessions");

        rows.replaceChildren();

        if (!chats || chats.length === 0) {
            const tr = el("tr");
            const td = el("td", "No conversations yet. Start one from Chat.");
            td.colSpan = 4;
            tr.append(td);
            rows.append(tr);

            if (historyMsg) {
                historyMsg.textContent = "No chat history found.";
            }
            return;
        }

        chats.forEach((chat) => {
            const tr = el("tr");

            // Conversation title
            tr.append(el("td", chat.title || "Untitled Chat"));

            // Message count
            const messageCount = Array.isArray(chat.messages)
                ? chat.messages.length
                : 0;

            tr.append(el("td", String(messageCount)));

            // Date
            const date = chat.created_at
                ? new Date(chat.created_at).toLocaleDateString()
                : "N/A";

            tr.append(el("td", date));

            // Open chat link
            const link = el("a", "Open Chat");
            link.href = `chat.html?session_id=${chat.id}`;

            const actionCell = el("td");
            actionCell.append(link);
            tr.append(actionCell);

            rows.append(tr);
        });

        if (historyMsg) {
            historyMsg.textContent = `${chats.length} conversation(s) found.`;
        }

    } catch (error) {
        console.error("History loading error:", error);

        if (historyMsg) {
            historyMsg.textContent = "Unable to load chat history.";
        }
    }
}

// Refresh button
const refreshButton = $("refreshHistory");

if (refreshButton) {
    refreshButton.addEventListener("click", loadChatHistory);
}

// Load history when page opens
loadChatHistory();