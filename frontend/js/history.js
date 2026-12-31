
/* =====================================
   DocAgent - Chat History Module
===================================== */

const historyRows = $("rows");
const historyMessage = $("historyMsg");
const refreshHistoryButton = $("refreshHistory");


/* =====================================
   Load Chat History
===================================== */

async function loadChatHistory() {

    if (!historyRows) return;

    if (historyMessage) {
        historyMessage.textContent = "Loading chat history...";
        historyMessage.className = "text-muted small";
    }

    if (refreshHistoryButton) {
        refreshHistoryButton.disabled = true;
    }

    try {

        const response = await api("/sessions");

        const chats = Array.isArray(response)
            ? response
            : response?.sessions || [];

        historyRows.replaceChildren();

        if (chats.length === 0) {

            const tr = el("tr");
            const td = el(
                "td",
                "No conversations yet. Start one from Chat."
            );

            td.colSpan = 4;
            td.className = "text-center text-muted py-4";

            tr.appendChild(td);
            historyRows.appendChild(tr);

            if (historyMessage) {
                historyMessage.textContent = "No chat history found.";
            }

            return;
        }

        chats.forEach((chat) => {

            const tr = el("tr");

            // Conversation title
            tr.appendChild(
                el("td", chat.title || "Untitled Chat")
            );

            // Message count
            const messageCount = Array.isArray(chat.messages)
                ? chat.messages.length
                : 0;

            tr.appendChild(
                el("td", String(messageCount))
            );

            // Date
            let formattedDate = "N/A";

            if (chat.created_at) {

                const date = new Date(chat.created_at);

                if (!Number.isNaN(date.getTime())) {
                    formattedDate = date.toLocaleString();
                }
            }

            tr.appendChild(
                el("td", formattedDate)
            );

            // Open Chat
            const link = el("a", "Open Chat");

            link.href =
                `chat.html?session_id=${encodeURIComponent(chat.id)}`;

            const actionCell = el("td");

            actionCell.appendChild(link);
            tr.appendChild(actionCell);

            historyRows.appendChild(tr);

        });

        if (historyMessage) {
            historyMessage.textContent =
                `${chats.length} conversation(s) found.`;

            historyMessage.className = "text-success small";
        }

    } catch (error) {

        console.error("History loading error:", error);

        historyRows.replaceChildren();

        const tr = el("tr");
        const td = el("td", "Unable to load chat history.");

        td.colSpan = 4;
        td.className = "text-center text-danger py-4";

        tr.appendChild(td);
        historyRows.appendChild(tr);

        if (historyMessage) {
            historyMessage.textContent = error.message;
            historyMessage.className = "text-danger small";
        }

    } finally {

        if (refreshHistoryButton) {
            refreshHistoryButton.disabled = false;
        }

    }
}


/* =====================================
   Refresh History
===================================== */

if (refreshHistoryButton) {

    refreshHistoryButton.addEventListener(
        "click",
        loadChatHistory
    );

}


/* =====================================
   Initial Load
===================================== */

loadChatHistory();
