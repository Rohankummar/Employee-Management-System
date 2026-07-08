<?php
declare(strict_types=1);

require_once __DIR__ . '/../core/db.php';
require_once __DIR__ . '/../core/middleware.php';

sendCorsHeaders();
header('Content-Type: application/json; charset=UTF-8');

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$action = $_GET['action'] ?? '';

match ($action) {
    'signup'  => handleSignup(),
    'signin'  => handleSignin(),
    'signout' => handleSignout(),
    'check'   => handleCheck(),
    default   => sendJson(400, [
        'status'  => 'error',
        'code'    => 'INVALID_ACTION',
        'message' => "Unknown action: '{$action}'. Valid actions: signup, signin, signout, check.",
    ]),
};

// ── Shared helpers ────────────────────────────────────────────

function sendJson(int $status, array $data): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function readJsonBody(): array
{
    $raw  = file_get_contents('php://input');
    $data = json_decode($raw ?: '{}', true);

    if (!is_array($data)) {
        sendJson(400, [
            'status'  => 'error',
            'code'    => 'BAD_REQUEST',
            'message' => 'Request body must be valid JSON.',
        ]);
    }

    return $data;
}

// ── Route handlers ────────────────────────────────────────────

function handleSignup(): void
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        sendJson(405, ['status' => 'error', 'code' => 'METHOD_NOT_ALLOWED', 'message' => 'POST required.']);
    }

    $body     = readJsonBody();
    $username = trim($body['username'] ?? '');
    $email    = trim($body['email']    ?? '');
    $password = $body['password']       ?? '';
    $role     = strtoupper(trim($body['role'] ?? 'USER'));

    // Validation
    if ($username === '' || $email === '' || $password === '') {
        sendJson(400, [
            'status'  => 'error',
            'code'    => 'MISSING_FIELDS',
            'message' => 'username, email, and password are required.',
        ]);
    }
    if (!preg_match('/^[a-zA-Z0-9_]{3,50}$/', $username)) {
        sendJson(400, [
            'status'  => 'error',
            'code'    => 'INVALID_USERNAME',
            'message' => 'Username must be 3–50 characters: letters, numbers, or underscores.',
        ]);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        sendJson(400, [
            'status'  => 'error',
            'code'    => 'INVALID_EMAIL',
            'message' => 'A valid email address is required.',
        ]);
    }
    if (strlen($password) < 8) {
        sendJson(400, [
            'status'  => 'error',
            'code'    => 'WEAK_PASSWORD',
            'message' => 'Password must be at least 8 characters.',
        ]);
    }
    if (!in_array($role, ['ADMIN', 'USER'], true)) {
        $role = 'USER';
    }

    $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);

    try {
        $pdo  = Database::getInstance()->getConnection();
        $stmt = $pdo->prepare(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([$username, $email, $hash, $role]);
        $newId = (int) $pdo->lastInsertId();

        sendJson(201, [
            'status'  => 'success',
            'message' => 'Account created successfully.',
            'data'    => ['id' => $newId, 'username' => $username, 'role' => $role],
        ]);
    } catch (PDOException $e) {
        error_log('[EMS] Signup error: ' . $e->getMessage());
        if ($e->getCode() === '23000') {
            sendJson(409, [
                'status'  => 'error',
                'code'    => 'CONFLICT',
                'message' => 'Username or email is already taken.',
            ]);
        }
        sendJson(500, ['status' => 'error', 'code' => 'DB_ERROR', 'message' => 'Registration failed. Please try again.']);
    }
}

function handleSignin(): void
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        sendJson(405, ['status' => 'error', 'code' => 'METHOD_NOT_ALLOWED', 'message' => 'POST required.']);
    }

    $body       = readJsonBody();
    // Accept 'identifier' (username or email) or plain 'username'
    $identifier = trim($body['identifier'] ?? $body['username'] ?? '');
    $password   = $body['password'] ?? '';

    if ($identifier === '' || $password === '') {
        sendJson(400, [
            'status'  => 'error',
            'code'    => 'MISSING_FIELDS',
            'message' => 'Username/email and password are required.',
        ]);
    }

    try {
        $pdo  = Database::getInstance()->getConnection();
        $stmt = $pdo->prepare(
            'SELECT id, username, email, password_hash, role
             FROM users
             WHERE username = ? OR email = ?
             LIMIT 1'
        );
        $stmt->execute([$identifier, $identifier]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            sendJson(401, [
                'status'  => 'error',
                'code'    => 'INVALID_CREDENTIALS',
                'message' => 'Invalid username or password.',
            ]);
        }

        // Bind session — regenerate ID to prevent session fixation
        session_regenerate_id(true);
        $_SESSION['user_id']    = $user['id'];
        $_SESSION['username']   = $user['username'];
        $_SESSION['user_email'] = $user['email'];
        $_SESSION['user_role']  = $user['role'];

        sendJson(200, [
            'status'  => 'success',
            'message' => 'Login successful.',
            'data'    => [
                'id'       => (int) $user['id'],
                'username' => $user['username'],
                'email'    => $user['email'],
                'role'     => $user['role'],
            ],
        ]);
    } catch (PDOException $e) {
        error_log('[EMS] Signin error: ' . $e->getMessage());
        sendJson(500, ['status' => 'error', 'code' => 'DB_ERROR', 'message' => 'Sign-in failed. Please try again.']);
    }
}

function handleSignout(): void
{
    session_unset();
    session_destroy();
    sendJson(200, ['status' => 'success', 'message' => 'Signed out successfully.']);
}

function handleCheck(): void
{
    if (!empty($_SESSION['user_id'])) {
        sendJson(200, [
            'status'        => 'success',
            'authenticated' => true,
            'data'          => [
                'id'       => (int) $_SESSION['user_id'],
                'username' => $_SESSION['username'],
                'email'    => $_SESSION['user_email'],
                'role'     => $_SESSION['user_role'],
            ],
        ]);
    }

    // Not authenticated — return structured 401 (JS checks .authenticated flag)
    sendJson(401, [
        'status'        => 'error',
        'code'          => 'UNAUTHENTICATED',
        'authenticated' => false,
        'message'       => 'No active session.',
    ]);
}
