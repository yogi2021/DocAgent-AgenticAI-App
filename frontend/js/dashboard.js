
/* =====================================
   DocAgent - Dashboard Module
===================================== */

// Dashboard Elements
const totalDocuments = document.getElementById("totalDocuments");
const totalSessions = document.getElementById("totalSessions");
const totalMessages = document.getElementById("totalMessages");
const dashboardMessage = document.getElementById("dashboardMsg");


/* =====================================
   Load Dashboard Analytics
===================================== */

async function loadDashboard() {
    try {
        if (dashboardMessage) {
            dashboardMessage.textContent = "Loading dashboard...";
        }

        const response = await api("/analytics");

        if (!response) {
            throw new Error("Invalid dashboard response.");
        }

        if (totalDocuments) {
            totalDocuments.textContent =
                Number(response.total_documents ?? 0).toLocaleString();
        }

        if (totalSessions) {
            totalSessions.textContent =
                Number(response.total_sessions ?? 0).toLocaleString();
        }

        if (totalMessages) {
            totalMessages.textContent =
                Number(response.total_messages ?? 0).toLocaleString();
        }

        if (dashboardMessage) {
            dashboardMessage.textContent =
                "Dashboard updated successfully.";
            dashboardMessage.className = "text-success small";
        }

    } catch (error) {
        console.error("Dashboard error:", error);

        if (dashboardMessage) {
            dashboardMessage.textContent =
                "Unable to load dashboard data: " + error.message;
            dashboardMessage.className = "text-danger small";
        }
    }
}


/* =====================================
   Initial Load
===================================== */

loadDashboard();
