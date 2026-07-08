<?php
declare(strict_types=1);

/**
 * sendCorsHeaders — Set CORS + security headers on every API response.
 * Must be called BEFORE any output. Terminates on OPTIONS preflight.
 */
function sendCorsHeaders(): void
{
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Accept');
    header('Access-Control-Max-Age: 3600');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: strict-origin-when-cross-origin');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}

/**
 * requireAuth — Ensure a valid session exists.
 * Returns 401 JSON and exits if the user is not authenticated.
 */
function requireAuth(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    if (empty($_SESSION['user_id'])) {
        http_response_code(401);
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode([
            'status'  => 'error',
            'code'    => 'UNAUTHENTICATED',
            'message' => 'Authentication required. Please sign in.',
        ]);
        exit;
    }
}

/**
 * requireRole — Ensure the authenticated user holds a specific role.
 * Calls requireAuth() internally, then checks $_SESSION['user_role'].
 * Returns 403 JSON and exits on mismatch.
 */
function requireRole(string $role): void
{
    requireAuth();

    if (($_SESSION['user_role'] ?? '') !== $role) {
        http_response_code(403);
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode([
            'status'       => 'error',
            'code'         => 'FORBIDDEN',
            'message'      => "Only {$role} users may perform this action.",
            'requiredRole' => $role,
            'yourRole'     => $_SESSION['user_role'] ?? 'NONE',
        ]);
        exit;
    }
}
