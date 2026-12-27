
/* =====================================
   DocAgent - Dashboard Module
===================================== */

// Dashboard Elements
const totalDocuments =
    document.getElementById("totalDocuments");

const totalSessions =
    document.getElementById("totalSessions");

const totalMessages =
    document.getElementById("totalMessages");

const dashboardMessage =
    document.getElementById("dashboardMsg");


/* =====================================
   Load Dashboard Analytics
===================================== */

async function loadDashboard() {

    try {

        if (dashboardMessage) {
            dashboardMessage.textContent = "Loading dashboard...";
        }

        // Fetch analytics from backend
        const response = await api("/analytics");

        // Display analytics
        if (totalDocuments) {
            totalDocuments.textContent =
                response.total_documents ?? 0;
        }

        if (totalSessions) {
            totalSessions.textContent =
                response.total_sessions ?? 0;
        }

        if (totalMessages) {
            totalMessages.textContent =
                response.total_messages ?? 0;
        }

        if (dashboardMessage) {
            dashboardMessage.textContent =
                "Dashboard updated successfully.";
        }

    } catch (error) {

        console.error("Dashboard error:", error);

        if (dashboardMessage) {
            dashboardMessage.textContent =
                "Unable to load dashboard data.";
        }

    }

}


/* =====================================
   Initial Load
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    loadDashboard();

});
