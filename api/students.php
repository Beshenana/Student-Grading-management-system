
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
                s.student_id,
                s.student_number,
                u.full_name,
                u.email,
                d.department_name,
                s.year_of_study,
                s.created_at

            FROM students s

            INNER JOIN users u
                ON s.user_id = u.user_id

            INNER JOIN departments d
                ON s.department_id = d.department_id

            ORDER BY s.created_at DESC";

    $stmt = $pdo->query($sql);
    $students = $stmt->fetchAll();

    echo json_encode([
        "success" => true,
        "total" => count($students),
        "students" => $students
    ]);

} catch (PDOException $e) {

    error_log("Student listing error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve student records."
    ]);
}
