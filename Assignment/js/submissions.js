/* =========================================
   STUDENT SUBMISSION MANAGEMENT
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    const storage = window.AssignmentStorage;
    const user = storage.getCurrentUser();

    if (!user || user.role !== "student") {
        window.location.href = "../login.html";
        return;
    }

    const escape = storage.escapeHTML;
    const submissionForm = document.getElementById("submissionForm");
    const historyTable = document.getElementById("submissionHistory");
    const assignmentSelect = document.getElementById("assignment");

    function formatDate(date) {
        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
        });
    }

    function loadAssignments() {
        if (!assignmentSelect) return;
        const assignments = storage.getAssignments();
        assignmentSelect.innerHTML = '<option value="">Choose Assignment</option>';

        assignments.forEach(function (item) {
            const option = document.createElement("option");
            option.value = item.id;
            option.textContent = item.title + " (" + item.course + ")";
            assignmentSelect.appendChild(option);
        });
    }

    function renderHistory() {
        if (!historyTable) return;
        const submissions = storage.getSubmissions().filter(function (item) {
            return item.studentId === user.id;
        });

        historyTable.innerHTML = submissions.map(function (item) {
            const assignments = storage.getAssignments();
            const assignment = assignments.find(function (entry) { return entry.id === item.assignmentId; });
            const assignmentTitle = assignment ? assignment.title : "Deleted Assignment";
            let fileLink = "—";

            if (item.fileDataURL) {
                fileLink = '<a href="' + escape(item.fileDataURL) + '" download="' + escape(item.fileName) + '">Download</a>';
            } else if (item.submissionLink) {
                fileLink = '<a href="' + escape(item.submissionLink) + '" target="_blank" rel="noopener">Open link</a>';
            }

            return '<tr>' +
                '<td>' + escape(assignmentTitle) + '</td>' +
                '<td>' + formatDate(item.submittedAt) + '</td>' +
                '<td>' + (item.fileName ? 'File' : 'Link') + '</td>' +
                '<td>' + fileLink + '</td>' +
                '<td><span class="status ' + escape(item.status) + '">' + escape(item.status) + '</span></td>' +
                '<td>' + escape(item.feedback || "Awaiting Review") + '</td>' +
                '</tr>';
        }).join("") || '<tr><td colspan="6">No submissions found.</td></tr>';
    }

    function saveSubmission(fileDataURL, file) {
        const assignmentID = assignmentSelect.value;
        const linkInput = document.getElementById("submissionLink");
        const remarksInput = document.getElementById("remarks");
        const link = linkInput.value.trim();
        const assignment = storage.getAssignments().find(function (item) { return item.id === assignmentID; });

        if (!assignment) {
            alert("Please select a valid assignment.");
            return;
        }

        if (!file && !link) {
            alert("Please upload a file or provide a submission link.");
            return;
        }

        if (link && link.indexOf("https://") !== 0 && link.indexOf("http://") !== 0) {
            alert("Submission links must begin with http:// or https://.");
            return;
        }

        const existing = storage.getSubmissions().find(function (item) {
            return item.assignmentId === assignmentID && item.studentId === user.id;
        });

        if (existing && existing.status !== "resubmit") {
            alert("You have already submitted this assignment.");
            return;
        }

        const submissionData = {
            assignmentId: assignmentID,
            studentId: user.id,
            studentName: user.name,
            registrationNumber: user.registrationNumber || "",
            fileName: file ? file.name : "",
            fileType: file ? file.type : "",
            fileSize: file ? file.size : 0,
            fileDataURL: fileDataURL || "",
            submissionLink: link,
            remarks: remarksInput.value.trim()
        };

        let savedSubmission;
        if (existing) {
            const updated = storage.updateSubmission(existing.id, {
                fileName: submissionData.fileName,
                fileType: submissionData.fileType,
                fileSize: submissionData.fileSize,
                fileDataURL: submissionData.fileDataURL,
                submissionLink: submissionData.submissionLink,
                remarks: submissionData.remarks,
                submittedAt: new Date().toISOString(),
                status: "submitted"
            });
            savedSubmission = updated ? existing : null;
        } else {
            savedSubmission = storage.addSubmission(submissionData);
        }

        if (!savedSubmission) {
            alert("Unable to save submission. Browser storage may be full.");
            return;
        }

        const submittedAt = existing ? new Date() : new Date(savedSubmission.submittedAt);
        if (submittedAt > new Date(assignment.deadline)) {
            storage.updateSubmission(savedSubmission.id, { status: "late" });
        }

        alert("Assignment submitted successfully!");
        submissionForm.reset();
        window.location.href = "submissions.html";
    }

    if (submissionForm) {
        submissionForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const fileInput = document.getElementById("file");
            const file = fileInput.files[0];

            if (file && file.size > 300 * 1024) {
                alert("For this browser-storage demo, please keep files under 300 KB.");
                return;
            }

            if (!file) {
                saveSubmission("", null);
                return;
            }

            const reader = new FileReader();
            reader.onload = function () {
                saveSubmission(reader.result, file);
            };
            reader.onerror = function () {
                alert("The selected file could not be read.");
            };
            reader.readAsDataURL(file);
        });
    }

    loadAssignments();
    renderHistory();
});
