
<?php

header("Content-Type: application/json");

require_once __DIR__ . "/../includes/auth.php";
require_once __DIR__ . "/../config/database.php";

// Only administrators can access this endpoint
requireRole("admin");

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed."
    ]);

    exit;
}

try {
    $sql = "SELECT user_id, full_name, email, role, account_status, created_at
            FROM users
            ORDER BY created_at DESC";

    $stmt = $pdo->query($sql);
    $users = $stmt->fetchAll();

    echo json_encode([
        "success" => true,
        "users" => $users
    ]);

} catch (PDOException $e) {
    error_log("User listing error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve users."
    ]);
}
