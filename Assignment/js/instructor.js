/* =========================================
   INSTRUCTOR DASHBOARD AND REVIEW
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    const storage = window.AssignmentStorage;
    const user = storage.getCurrentUser();

    if (!user || user.role !== "instructor") {
        window.location.href = "../login.html";
        return;
    }

    const escape = storage.escapeHTML;
    const assignmentForm = document.getElementById("assignmentForm");
    const evaluationForm = document.getElementById("evaluationForm");
    const submissionTable = document.getElementById("studentSubmissionList");
    const searchInput = document.getElementById("reviewSearch");
    const statusFilter = document.getElementById("reviewStatus");
    const filterForm = document.getElementById("reviewFilterForm");

    function getMyAssignments() {
        return storage.getAssignments().filter(function (item) {
            return item.instructorId === user.id || item.instructorId === "demo-instructor";
        });
    }

    function getMySubmissions() {
        const assignmentIDs = getMyAssignments().map(function (item) { return item.id; });
        return storage.getSubmissions().filter(function (item) {
            return assignmentIDs.includes(item.assignmentId);
        });
    }

    function formatDate(date) {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit", month: "short", year: "numeric"
        });
    }

    function setValue(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    }

    // Instructor dashboard summary
    const assignments = getMyAssignments();
    const submissions = getMySubmissions();

    setValue("totalAssignments", assignments.length);
    setValue("totalSubmissions", submissions.length);
    setValue("pendingReviews", submissions.filter(function (item) {
        return item.status === "submitted" || item.status === "late";
    }).length);
    setValue("reviewedSubmissions", submissions.filter(function (item) {
        return item.status === "reviewed";
    }).length);

    const instructorAssignments = document.getElementById("instructorAssignments");
    if (instructorAssignments) {
        instructorAssignments.innerHTML = assignments.map(function (item) {
            const count = storage.getSubmissions().filter(function (sub) {
                return sub.assignmentId === item.id;
            }).length;
            const guideline = item.guidelineDataURL
                ? '<a href="' + escape(item.guidelineDataURL) + '" download="' + escape(item.guidelineFileName) + '">Download guideline</a>'
                : "No guideline";

            return '<tr>' +
                '<td>' + escape(item.title) + '</td>' +
                '<td>' + escape(item.course) + '</td>' +
                '<td>' + formatDate(item.deadline) + '</td>' +
                '<td>' + count + '</td>' +
                '<td>' + guideline + '</td>' +
                '<td><a href="submissions.html">View Submissions</a> ' +
                '<button type="button" data-delete-id="' + escape(item.id) + '">Delete</button></td>' +
                '</tr>';
        }).join("") || '<tr><td colspan="6">No assignments created yet.</td></tr>';

        instructorAssignments.addEventListener("click", function (event) {
            const id = event.target.getAttribute("data-delete-id");
            if (!id) return;

            if (!confirm("Are you sure you want to delete this assignment?")) return;

            const assignment = storage.getAssignments().find(function (item) { return item.id === id; });
            if (!assignment || assignment.instructorId !== user.id) {
                alert("You cannot delete this assignment.");
                return;
            }

            storage.deleteAssignment(id);
            alert("Assignment deleted successfully.");
            window.location.reload();
        });
    }

    // Create assignment and optionally save a small guideline file.
    if (assignmentForm) {
        assignmentForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const title = document.getElementById("title").value.trim();
            const course = document.getElementById("course").value;
            const description = document.getElementById("description").value.trim();
            const deadline = document.getElementById("deadline").value;
            const totalMarks = Number(document.getElementById("totalMarks").value);
            const instructions = document.getElementById("instructions").value.trim();
            const guidelineInput = document.getElementById("guidelineFile");
            const guidelineFile = guidelineInput ? guidelineInput.files[0] : null;

            if (!title || !course || !description || !deadline || !totalMarks) {
                alert("Please complete all required fields.");
                return;
            }

            if (isNaN(totalMarks) || totalMarks < 1) {
                alert("Please enter valid total marks.");
                return;
            }

            if (new Date(deadline) <= new Date()) {
                alert("Please select a future deadline.");
                return;
            }

            if (guidelineFile && guidelineFile.size > 300 * 1024) {
                alert("For this browser-storage demo, guideline files must be under 300 KB.");
                return;
            }

            function saveAssignment(guidelineDataURL) {
                const result = storage.addAssignment({
                    title: title,
                    course: course,
                    description: description,
                    deadline: deadline,
                    totalMarks: totalMarks,
                    instructions: instructions,
                    instructorId: user.id,
                    guidelineFileName: guidelineFile ? guidelineFile.name : "",
                    guidelineDataURL: guidelineDataURL || ""
                });

                if (!result) {
                    alert("Unable to create assignment. Browser storage may be full.");
                    return;
                }

                alert("Assignment created successfully!");
                assignmentForm.reset();
                window.location.href = "dashboard.html";
            }

            if (!guidelineFile) {
                saveAssignment("");
                return;
            }

            const reader = new FileReader();
            reader.onload = function () { saveAssignment(reader.result); };
            reader.onerror = function () { alert("The guideline file could not be read."); };
            reader.readAsDataURL(guidelineFile);
        });
    }

    // Display submissions with student registration numbers.
    function renderSubmissions() {
        if (!submissionTable) return;

        const search = searchInput.value.toLowerCase().trim();
        const status = statusFilter.value;
        const filtered = getMySubmissions().filter(function (item) {
            const studentName = (item.studentName || "").toLowerCase();
            const registrationNumber = (item.registrationNumber || "").toLowerCase();
            const matchesSearch = studentName.includes(search) || registrationNumber.includes(search);
            const matchesStatus = !status || item.status === status;
            return matchesSearch && matchesStatus;
        });

        submissionTable.innerHTML = filtered.map(function (item) {
            const assignment = storage.getAssignments().find(function (entry) {
                return entry.id === item.assignmentId;
            });
            const assignmentTitle = assignment ? assignment.title : "Deleted Assignment";
            const attachment = item.fileDataURL
                ? '<a href="' + escape(item.fileDataURL) + '" download="' + escape(item.fileName) + '">Download</a>'
                : (item.submissionLink ? '<a href="' + escape(item.submissionLink) + '" target="_blank" rel="noopener">Open link</a>' : "—");

            return '<tr>' +
                '<td>' + escape(item.studentName) + '</td>' +
                '<td>' + escape(item.registrationNumber || "—") + '</td>' +
                '<td>' + escape(assignmentTitle) + '</td>' +
                '<td>' + formatDate(item.submittedAt) + '</td>' +
                '<td>' + attachment + '</td>' +
                '<td>' + (item.status === "late" ? "Yes" : "No") + '</td>' +
                '<td><span class="status ' + escape(item.status) + '">' + escape(item.status) + '</span></td>' +
                '<td><a href="#reviewForm" data-review-id="' + escape(item.id) + '">Review</a></td>' +
                '</tr>';
        }).join("") || '<tr><td colspan="8">No student submissions found.</td></tr>';
    }

    if (submissionTable) {
        renderSubmissions();
        filterForm.addEventListener("submit", function (event) {
            event.preventDefault();
            renderSubmissions();
        });
        searchInput.addEventListener("input", renderSubmissions);
        statusFilter.addEventListener("change", renderSubmissions);
    }

    // Select a submission to review.
    if (submissionTable && evaluationForm) {
        submissionTable.addEventListener("click", function (event) {
            const submissionID = event.target.getAttribute("data-review-id");
            if (!submissionID) return;

            const submission = storage.getSubmissions().find(function (item) { return item.id === submissionID; });
            if (!submission) return;

            document.getElementById("selectedSubmissionId").value = submission.id;
            document.getElementById("studentName").value = submission.studentName || "";
            document.getElementById("studentRegistrationNumber").value = submission.registrationNumber || "";
            document.getElementById("marks").value = submission.marks === null ? "" : submission.marks;
            document.getElementById("feedback").value = submission.feedback || "";

            const assignment = storage.getAssignments().find(function (item) { return item.id === submission.assignmentId; });
            if (assignment) document.getElementById("marks").max = assignment.totalMarks;
        });
    }

    // Save marks and feedback.
    if (evaluationForm) {
        evaluationForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const submissionID = document.getElementById("selectedSubmissionId").value;
            if (!submissionID) {
                alert("Please select a student submission first.");
                return;
            }

            const submission = storage.getSubmissions().find(function (item) { return item.id === submissionID; });
            if (!submission) {
                alert("Submission not found.");
                return;
            }

            const assignment = storage.getAssignments().find(function (item) { return item.id === submission.assignmentId; });
            if (!assignment || (assignment.instructorId !== user.id && assignment.instructorId !== "demo-instructor")) {
                alert("You cannot review this submission.");
                return;
            }

            const marks = Number(document.getElementById("marks").value);
            const feedback = document.getElementById("feedback").value.trim();
            const reviewResult = document.getElementById("reviewResult").value;

            if (isNaN(marks) || marks < 0 || marks > assignment.totalMarks) {
                alert("Marks must be between 0 and " + assignment.totalMarks + ".");
                return;
            }

            const updated = storage.updateSubmission(submissionID, {
                marks: marks,
                feedback: feedback,
                status: reviewResult === "reviewed" ? "reviewed" : "resubmit"
            });

            if (!updated) {
                alert("Unable to save evaluation.");
                return;
            }

            alert("Evaluation saved successfully!");
            evaluationForm.reset();
            renderSubmissions();
        });
    }
});
