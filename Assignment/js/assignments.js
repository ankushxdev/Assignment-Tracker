/* =========================================
   STUDENT ASSIGNMENT LIST
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    const storage = window.AssignmentStorage;
    const user = storage.getCurrentUser();

    if (!user || user.role !== "student") {
        window.location.href = "../login.html";
        return;
    }

    const searchInput = document.getElementById("searchAssignment");
    const courseFilter = document.getElementById("courseFilter");
    const statusFilter = document.getElementById("statusFilter");
    const filterForm = document.getElementById("filterForm");
    const assignmentList = document.getElementById("assignmentList");
    const escape = storage.escapeHTML;

    function getStatus(assignment) {
        const submissions = storage.getSubmissions();
        const submission = submissions.find(function (item) {
            return item.assignmentId === assignment.id && item.studentId === user.id;
        });

        if (submission) return submission.status;
        if (new Date(assignment.deadline) < new Date()) return "late";
        return "pending";
    }

    function displayDate(date) {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit", month: "short", year: "numeric"
        });
    }

    function renderAssignments() {
        const search = searchInput.value.toLowerCase().trim();
        const course = courseFilter.value;
        const status = statusFilter.value;
        let assignments = storage.getAssignments();

        assignments = assignments.filter(function (item) {
            const matchesSearch = item.title.toLowerCase().includes(search);
            const matchesCourse = !course || item.course === course;
            const matchesStatus = !status || getStatus(item) === status;
            return matchesSearch && matchesCourse && matchesStatus;
        });

        if (assignments.length === 0) {
            assignmentList.innerHTML = '<tr><td colspan="6">No assignments found.</td></tr>';
            return;
        }

        assignmentList.innerHTML = assignments.map(function (item) {
            const currentStatus = getStatus(item);
            const guideline = item.guidelineDataURL
                ? '<a href="' + escape(item.guidelineDataURL) + '" download="' + escape(item.guidelineFileName) + '">Download</a>'
                : "Not provided";
            const action = currentStatus === "submitted" || currentStatus === "reviewed"
                ? '<a href="submissions.html">View Submission</a>'
                : '<a href="submit.html">Submit</a>';

            return '<tr>' +
                '<td>' + escape(item.title) + '</td>' +
                '<td>' + escape(item.course) + '</td>' +
                '<td>' + displayDate(item.deadline) + '</td>' +
                '<td><span class="status ' + escape(currentStatus) + '">' + escape(currentStatus) + '</span></td>' +
                '<td>' + guideline + '</td>' +
                '<td>' + action + '</td>' +
                '</tr>';
        }).join("");
    }

    filterForm.addEventListener("submit", function (event) {
        event.preventDefault();
        renderAssignments();
    });
    searchInput.addEventListener("input", renderAssignments);
    courseFilter.addEventListener("change", renderAssignments);
    statusFilter.addEventListener("change", renderAssignments);

    renderAssignments();
});
