
<?php

header("Content-Type: application/json");

require_once __DIR__ . "/../includes/session.php";

// Clear session data
$_SESSION = [];

// Remove session cookie
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();

    setcookie(
        session_name(),
        "",
        [
            "expires" => time() - 42000,
            "path" => $params["path"],
            "domain" => $params["domain"],
            "secure" => $params["secure"],
            "httponly" => $params["httponly"],
            "samesite" => $params["samesite"]
        ]
    );
}

// Destroy session
session_destroy();

echo json_encode([
    "success" => true,
    "message" => "Logged out successfully."
]);
