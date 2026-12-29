
<?php

header("Content-Type: application/json");

require_once __DIR__ . "/../includes/auth.php";

// Require authenticated user
requireLogin();

echo json_encode([
    "success" => true,
    "user" => [
        "id" => $_SESSION["user_id"],
        "name" => $_SESSION["full_name"],
        "email" => $_SESSION["email"],
        "role" => $_SESSION["role"]
    ]
]);
