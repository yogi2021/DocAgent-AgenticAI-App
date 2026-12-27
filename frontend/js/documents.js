
/* =====================================
   DocAgent - Documents Module
===================================== */

// HTML Elements
const documentsTable = document.getElementById("rows");

const documentsStatus =
    document.getElementById("documentsMsg");

const refreshButton =
    document.getElementById("refreshDocuments");


/* =====================================
   Format File Size
===================================== */

function formatFileSize(bytes) {

    if (!bytes || bytes <= 0) {
        return "Unknown";
    }

    if (bytes < 1024) {
        return bytes + " B";
    }

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(2) + " KB";
    }

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";

}


/* =====================================
   Get File Type
===================================== */

function getFileType(filename) {

    if (!filename || !filename.includes(".")) {
        return "Unknown";
    }

    return filename.split(".").pop().toUpperCase();

}


/* =====================================
   Load Documents
===================================== */

async function loadDocuments() {

    if (!documentsTable) return;

    documentsTable.innerHTML = `
        <tr>
            <td colspan="4" class="text-center text-muted">
                Loading documents...
            </td>
        </tr>
    `;

    try {

        const response = await api("/documents");

        const documents = Array.isArray(response)
            ? response
            : response.documents || [];

        documentsTable.innerHTML = "";

        if (documents.length === 0) {

            documentsTable.innerHTML = `
                <tr>
                    <td colspan="4" class="text-center text-muted py-4">
                        No documents uploaded yet.
                    </td>
                </tr>
            `;

            if (documentsStatus) {
                documentsStatus.textContent = "";
            }

            return;
        }

        documents.forEach((doc) => {

            const row = document.createElement("tr");

            // Document Name
            const nameCell = document.createElement("td");

            nameCell.textContent =
                doc.filename || doc.name || "Untitled document";


            // File Type
            const typeCell = document.createElement("td");

            typeCell.textContent =
                doc.file_type || getFileType(doc.filename || doc.name);


            // File Size
            const sizeCell = document.createElement("td");

            sizeCell.textContent =
                formatFileSize(doc.size);


            // Action
            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";

            deleteButton.className =
                "btn btn-outline-danger btn-sm";

            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async () => {

                await deleteDocument(doc.id, deleteButton);

            });

            actionCell.appendChild(deleteButton);

            row.appendChild(nameCell);
            row.appendChild(typeCell);
            row.appendChild(sizeCell);
            row.appendChild(actionCell);

            documentsTable.appendChild(row);

        });

        if (documentsStatus) {
            documentsStatus.textContent =
                `${documents.length} document(s) found.`;
        }

    } catch (error) {

        documentsTable.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-danger py-4">
                    Unable to load documents.
                </td>
            </tr>
        `;

        if (documentsStatus) {
            documentsStatus.textContent = error.message;
        }

    }

}


/* =====================================
   Delete Document
===================================== */

async function deleteDocument(documentId, button) {

    if (!documentId) {
        alert("Document ID not found.");
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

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
   Refresh Documents
===================================== */

if (refreshButton) {

    refreshButton.addEventListener("click", () => {

        loadDocuments();

    });

}


/* =====================================
   Initial Load
===================================== */

loadDocuments();
