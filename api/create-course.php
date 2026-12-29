
<?php

header("Content-Type: application/json");

require_once __DIR__ . "/../includes/auth.php";
require_once __DIR__ . "/../config/database.php";

// Only administrators can create courses.
requireRole("admin");

// Only POST requests are accepted.
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed."
    ]);

    exit;
}

// Read JSON input.
$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Invalid JSON request."
    ]);

    exit;
}

// Extract and validate fields.
$courseCode = strtoupper(trim($data["course_code"] ?? ""));
$courseName = trim($data["course_name"] ?? "");
$creditHours = filter_var(
    $data["credit_hours"] ?? null,
    FILTER_VALIDATE_INT
);
$departmentId = filter_var(
    $data["department_id"] ?? null,
    FILTER_VALIDATE_INT
);

// Required field validation.
$errors = [];

if ($courseCode === "") {
    $errors["course_code"] = "Course code is required.";
} elseif (strlen($courseCode) > 30) {
    $errors["course_code"] = "Course code cannot exceed 30 characters.";
}

if ($courseName === "") {
    $errors["course_name"] = "Course name is required.";
} elseif (strlen($courseName) > 150) {
    $errors["course_name"] = "Course name cannot exceed 150 characters.";
}

if ($creditHours === false || $creditHours < 1 || $creditHours > 255) {
    $errors["credit_hours"] = "Credit hours must be between 1 and 255.";
}

if ($departmentId === false || $departmentId < 1) {
    $errors["department_id"] = "Please select a valid department.";
}

if (!empty($errors)) {
    http_response_code(422);

    echo json_encode([
        "success" => false,
        "message" => "Validation failed.",
        "errors" => $errors
    ]);

    exit;
}

try {

    // Verify that the department exists.
    $departmentStmt = $pdo->prepare(
        "SELECT department_id
         FROM departments
         WHERE department_id = ?
         LIMIT 1"
    );

    $departmentStmt->execute([$departmentId]);

    if (!$departmentStmt->fetch()) {
        http_response_code(422);

        echo json_encode([
            "success" => false,
            "message" => "Selected department does not exist."
        ]);

        exit;
    }

    // Prevent duplicate course codes.
    $duplicateStmt = $pdo->prepare(
        "SELECT course_id
         FROM courses
         WHERE course_code = ?
         LIMIT 1"
    );

    $duplicateStmt->execute([$courseCode]);

    if ($duplicateStmt->fetch()) {
        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" => "A course with this code already exists."
        ]);

        exit;
    }

    // Insert the new course.
    $sql = "INSERT INTO courses
                (course_code, course_name, credit_hours, department_id)
            VALUES (?, ?, ?, ?)";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        $courseCode,
        $courseName,
        $creditHours,
        $departmentId
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Course created successfully.",
        "course_id" => $pdo->lastInsertId()
    ]);

} catch (PDOException $e) {

    error_log("Course creation error: " . $e->getMessage());

    // Handle a concurrent duplicate insertion.
    if ($e->getCode() === "23000") {
        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" => "This course code may already exist."
        ]);

        exit;
    }

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to create course."
    ]);
}
