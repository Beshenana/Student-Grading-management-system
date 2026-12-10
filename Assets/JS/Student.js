/* SGMS - Student module interactions */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".student-table").forEach(table => {
        window.SGMS?.addTableSearch(table, "Search academic records...");
    });

    const reviewForm = document.querySelector(".student-form");
    if (reviewForm) {
        const dateField = document.getElementById("request-date");
        if (dateField && !dateField.value) {
            const today = new Date();
            const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
                .toISOString().slice(0, 10);
            dateField.value = localDate;
        }

        reviewForm.addEventListener("submit", event => {
            event.preventDefault();
            if (!reviewForm.checkValidity()) {
                reviewForm.reportValidity();
                return;
            }
            const reason = document.getElementById("reason");
            if (reason && reason.value.trim().length < 15) {
                reason.setCustomValidity("Please provide at least 15 characters explaining your reason.");
                reason.reportValidity();
                reason.addEventListener("input", () => reason.setCustomValidity(), { once: true });
                return;
            }
            window.SGMS?.showMessage(reviewForm, "Your review request is complete and valid in the frontend. It has not been submitted or stored because a backend is not connected.");
        });
    }
});
