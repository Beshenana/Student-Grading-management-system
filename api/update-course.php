
<?php
header("Content-Type: application/json");

require_once __DIR__ . "/../includes/auth.php";
require_once __DIR__ . "/../config/database.php";

requireRole("admin");

if ($_SERVER["REQUEST_METHOD"] !== "PUT") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Method not allowed."
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid JSON request."
    ]);
    exit;
}

$courseId = filter_var($data["course_id"] ?? null, FILTER_VALIDATE_INT);
$courseCode = strtoupper(trim($data["course_code"] ?? ""));
$courseName = trim($data["course_name"] ?? "");
$creditHours = filter_var($data["credit_hours"] ?? null, FILTER_VALIDATE_INT);
$departmentId = filter_var($data["department_id"] ?? null, FILTER_VALIDATE_INT);

$errors = [];

if ($courseId === false || $courseId < 1) {
    $errors["course_id"] = "Invalid course ID.";
}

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
    $errors["department_id"] = "Select a valid department.";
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
    $departmentStmt = $pdo->prepare(
        "SELECT department_id FROM departments WHERE department_id = ?"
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

    $duplicateStmt = $pdo->prepare(
        "SELECT course_id FROM courses
         WHERE course_code = ? AND course_id != ?
         LIMIT 1"
    );
    $duplicateStmt->execute([$courseCode, $courseId]);

    if ($duplicateStmt->fetch()) {
        http_response_code(409);
        echo json_encode([
            "success" => false,
            "message" => "Another course already uses this code."
        ]);
        exit;
    }

    $stmt = $pdo->prepare(
        "UPDATE courses
         SET course_code = ?,
             course_name = ?,
             credit_hours = ?,
             department_id = ?
         WHERE course_id = ?"
    );

    $stmt->execute([
        $courseCode,
        $courseName,
        $creditHours,
        $departmentId,
        $courseId
    ]);

    if ($stmt->rowCount() === 0) {
        $checkStmt = $pdo->prepare(
            "SELECT course_id FROM courses WHERE course_id = ?"
        );
        $checkStmt->execute([$courseId]);

        if (!$checkStmt->fetch()) {
            http_response_code(404);
            echo json_encode([
                "success" => false,
                "message" => "Course not found."
            ]);
            exit;
        }
    }

    echo json_encode([
        "success" => true,
        "message" => "Course updated successfully."
    ]);

} catch (PDOException $e) {
    error_log("Course update error: " . $e->getMessage());

    if ($e->getCode() === "23000") {
        http_response_code(409);
        echo json_encode([
            "success" => false,
            "message" => "Course code conflicts with an existing record."
        ]);
        exit;
    }

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to update course."
    ]);
}
