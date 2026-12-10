/* SGMS - Authentication interactions */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const passwordFields = document.querySelectorAll('input[type="password"]');

    passwordFields.forEach(field => {
        const wrapper = field.parentElement;
        if (!wrapper) return;
        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.textContent = "Show";
        toggle.className = "password-toggle";
        toggle.setAttribute("aria-label", "Show password");
        toggle.style.cssText = "margin-top:7px;padding:6px 10px;border:1px solid #CBD5E1;border-radius:5px;background:#F8FAFC;color:#0C447C;cursor:pointer;";
        field.insertAdjacentElement("afterend", toggle);
        toggle.addEventListener("click", () => {
            const visible = field.type === "password";
            field.type = visible ? "text" : "password";
            toggle.textContent = visible ? "Hide" : "Show";
            toggle.setAttribute("aria-label", visible ? "Hide password" : "Show password");
        });
    });

    document.querySelectorAll("form").forEach(form => {
        form.addEventListener("submit", event => {
            const password = form.querySelector('input[name="password"]');
            const confirm = form.querySelector('input[name="confirm_password"]');
            const confirmHyphen = form.querySelector('input[name="confirm-password"]');

            if (password && (confirm || confirmHyphen)) {
                const confirmation = confirm || confirmHyphen;
                if (password.value !== confirmation.value) {
                    event.preventDefault();
                    confirmation.setCustomValidity("Passwords do not match.");
                    confirmation.reportValidity();
                    confirmation.addEventListener("input", () => confirmation.setCustomValidity(), { once: true });
                    return;
                }
            }

            if (!form.checkValidity()) {
                event.preventDefault();
                form.reportValidity();
                return;
            }

            // The current project has no backend. Do not pretend to authenticate or create an account.
            event.preventDefault();
            const page = location.pathname.toLowerCase();
            let message = "Your information passed the browser's validation. Connect a backend to process this request.";
            if (page.includes("login")) message = "The form is valid. Actual sign-in will work after backend authentication is connected.";
            else if (page.includes("register")) message = "Registration details are valid. Account creation and administrator approval require a backend.";
            else if (page.includes("instructor-request")) message = "Your request details are valid. Submission and approval require a backend.";
            else if (page.includes("forgot-password")) message = "The email address is valid. Password-reset email delivery requires a backend.";
            window.SGMS?.showMessage(form, message);
        });
    });
});
