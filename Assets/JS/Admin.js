
/* SGMS - Admin module interactions */
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. Shared Admin Table Search
    // ==========================================

    document.querySelectorAll(".admin-table").forEach(table => {
        window.SGMS?.addTableSearch(table, "Search records...");
    });


    // ==========================================
    // 2. Load Courses from Database
    // ==========================================

    const coursesTableBody = document.getElementById("coursesTableBody");
    const courseSelect = document.getElementById("course");

    async function loadCourses() {

        if (!coursesTableBody && !courseSelect) return;

        try {

            const response = await fetch("/api/courses.php", {
                method: "GET",
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json"
                }
            });

            if (response.status === 401 || response.status === 403) {
                throw new Error("You are not authorized to access course records.");
            }

            if (!response.ok) {
                throw new Error("Unable to retrieve course records.");
            }

            const data = await response.json();

            if (!data.success || !Array.isArray(data.courses)) {
                throw new Error("Invalid course data received from the server.");
            }

            // ----------------------------------
            // Display Courses in the Table
            // ----------------------------------

            if (coursesTableBody) {

                coursesTableBody.innerHTML = "";

                if (data.courses.length === 0) {

                    const row = document.createElement("tr");
                    const cell = document.createElement("td");

                    cell.colSpan = 5;
                    cell.textContent = "No courses found.";

                    row.appendChild(cell);
                    coursesTableBody.appendChild(row);

                } else {

                    data.courses.forEach(course => {

                        const row = document.createElement("tr");

                        const values = [
                            course.course_code,
                            course.course_name,
                            course.credit_hours,
                            course.department_name,
                            "Not Assigned"
                        ];

                        values.forEach(value => {

                            const cell = document.createElement("td");

                            // textContent prevents HTML injection
                            cell.textContent = value ?? "";

                            row.appendChild(cell);

                        });

                        coursesTableBody.appendChild(row);

                    });

                }

            }


            // ----------------------------------
            // Populate Course Selection Dropdown
            // ----------------------------------

            if (courseSelect) {

                courseSelect.innerHTML = "";

                const defaultOption = document.createElement("option");
                defaultOption.value = "";
                defaultOption.textContent = "-- Select Course --";

                courseSelect.appendChild(defaultOption);

                data.courses.forEach(course => {

                    const option = document.createElement("option");

                    option.value = course.course_id;
                    option.textContent =
                        `${course.course_code} - ${course.course_name}`;

                    courseSelect.appendChild(option);

                });

            }

            console.log("Courses loaded successfully:", data.total);

        } catch (error) {

            console.error("Course Loading Error:", error);

            if (coursesTableBody) {

                coursesTableBody.innerHTML = "";

                const row = document.createElement("tr");
                const cell = document.createElement("td");

                cell.colSpan = 5;
                cell.textContent = error.message;

                row.appendChild(cell);
                coursesTableBody.appendChild(row);

            }

            window.SGMS?.showMessage(
                document.querySelector(".admin-content"),
                error.message,
                "error"
            );

        }

    }

    loadCourses();


    // ==========================================
    // 3. Administrative Action Confirmation
    // ==========================================

    document.querySelectorAll(".admin-button").forEach(button => {

        const action = button.textContent.trim().toLowerCase();

        if (
            button.type === "submit" ||
            button.type === "reset" ||
            button.disabled
        ) return;

        if (!/(approve|reject|delete|remove|deactivate|activate)/.test(action)) {
            return;
        }

        button.addEventListener("click", () => {

            const row = button.closest("tr");

            const subject =
                row?.querySelector("td")?.textContent.trim() ||
                "this record";

            if (!confirm(`Are you sure you want to ${action} ${subject}?`)) {
                return;
            }

            if (row && /(approve|reject)/.test(action)) {

                const status = row.querySelector(".status");

                if (status) {

                    status.textContent =
                        action.includes("approve") ? "Approved" : "Rejected";

                    status.className =
                        `status ${
                            action.includes("approve")
                                ? "status-approved"
                                : "status-rejected"
                        }`;

                }

                row.querySelectorAll("button").forEach(item => {
                    item.disabled = true;
                });

            } else if (row && /(delete|remove)/.test(action)) {

                row.remove();

            } else {

                window.SGMS?.showMessage(
                    button.closest("section") ||
                    document.querySelector("main"),
                    `${subject} action confirmed in this frontend demo.`
                );

            }

        });

    });


    
    // ==========================================
    // 4. Create Course Form
    // ==========================================

    const createCourseForm = document.getElementById("createCourseForm");
    const departmentSelect = document.getElementById("department");

    // Load departments dynamically from the database.
    async function loadDepartments() {

        if (!departmentSelect) return;

        try {

            const response = await fetch("/api/departments.php", {
                method: "GET",
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error("Unable to load departments.");
            }

            const data = await response.json();

            if (!data.success || !Array.isArray(data.departments)) {
                throw new Error("Invalid department data.");
            }

            departmentSelect.innerHTML = "";

            const defaultOption = document.createElement("option");
            defaultOption.value = "";
            defaultOption.textContent = "-- Select Department --";

            departmentSelect.appendChild(defaultOption);

            data.departments.forEach(department => {

                const option = document.createElement("option");

                option.value = department.department_id;
                option.textContent =
                    `${department.department_name} (${department.department_code})`;

                departmentSelect.appendChild(option);

            });

        } catch (error) {

            console.error("Department Loading Error:", error);

            window.SGMS?.showMessage(
                createCourseForm || document.querySelector(".admin-content"),
                error.message,
                "error"
            );

        }
    }

    loadDepartments();


    // Handle course creation.
    if (createCourseForm) {

        createCourseForm.addEventListener("submit", async event => {

            event.preventDefault();

            if (!createCourseForm.checkValidity()) {
                createCourseForm.reportValidity();
                return;
            }

            const submitButton =
                createCourseForm.querySelector('button[type="submit"]');

            const formData = new FormData(createCourseForm);

            const courseData = {
                course_code: formData.get("course_code"),
                course_name: formData.get("course_name"),
                credit_hours: Number(formData.get("credit_hours")),
                department_id: Number(formData.get("department_id"))
            };

            try {

                submitButton.disabled = true;
                submitButton.textContent = "Creating...";

                const response = await fetch("/api/create-course.php", {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify(courseData)
                });

                const data = await response.json();

                if (!response.ok || !data.success) {
                    const message = data.errors
                        ? Object.values(data.errors).join(" ")
                        : data.message || "Unable to create course.";

                    throw new Error(message);
                }

                window.SGMS?.showMessage(
                    createCourseForm,
                    data.message,
                    "success"
                );

                createCourseForm.reset();

                // Refresh the course table and dropdown.
                await loadCourses();

            } catch (error) {

                console.error("Course Creation Error:", error);

                window.SGMS?.showMessage(
                    createCourseForm,
                    error.message,
                    "error"
                );

            } finally {

                submitButton.disabled = false;
                submitButton.textContent = "Create Course";

            }

        });

    }


    // ==========================================
    // 5. Other Admin Form Handling
    // ==========================================

    document.querySelectorAll(".admin-form").forEach(form => {

        if (
            form.id === "createCourseForm" ||
            form.id === "assignCourseForm"
        ) {
            return;
        }

        form.addEventListener("submit", event => {

            event.preventDefault();

            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            window.SGMS?.showMessage(
                form,
                "The form is valid. Backend integration is pending."
            );

            form.reset();

        });

    })})
