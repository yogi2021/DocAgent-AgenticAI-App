
/* =====================================
   DocAgent - Analytics Module
===================================== */


/* =====================================
   HTML Elements
===================================== */

const totalDocuments = $("totalDocuments");
const totalSessions = $("totalSessions");
const totalMessages = $("totalMessages");

const barsContainer = $("bars");
const analyticsStatus = $("analyticsMsg");


/* =====================================
   Display Analytics
===================================== */

async function loadAnalytics() {

    if (analyticsStatus) {
        analyticsStatus.textContent = "Loading analytics...";
        analyticsStatus.className = "small text-muted mt-3";
    }

    try {

        // Fetch analytics from FastAPI backend
        const data = await api("/analytics");

        const documents = Number(data.total_documents || 0);
        const sessions = Number(data.total_sessions || 0);
        const messages = Number(data.total_messages || 0);


        // Update statistics
        if (totalDocuments) {
            totalDocuments.textContent = documents;
        }

        if (totalSessions) {
            totalSessions.textContent = sessions;
        }

        if (totalMessages) {
            totalMessages.textContent = messages;
        }


        // Clear previous bars
        if (barsContainer) {

            barsContainer.innerHTML = "";

            const statistics = [
                {
                    name: "Documents",
                    value: documents
                },
                {
                    name: "Chat Sessions",
                    value: sessions
                },
                {
                    name: "Messages",
                    value: messages
                }
            ];

            const maxValue = Math.max(
                1,
                ...statistics.map(item => item.value)
            );


            // Display activity bars
            statistics.forEach(item => {

                const wrapper = document.createElement("div");

                wrapper.className = "mb-3";


                const label = document.createElement("div");

                label.className =
                    "d-flex justify-content-between mb-1";

                const name = document.createElement("span");

                name.textContent = item.name;

                const count = document.createElement("strong");

                count.textContent = item.value;

                label.append(name, count);


                const track = document.createElement("div");

                track.className = "bg-light rounded";

                track.style.height = "12px";


                const bar = document.createElement("div");

                bar.className = "bar rounded";

                bar.style.width =
                    (item.value / maxValue) * 100 + "%";

                bar.style.maxWidth = "100%";


                track.appendChild(bar);

                wrapper.append(label, track);

                barsContainer.appendChild(wrapper);

            });

        }


        if (analyticsStatus) {

            analyticsStatus.textContent =
                "Analytics loaded successfully.";

            analyticsStatus.className =
                "small text-success mt-3";

        }

    } catch (error) {

        console.error(
            "Analytics loading failed:",
            error
        );

        if (analyticsStatus) {

            analyticsStatus.textContent =
                "Unable to load analytics: " + error.message;

            analyticsStatus.className =
                "small text-danger mt-3";

        }

        if (barsContainer) {

            barsContainer.textContent =
                "Analytics data is currently unavailable.";

        }

    }

}


/* =====================================
   Initial Load
===================================== */

document.addEventListener(
    "DOMContentLoaded",
    loadAnalytics
);
