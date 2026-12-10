/* SGMS - Admin module interactions */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".admin-table").forEach(table => {
        window.SGMS?.addTableSearch(table, "Search records...");
    });

    // Confirm administrative actions and update the visible status for this demo only.
    document.querySelectorAll(".admin-button").forEach(button => {
        const action = button.textContent.trim().toLowerCase();
        if (button.type === "submit" || button.type === "reset" || button.disabled) return;
        if (!/(approve|reject|delete|remove|deactivate|activate)/.test(action)) return;

        button.addEventListener("click", () => {
            const row = button.closest("tr");
            const subject = row?.querySelector("td")?.textContent.trim() || "this record";
            if (!confirm(`Are you sure you want to ${action} ${subject}?`)) return;

            if (row && /(approve|reject)/.test(action)) {
                const status = row.querySelector(".status");
                if (status) {
                    status.textContent = action.includes("approve") ? "Approved" : "Rejected";
                    status.className = `status ${action.includes("approve") ? "status-approved" : "status-rejected"}`;
                }
                // Hide the action pair after a decision in the local demonstration.
                row.querySelectorAll("button").forEach(item => item.disabled = true);
            } else if (row && /(delete|remove)/.test(action)) {
                row.remove();
            } else {
                window.SGMS?.showMessage(button.closest("section") || document.querySelector("main"), `${subject} action confirmed in this frontend demo.`);
            }
        });
    });

    document.querySelectorAll(".admin-form").forEach(form => {
        form.addEventListener("submit", event => {
            event.preventDefault();
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            window.SGMS?.showMessage(form, "The form is valid. Saving courses and assignments requires a backend database.");
            form.reset();
        });
    });
});
