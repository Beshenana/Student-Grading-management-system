
<?php

require_once __DIR__ . "/session.php";

/**
 * Check whether a user is logged in.
 */
function requireLogin(): void
{
    if (!isset($_SESSION["user_id"])) {
        http_response_code(401);

        echo json_encode([
            "success" => false,
            "message" => "Authentication required. Please log in."
        ]);

        exit;
    }
}

/**
 * Check whether the logged-in user has the required role.
 */
function requireRole(string $requiredRole): void
{
    requireLogin();

    if ($_SESSION["role"] !== $requiredRole) {
        http_response_code(403);

        echo json_encode([
            "success" => false,
            "message" => "Access denied. Insufficient permissions."
        ]);

        exit;
    }
}
