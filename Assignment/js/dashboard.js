/* =========================================
   STUDENT AND ADMIN DASHBOARD
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    const storage = window.AssignmentStorage;
    const user = storage.getCurrentUser();
    const path = window.location.pathname;
    const isAdminPage = path.includes("/admin/");

    if (!user || user.role !== (isAdminPage ? "admin" : "student")) {
        if (user) {
            const routes = {
                student: "../student/dashboard.html",
                instructor: "../instructor/dashboard.html",
                admin: "../admin/dashboard.html"
            };
            window.location.href = routes[user.role] || "../login.html";
        } else {
            window.location.href = "../login.html";
        }
        return;
    }

    const escape = storage.escapeHTML;

    function setValue(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    }

    function formatDate(date) {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit", month: "short", year: "numeric"
        });
    }

    // Administrator dashboard
    if (isAdminPage) {
        const stats = storage.getStats();
        setValue("totalStudents", stats.totalStudents);
        setValue("totalInstructors", stats.totalInstructors);
        setValue("totalAssignments", stats.totalAssignments);
        setValue("totalSubmissions", stats.totalSubmissions);

        const userList = document.getElementById("userList");
        if (userList) {
            const users = storage.getUsers();
            userList.innerHTML = users.map(function (item) {
                return '<tr><td>' + escape(item.name) + '</td>' +
                    '<td>' + escape(item.registrationNumber || "—") + '</td>' +
                    '<td>' + escape(item.email) + '</td>' +
                    '<td>' + escape(item.role) + '</td><td>Active</td></tr>';
            }).join("") || '<tr><td colspan="5">No users registered.</td></tr>';
        }

        const assignmentList = document.getElementById("adminAssignmentList");
        if (assignmentList) {
            const assignments = storage.getAssignments();
            assignmentList.innerHTML = assignments.map(function (item) {
                const instructor = storage.getUsers().find(function (person) {
                    return person.id === item.instructorId;
                });
                const instructorName = instructor ? instructor.name : "Demo Instructor";
                const count = storage.getSubmissions().filter(function (sub) {
                    return sub.assignmentId === item.id;
                }).length;

                return '<tr><td>' + escape(item.title) + '</td>' +
                    '<td>' + escape(item.course) + '</td>' +
                    '<td>' + escape(instructorName) + '</td>' +
                    '<td>' + formatDate(item.deadline) + '</td>' +
                    '<td>' + count + '</td></tr>';
            }).join("") || '<tr><td colspan="5">No assignments available.</td></tr>';
        }
        return;
    }

    // Student dashboard
    setValue("studentWelcomeName", user.name);
    const assignments = storage.getAssignments();
    const submissions = storage.getSubmissions().filter(function (item) {
        return item.studentId === user.id;
    });
    const now = new Date();
    const submittedIDs = submissions.filter(function (item) {
        return item.status !== "resubmit";
    }).map(function (item) { return item.assignmentId; });

    const pending = assignments.filter(function (item) {
        return !submittedIDs.includes(item.id) && new Date(item.deadline) >= now;
    });
    const overdue = assignments.filter(function (item) {
        return !submittedIDs.includes(item.id) && new Date(item.deadline) < now;
    });

    setValue("totalAssignments", assignments.length);
    setValue("pendingAssignments", pending.length);
    setValue("submittedAssignments", submissions.length);
    setValue("overdueAssignments", overdue.length);

    const upcoming = document.getElementById("upcomingAssignments");
    if (upcoming) {
        const sorted = assignments.filter(function (item) {
            return new Date(item.deadline) >= now;
        }).sort(function (a, b) {
            return new Date(a.deadline) - new Date(b.deadline);
        }).slice(0, 5);

        upcoming.innerHTML = sorted.map(function (item) {
            const submission = submissions.find(function (sub) { return sub.assignmentId === item.id; });
            const status = submission ? submission.status : "pending";
            return '<tr><td>' + escape(item.title) + '</td>' +
                '<td>' + escape(item.course) + '</td>' +
                '<td>' + formatDate(item.deadline) + '</td>' +
                '<td><span class="status ' + escape(status) + '">' + escape(status) + '</span></td></tr>';
        }).join("") || '<tr><td colspan="4">No upcoming assignments.</td></tr>';
    }
});
