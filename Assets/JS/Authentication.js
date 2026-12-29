
/* SGMS - Authentication interactions */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. Password visibility toggle
    // ==========================================

    const passwordFields = document.querySelectorAll(
        'input[type="password"]'
    );

    passwordFields.forEach(field => {

        const toggle = document.createElement("button");

        toggle.type = "button";
        toggle.textContent = "Show";
        toggle.className = "password-toggle";

        toggle.setAttribute("aria-label", "Show password");

        toggle.style.cssText = `
            margin-top: 7px;
            padding: 6px 10px;
            border: 1px solid #CBD5E1;
            border-radius: 5px;
            background: #F8FAFC;
            color: #0C447C;
            cursor: pointer;
        `;

        field.insertAdjacentElement("afterend", toggle);

        toggle.addEventListener("click", () => {

            const visible = field.type === "password";

            field.type = visible ? "text" : "password";

            toggle.textContent = visible ? "Hide" : "Show";

            toggle.setAttribute(
                "aria-label",
                visible ? "Hide password" : "Show password"
            );

        });

    });


    // ==========================================
    // 2. Login functionality
    // ==========================================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        const emailInput = document.getElementById("email");
        const passwordInput = document.getElementById("password");
        const roleInput = document.getElementById("role");

        const loginButton = document.getElementById("loginButton");
        const loginMessage = document.getElementById("loginMessage");


        // Display messages
        function showLoginMessage(message, type = "error") {

            loginMessage.textContent = message;

            loginMessage.hidden = false;

            loginMessage.className = `form-message ${type}`;

        }


        // Handle login submission
        loginForm.addEventListener("submit", async event => {

            event.preventDefault();

            // Browser validation
            if (!loginForm.checkValidity()) {

                loginForm.reportValidity();

                return;

            }

            const email = emailInput.value.trim();
            const password = passwordInput.value;
            const selectedRole = roleInput.value;

            // Prevent empty values
            if (!email || !password || !selectedRole) {

                showLoginMessage(
                    "Please complete all fields."
                );

                return;

            }

            // Disable button during request
            loginButton.disabled = true;
            loginButton.textContent = "Logging in...";

            loginMessage.hidden = true;

            try {

                // Send credentials to PHP backend
                const response = await fetch(
                    "/api/login.php",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        credentials: "same-origin",

                        body: JSON.stringify({
                            email: email,
                            password: password
                        })
                    }
                );

                const data = await response.json();

                // Check API response
                if (!response.ok || !data.success) {

                    throw new Error(
                        data.message || "Login failed."
                    );

                }


                // ==================================
                // 3. Verify selected role
                // ==================================

                if (data.user.role !== selectedRole) {

                    // End the session if the selected role is incorrect
                    await fetch("/api/logout.php", {
                        method: "POST",
                        credentials: "same-origin"
                    });

                    throw new Error(
                        "The selected role does not match your account."
                    );

                }


                // ==================================
                // 4. Redirect according to user role
                // ==================================

           const dashboards = {

    admin: "../Admin/admin-dashboard.html",

    instructor: "../Instructor/instructor-dashboard.html",

    student: "../Student/student-dashboard.html"

};

                const destination = dashboards[data.user.role];

                if (!destination) {

                    await fetch("/api/logout.php", {
                        method: "POST",
                        credentials: "same-origin"
                    });

                    throw new Error(
                        "No dashboard is configured for this account."
                    );

                }

                // Successful login
                showLoginMessage(
                    "Login successful! Redirecting...",
                    "success"
                );

                window.location.href = destination;


            } catch (error) {

                console.error("Login error:", error);

                showLoginMessage(
                    error.message || "Unable to connect to the server."
                );

                loginButton.disabled = false;
                loginButton.textContent = "Login";

            }

        });

    }


    // ==========================================
    // 5. Password confirmation for registration
    //    and other authentication forms
    // ==========================================

    document.querySelectorAll("form").forEach(form => {

        if (form.id === "loginForm") {
            return;
        }

        form.addEventListener("submit", event => {

            const password = form.querySelector(
                'input[name="password"]'
            );

            const confirm = form.querySelector(
                'input[name="confirm_password"]'
            );

            const confirmHyphen = form.querySelector(
                'input[name="confirm-password"]'
            );

            if (password && (confirm || confirmHyphen)) {

                const confirmation = confirm || confirmHyphen;

                if (password.value !== confirmation.value) {

                    event.preventDefault();

                    confirmation.setCustomValidity(
                        "Passwords do not match."
                    );

                    confirmation.reportValidity();

                    confirmation.addEventListener(
                        "input",
                        () => confirmation.setCustomValidity(""),
                        { once: true }
                    );

                    return;

                }

            }

            if (!form.checkValidity()) {

                event.preventDefault();

                form.reportValidity();

                return;

            }

            // Other forms still require their respective backend APIs
            event.preventDefault();

            const page = location.pathname.toLowerCase();

            let message =
                "Your information passed browser validation.";

            if (page.includes("register")) {

                message =
                    "Registration requires the backend registration API.";

            } else if (page.includes("instructor-request")) {

                message =
                    "Instructor account requests require backend processing.";

            } else if (page.includes("forgot-password")) {

                message =
                    "Password reset requires backend email functionality.";

            }

            window.SGMS?.showMessage(form, message);

        });

    });

});
