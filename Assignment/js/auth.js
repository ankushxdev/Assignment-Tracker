/* =========================================
   AUTHENTICATION AND REGISTRATION
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    const storage = window.AssignmentStorage;
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    // Demo administrator account for local project evaluation only.
    const adminEmail = "admin@assignmenttracker.local";
    const users = storage.getUsers();
    const adminExists = users.some(function (user) { return user.email === adminEmail; });

    if (!adminExists) {
        storage.registerUser({
            name: "Administrator",
            email: adminEmail,
            password: "Admin@123",
            role: "admin"
        });
    }

    function redirectUser(role) {
        const routes = {
            student: "student/dashboard.html",
            instructor: "instructor/dashboard.html",
            admin: "admin/dashboard.html"
        };
        window.location.href = routes[role] || "index.html";
    }

    function showMessage(form, message, type) {
        let messageBox = form.querySelector(".form-message");
        if (!messageBox) {
            messageBox = document.createElement("p");
            messageBox.className = "form-message";
            messageBox.setAttribute("role", "status");
            messageBox.setAttribute("aria-live", "polite");
            form.appendChild(messageBox);
        }
        messageBox.textContent = message;
        messageBox.className = "form-message " + (type === "success" ? "form-success" : "form-error");
    }

    if (loginForm) {
        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const identifier = document.getElementById("identifier").value.trim();
            const password = document.getElementById("password").value;
            const user = storage.authenticateUser(identifier, password);

            if (!user) {
                showMessage(loginForm, "Invalid registration number/email or password.", "error");
                return;
            }

            storage.setSession(user);
            showMessage(loginForm, "Login successful! Redirecting...", "success");
            setTimeout(function () { redirectUser(user.role); }, 500);
        });
    }

    if (registerForm) {
        const roleSelect = document.getElementById("role");
        const registrationField = document.getElementById("registrationNumberField");
        const registrationInput = document.getElementById("registrationNumber");

        function updateRegistrationField() {
            const isStudent = roleSelect.value === "student";
            registrationField.hidden = !isStudent;
            registrationInput.required = isStudent;
        }

        roleSelect.addEventListener("change", updateRegistrationField);
        updateRegistrationField();

        registerForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;
            const confirmPassword = document.getElementById("confirmPassword").value;
            const role = roleSelect.value;
            const registrationNumber = registrationInput.value.trim();

            if (!name || !email || !password || !confirmPassword) {
                showMessage(registerForm, "Please fill in all required fields.", "error");
                return;
            }

            if (password.length < 8) {
                showMessage(registerForm, "Password must contain at least 8 characters.", "error");
                return;
            }

            if (password !== confirmPassword) {
                showMessage(registerForm, "Passwords do not match.", "error");
                return;
            }

            if (role !== "student" && role !== "instructor") {
                showMessage(registerForm, "Please select a valid role.", "error");
                return;
            }

            if (role === "student" && !/^\d+$/.test(registrationNumber)) {
                showMessage(registerForm, "Registration number must contain digits only.", "error");
                return;
            }

            const result = storage.registerUser({
                name: name,
                email: email,
                password: password,
                role: role,
                registrationNumber: registrationNumber
            });

            if (!result.success) {
                showMessage(registerForm, result.message, "error");
                return;
            }

            showMessage(registerForm, "Registration successful! Please login.", "success");
            registerForm.reset();
            updateRegistrationField();
            setTimeout(function () { window.location.href = "login.html"; }, 1000);
        });
    }
});
