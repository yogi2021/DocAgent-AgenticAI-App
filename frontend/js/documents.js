
/* =====================================
   DocAgent - Documents Module
===================================== */

// HTML Elements
const documentsContainer =
    document.getElementById("documentsList") ||
    document.getElementById("documentList") ||
    document.getElementById("documents");

const documentsStatus =
    document.getElementById("documentsMsg");


/* =====================================
   Load Documents
===================================== */

async function loadDocuments() {

    if (!documentsContainer) return;

    documentsContainer.innerHTML =
        '<p class="text-muted">Loading documents...</p>';

    try {

        const response = await api("/documents");

        const documents = Array.isArray(response)
            ? response
            : response.documents || [];

        documentsContainer.innerHTML = "";

        if (documents.length === 0) {

            documentsContainer.innerHTML = `
                <p class="text-muted text-center py-4">
                    No documents uploaded yet.
                </p>
            `;

            return;
        }

        documents.forEach((document) => {

            const card = document.createElement("div");

            card.className =
                "card mb-3 shadow-sm";

            const body = document.createElement("div");

            body.className =
                "card-body d-flex justify-content-between align-items-center flex-wrap gap-2";

            const details = document.createElement("div");

            const title = document.createElement("h6");

            title.className = "mb-1 fw-semibold";

            title.textContent =
                document.filename ||
                document.name ||
                "Untitled document";

            const date = document.createElement("small");

            date.className = "text-muted";

            date.textContent =
                document.uploaded_at
                    ? "Uploaded: " + document.uploaded_at
                    : "Uploaded document";

            details.appendChild(title);
            details.appendChild(date);

            const deleteButton =
                document.createElement("button");

            deleteButton.type = "button";

            deleteButton.className =
                "btn btn-outline-danger btn-sm";

            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async () => {

                await deleteDocument(
                    document.id,
                    deleteButton
                );

            });

            body.appendChild(details);
            body.appendChild(deleteButton);

            card.appendChild(body);

            documentsContainer.appendChild(card);

        });

    } catch (error) {

        documentsContainer.innerHTML = `
            <p class="text-danger">
                Unable to load documents: ${error.message}
            </p>
        `;

    }

}


/* =====================================
   Delete Document
===================================== */

async function deleteDocument(documentId, button) {

    if (!confirm("Are you sure you want to delete this document?")) {
        return;
    }

    button.disabled = true;
    button.textContent = "Deleting...";

    try {

        await api(
            "/documents/" + encodeURIComponent(documentId),
            {
                method: "DELETE"
            }
        );

        if (documentsStatus) {
            documentsStatus.textContent =
                "Document deleted successfully.";
        }

        await loadDocuments();

    } catch (error) {

        button.disabled = false;
        button.textContent = "Delete";

        if (documentsStatus) {
            documentsStatus.textContent =
                "Delete failed: " + error.message;
        }

    }

}


/* =====================================
   Initial Load
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    loadDocuments();

});
