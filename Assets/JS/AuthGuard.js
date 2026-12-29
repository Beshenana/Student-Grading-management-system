
/* SGMS - Authentication and Role Protection */
"use strict";

document.addEventListener("DOMContentLoaded", async () => {

    // ==========================================
    // 1. Identify the required role
    // ==========================================

    const requiredRole = document.body.dataset.requiredRole;

    // Skip protection on public pages
    if (!requiredRole) {
        return;
    }

    // Hide dashboard until authentication is verified
    document.body.style.visibility = "hidden";


    // ==========================================
    // 2. Verify authenticated user
    // ==========================================

    try {

        const response = await fetch("/api/me.php", {
            method: "GET",
            credentials: "same-origin",
            headers: {
                "Accept": "application/json"
            }
        });


        // ==========================================
        // 3. Handle unauthenticated users
        // ==========================================

        if (response.status === 401) {

            window.location.replace(
                "/Pages/Authentication/login.html"
            );

            return;
        }


        // ==========================================
        // 4. Handle server errors
        // ==========================================

        if (!response.ok) {

            throw new Error(
                "Unable to verify your authentication."
            );

        }


        // Read API response
        const data = await response.json();


        if (!data.success || !data.user) {

            throw new Error(
                "Invalid authentication response."
            );

        }


        // ==========================================
        // 5. Verify user role
        // ==========================================

        if (data.user.role !== requiredRole) {

            document.body.style.visibility = "visible";

            document.body.innerHTML = `
                <main style="
                    max-width: 600px;
                    margin: 100px auto;
                    padding: 30px;
                    text-align: center;
                    font-family: Arial, sans-serif;
                ">

                    <h2>Access Denied</h2>

                    <p>
                        You do not have permission
                        to access this page.
                    </p>

                    <a href="/Pages/Authentication/login.html">
                        Return to Login
                    </a>

                </main>
            `;

            return;

        }


        // ==========================================
        // 6. Authentication successful
        // ==========================================

        window.SGMS_USER = data.user;

        document.body.style.visibility = "visible";


    } catch (error) {

        // Log authentication errors
        console.error(
            "SGMS Authentication Error:",
            error
        );

        // Return user to login
        window.location.replace(
            "/Pages/Authentication/login.html"
        );

    }

});
