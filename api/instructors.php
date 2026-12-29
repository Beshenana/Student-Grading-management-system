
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

    $sql = "SELECT
                i.instructor_id,
                i.employee_number,
                u.full_name,
                u.email,
                d.department_name,
                i.created_at

            FROM instructors i

            INNER JOIN users u
                ON i.user_id = u.user_id

            INNER JOIN departments d
                ON i.department_id = d.department_id

            ORDER BY i.created_at DESC";

    $stmt = $pdo->query($sql);
    $instructors = $stmt->fetchAll();

    echo json_encode([
        "success" => true,
        "total" => count($instructors),
        "instructors" => $instructors
    ]);

} catch (PDOException $e) {

    error_log("Instructor listing error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve instructor records."
    ]);
}
