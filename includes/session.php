
<?php

// Configure session security
ini_set("session.use_only_cookies", 1);
ini_set("session.use_strict_mode", 1);

// Configure session cookie
session_set_cookie_params([
    "lifetime" => 0,
    "path" => "/",
    "secure" => !empty($_SERVER["HTTPS"])
        && $_SERVER["HTTPS"] !== "off",
    "httponly" => true,
    "samesite" => "Lax"
]);

// Start session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
