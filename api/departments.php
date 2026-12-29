
<?php

header("Content-Type: application/json");

require_once __DIR__ . "/../includes/auth.php";
require_once __DIR__ . "/../config/database.php";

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

    $sql = "SELECT department_id, department_name, department_code
            FROM departments
            ORDER BY department_name ASC";

    $stmt = $pdo->query($sql);
    $departments = $stmt->fetchAll();

    echo json_encode([
        "success" => true,
        "total" => count($departments),
        "departments" => $departments
    ]);

} catch (PDOException $e) {

    error_log("Department listing error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve departments."
    ]);
}
