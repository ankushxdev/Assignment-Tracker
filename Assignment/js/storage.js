/* =========================================
   ASSIGNMENT TRACKER - LOCAL STORAGE
   Uses the Web Storage API (localStorage).
========================================= */

const AssignmentStorage = (function () {
    const USERS_KEY = "at_users";
    const ASSIGNMENTS_KEY = "at_assignments";
    const SUBMISSIONS_KEY = "at_submissions";
    const SESSION_KEY = "at_session";

    function getData(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch (error) {
            console.error("Storage read error:", error);
            return [];
        }
    }

    function saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error("Storage save error:", error);
            return false;
        }
    }

    function generateID() {
        return Date.now().toString() + Math.floor(Math.random() * 1000000).toString();
    }

    function escapeHTML(value) {
        return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, function (character) {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };
            return entities[character];
        });
    }

    function initialize() {
        if (!localStorage.getItem(USERS_KEY)) {
            saveData(USERS_KEY, []);
        }

        if (!localStorage.getItem(ASSIGNMENTS_KEY)) {
            saveData(ASSIGNMENTS_KEY, [
                {
                    id: generateID(),
                    title: "HTML Project",
                    course: "CSE326",
                    description: "Create a semantic HTML website.",
                    deadline: "2026-11-30T23:59",
                    totalMarks: 30,
                    instructions: "Use semantic HTML, CSS and JavaScript.",
                    instructorId: "demo-instructor",
                    guidelineFileName: "",
                    guidelineDataURL: "",
                    createdAt: new Date().toISOString()
                }
            ]);
        }

        if (!localStorage.getItem(SUBMISSIONS_KEY)) {
            saveData(SUBMISSIONS_KEY, []);
        }
    }

    function getUsers() {
        return getData(USERS_KEY);
    }

    function registerUser(user) {
        const users = getUsers();
        const email = String(user.email || "").trim().toLowerCase();
        const role = user.role;
        let registrationNumber = "";

        if (users.some(function (item) { return item.email.toLowerCase() === email; })) {
            return { success: false, message: "This email is already registered." };
        }

        if (role === "student") {
            registrationNumber = String(user.registrationNumber || "").trim();

            if (!/^\d+$/.test(registrationNumber)) {
                return { success: false, message: "Enter a valid numeric registration number." };
            }

            if (users.some(function (item) { return item.registrationNumber === registrationNumber; })) {
                return { success: false, message: "This registration number is already registered." };
            }
        }

        const newUser = {
            id: generateID(),
            name: String(user.name || "").trim(),
            email: email,
            password: user.password,
            role: role,
            registrationNumber: registrationNumber,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);

        if (!saveData(USERS_KEY, users)) {
            return { success: false, message: "Unable to save your account. Browser storage may be full." };
        }

        return { success: true, user: newUser };
    }

    function authenticateUser(identifier, password) {
        const value = String(identifier || "").trim();
        let user = null;

        if (/^\d+$/.test(value)) {
            user = getUsers().find(function (item) {
                return item.role === "student" && item.registrationNumber === value && item.password === password;
            });
        } else {
            user = getUsers().find(function (item) {
                return item.role !== "student" && item.email.toLowerCase() === value.toLowerCase() && item.password === password;
            });
        }

        return user || null;
    }

    function setSession(user) {
        const session = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            registrationNumber: user.registrationNumber || ""
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }

    function getCurrentUser() {
        try {
            return JSON.parse(localStorage.getItem(SESSION_KEY));
        } catch (error) {
            return null;
        }
    }

    function logout() {
        localStorage.removeItem(SESSION_KEY);
    }

    function getAssignments() {
        return getData(ASSIGNMENTS_KEY);
    }

    function addAssignment(assignment) {
        const assignments = getAssignments();
        const newAssignment = {
            id: generateID(),
            title: assignment.title,
            course: assignment.course,
            description: assignment.description,
            deadline: assignment.deadline,
            totalMarks: assignment.totalMarks,
            instructions: assignment.instructions || "",
            instructorId: assignment.instructorId,
            guidelineFileName: assignment.guidelineFileName || "",
            guidelineDataURL: assignment.guidelineDataURL || "",
            createdAt: new Date().toISOString()
        };

        assignments.push(newAssignment);
        if (!saveData(ASSIGNMENTS_KEY, assignments)) return false;
        return newAssignment;
    }

    function updateAssignment(id, updates) {
        const assignments = getAssignments();
        const index = assignments.findIndex(function (item) { return item.id === id; });
        if (index === -1) return false;

        for (const key in updates) {
            assignments[index][key] = updates[key];
        }
        return saveData(ASSIGNMENTS_KEY, assignments);
    }

    function deleteAssignment(id) {
        const assignments = getAssignments().filter(function (item) { return item.id !== id; });
        return saveData(ASSIGNMENTS_KEY, assignments);
    }

    function getSubmissions() {
        return getData(SUBMISSIONS_KEY);
    }

    function addSubmission(submission) {
        const submissions = getSubmissions();
        const newSubmission = {
            id: generateID(),
            assignmentId: submission.assignmentId,
            studentId: submission.studentId,
            studentName: submission.studentName,
            registrationNumber: submission.registrationNumber || "",
            fileName: submission.fileName || "",
            fileType: submission.fileType || "",
            fileSize: submission.fileSize || 0,
            fileDataURL: submission.fileDataURL || "",
            submissionLink: submission.submissionLink || "",
            remarks: submission.remarks || "",
            submittedAt: new Date().toISOString(),
            status: "submitted",
            marks: null,
            feedback: ""
        };

        submissions.push(newSubmission);
        if (!saveData(SUBMISSIONS_KEY, submissions)) return false;
        return newSubmission;
    }

    function updateSubmission(id, updates) {
        const submissions = getSubmissions();
        const index = submissions.findIndex(function (item) { return item.id === id; });
        if (index === -1) return false;

        for (const key in updates) {
            submissions[index][key] = updates[key];
        }
        return saveData(SUBMISSIONS_KEY, submissions);
    }

    function getStats() {
        const users = getUsers();
        const assignments = getAssignments();
        const submissions = getSubmissions();

        return {
            totalStudents: users.filter(function (user) { return user.role === "student"; }).length,
            totalInstructors: users.filter(function (user) { return user.role === "instructor"; }).length,
            totalAssignments: assignments.length,
            totalSubmissions: submissions.length,
            pendingReviews: submissions.filter(function (item) {
                return item.status === "submitted" || item.status === "late";
            }).length,
            reviewedSubmissions: submissions.filter(function (item) { return item.status === "reviewed"; }).length
        };
    }

    initialize();

    return {
        getUsers: getUsers,
        registerUser: registerUser,
        authenticateUser: authenticateUser,
        setSession: setSession,
        getCurrentUser: getCurrentUser,
        logout: logout,
        getAssignments: getAssignments,
        addAssignment: addAssignment,
        updateAssignment: updateAssignment,
        deleteAssignment: deleteAssignment,
        getSubmissions: getSubmissions,
        addSubmission: addSubmission,
        updateSubmission: updateSubmission,
        getStats: getStats,
        generateID: generateID,
        escapeHTML: escapeHTML
    };
})();

window.AssignmentStorage = AssignmentStorage;

document.addEventListener("click", function (event) {
    if (event.target.tagName === "A" && event.target.textContent.trim() === "Logout") {
        AssignmentStorage.logout();
    }
});
