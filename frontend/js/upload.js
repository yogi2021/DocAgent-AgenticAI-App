
/* =====================================
   DocAgent - Upload Module
===================================== */


/* =====================================
   Handle Document Upload
===================================== */

async function handleDocumentUpload(
    fileInput,
    statusElement,
    button = null
) {
    if (!fileInput || !statusElement) {
        return null;
    }

    const file = fileInput.files[0];

    if (!file) {
        statusElement.textContent = "Please select a document.";
        statusElement.className = "small text-danger";
        return null;
    }

    // Allowed extensions
    const allowedExtensions = [
        "pdf",
        "csv",
        "xlsx",
        "txt",
        "json"
    ];

    const extension = file.name
        .split(".")
        .pop()
        .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
        statusElement.textContent = "Unsupported file format.";
        statusElement.className = "small text-danger";
        return null;
    }

    // Maximum file size: 20 MB
    const maxSize = 20 * 1024 * 1024;

    if (file.size > maxSize) {
        statusElement.textContent =
            "File size must be less than 20 MB.";

        statusElement.className = "small text-danger";
        return null;
    }

    // Loading state
    statusElement.textContent = "Uploading document...";
    statusElement.className = "small text-muted";

    if (button) {
        button.disabled = true;
        button.textContent = "Uploading...";
    }

    try {
        const response = await upload(fileInput);

        statusElement.textContent =
            response?.message || "Document uploaded successfully!";

        statusElement.className = "small text-success";

        fileInput.value = "";

        return response;

    } catch (error) {
        statusElement.textContent =
            "Upload failed: " + error.message;

        statusElement.className = "small text-danger";

        return null;

    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = "Upload Document";
        }
    }
}


/* =====================================
   Standalone Upload Page
===================================== */

const uploadForm = document.getElementById("form");
const uploadFileInput = document.getElementById("file");
const uploadStatus = document.getElementById("msg");
const uploadButton = document.getElementById("uploadBtn");

if (
    document.body.dataset.page === "upload" &&
    uploadForm &&
    uploadFileInput &&
    uploadStatus
) {
    uploadForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        await handleDocumentUpload(
            uploadFileInput,
            uploadStatus,
            uploadButton
        );
    });
}
