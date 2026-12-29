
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
                c.course_id,
                c.course_code,
                c.course_name,
                c.credit_hours,
                d.department_name,
                c.created_at

            FROM courses c

            INNER JOIN departments d
                ON c.department_id = d.department_id

            ORDER BY c.course_code ASC";

    $stmt = $pdo->query($sql);
    $courses = $stmt->fetchAll();

    echo json_encode([
        "success" => true,
        "total" => count($courses),
        "courses" => $courses
    ]);

} catch (PDOException $e) {

    error_log("Course listing error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve course records."
    ]);
}
