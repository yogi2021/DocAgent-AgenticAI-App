
/* =====================================
   DocAgent - Documents Module
===================================== */

// HTML Elements
const documentsTable = document.getElementById("rows");
const documentsStatus = document.getElementById("documentsMsg");
const refreshButton = document.getElementById("refreshDocuments");


/* =====================================
   Format File Size
===================================== */

function formatFileSize(bytes) {
    const size = Number(bytes);

    if (!Number.isFinite(size) || size < 0) {
        return "Unknown";
    }

    if (size < 1024) {
        return size + " B";
    }

    if (size < 1024 * 1024) {
        return (size / 1024).toFixed(2) + " KB";
    }

    return (size / (1024 * 1024)).toFixed(2) + " MB";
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

    documentsTable.replaceChildren();

    const loadingRow = document.createElement("tr");
    const loadingCell = document.createElement("td");

    loadingCell.colSpan = 4;
    loadingCell.className = "text-center text-muted";
    loadingCell.textContent = "Loading documents...";

    loadingRow.appendChild(loadingCell);
    documentsTable.appendChild(loadingRow);

    try {
        const response = await api("/documents");

        const documents = Array.isArray(response)
            ? response
            : response?.documents || [];

        documentsTable.replaceChildren();

        if (documents.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 4;
            cell.className = "text-center text-muted py-4";
            cell.textContent = "No documents uploaded yet.";

            row.appendChild(cell);
            documentsTable.appendChild(row);

            if (documentsStatus) {
                documentsStatus.textContent = "";
            }

            return;
        }

        documents.forEach((doc) => {
            const row = document.createElement("tr");

            const filename = doc.filename || doc.name || "Untitled document";

            // Document Name
            const nameCell = document.createElement("td");
            nameCell.textContent = filename;

            // File Type
            const typeCell = document.createElement("td");
            typeCell.textContent =
                doc.file_type || getFileType(filename);

            // File Size
            const sizeCell = document.createElement("td");
            sizeCell.textContent = formatFileSize(doc.size);

            // Action
            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "btn btn-outline-danger btn-sm";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async () => {
                await deleteDocument(doc.id, deleteButton);
            });

            actionCell.appendChild(deleteButton);

            row.append(
                nameCell,
                typeCell,
                sizeCell,
                actionCell
            );

            documentsTable.appendChild(row);
        });

        if (documentsStatus) {
            documentsStatus.textContent =
                `${documents.length} document(s) found.`;
        }

    } catch (error) {
        documentsTable.replaceChildren();

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.className = "text-center text-danger py-4";
        cell.textContent = "Unable to load documents.";

        row.appendChild(cell);
        documentsTable.appendChild(row);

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

            documentsStatus.className = "text-success small";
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
    refreshButton.addEventListener("click", loadDocuments);
}


/* =====================================
   Initial Load
===================================== */

loadDocuments();
