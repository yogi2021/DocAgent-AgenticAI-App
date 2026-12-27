
/* =====================================
   DocAgent - Upload Module
===================================== */

async function handleDocumentUpload(fileInput, statusElement) {

    const file = fileInput.files[0];

    if (!file) {
        statusElement.textContent = "Please select a document.";
        return;
    }

    const allowedExtensions = [
        "pdf",
        "csv",
        "xlsx",
        "txt",
        "json"
    ];

    const extension = file.name.split(".").pop().toLowerCase();

    // Validate file type
    if (!allowedExtensions.includes(extension)) {
        statusElement.textContent =
            "Unsupported file format.";

        return;
    }

    // Validate file size (20 MB)
    const maxSize = 20 * 1024 * 1024;

    if (file.size > maxSize) {
        statusElement.textContent =
            "File size must be less than 20 MB.";

        return;
    }

    statusElement.textContent = "Uploading document...";

    try {

        const response = await upload(fileInput);

        statusElement.textContent =
            response.message || "Document uploaded successfully!";

        fileInput.value = "";

        return response;

    } catch (error) {

        statusElement.textContent =
            "Upload failed: " + error.message;

        throw error;
    }
}
