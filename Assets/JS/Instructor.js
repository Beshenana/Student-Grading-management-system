/* SGMS - Instructor module interactions */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector(".instructor-form");
    if (form) {
        const fields = ["assignment", "quiz", "midterm", "final"].map(id => document.getElementById(id));
        const maxMarks = [10, 10, 30, 50];
        const preview = document.createElement("div");
        preview.className = "grade-calculation-preview";
        preview.setAttribute("aria-live", "polite");
        preview.style.cssText = "margin:18px 0;padding:14px;background:#F1F5F9;border-left:4px solid #1D9E75;border-radius:5px;color:#334155;";
        preview.textContent = "Enter assessment marks to calculate the total.";
        form.appendChild(preview);

        const calculate = () => {
            const values = fields.map(field => field && field.value !== "" ? Number(field.value) : null);
            const hasAny = values.some(value => value !== null);
            if (!hasAny) {
                preview.textContent = "Enter assessment marks to calculate the total.";
                return;
            }
            const invalid = values.some((value, index) => value !== null && (!Number.isFinite(value) || value < 0 || value > maxMarks[index]));
            if (invalid) {
                preview.textContent = "Check the marks: Assignment and Quiz are out of 10, Midterm out of 30, and Final out of 50.";
                preview.style.borderLeftColor = "#DC2626";
                return;
            }
            const total = values.reduce((sum, value) => sum + (value ?? 0), 0);
            const complete = values.every(value => value !== null);
            preview.style.borderLeftColor = "#1D9E75";
            preview.textContent = complete
                ? `Total: ${total.toFixed(2)} / 100. This is a calculation preview only; it has not been saved.`
                : `Current subtotal: ${total.toFixed(2)} / 100. Complete all four assessment fields to calculate the final total.`;
        };
        fields.forEach(field => field?.addEventListener("input", calculate));

        form.addEventListener("submit", event => {
            event.preventDefault();
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            const values = fields.map(field => Number(field.value));
            if (values.some((value, index) => value < 0 || value > maxMarks[index])) {
                window.SGMS?.showMessage(form, "One or more marks exceed the allowed assessment maximum.", "error");
                return;
            }
            const total = values.reduce((sum, value) => sum + value, 0);
            window.SGMS?.showMessage(form, `Grade calculation completed: ${total.toFixed(2)} / 100. This demo does not save grades; backend storage is still required.`);
        });
        form.addEventListener("reset", () => setTimeout(calculate, 0));
    }

    document.querySelectorAll(".instructor-table").forEach(table => {
        window.SGMS?.addTableSearch(table, "Search student or course...");
    });
});
