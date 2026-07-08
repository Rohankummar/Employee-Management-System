<?php
declare(strict_types=1);

require_once __DIR__ . '/../core/db.php';
require_once __DIR__ . '/../core/middleware.php';

sendCorsHeaders();
header('Content-Type: application/json; charset=UTF-8');
requireAuth();   // All routes require an active session

$method = $_SERVER['REQUEST_METHOD'];

match ($method) {
    'GET'    => handleList(),
    'POST'   => handleCreate(),
    'PUT'    => handleUpdate(),
    'DELETE' => handleDelete(),
    default  => sendJson(405, [
        'status'  => 'error',
        'code'    => 'METHOD_NOT_ALLOWED',
        'message' => "Method '{$method}' is not allowed.",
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

function getEmployeeId(): int
{
    $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);

    if ($id === false || $id === null || $id < 1) {
        sendJson(400, [
            'status'  => 'error',
            'code'    => 'MISSING_ID',
            'message' => 'A valid integer employee ID is required as a query parameter (?id=N).',
        ]);
    }

    return (int) $id;
}

function rowToEmployee(array $row): array
{
    return [
        'id'         => (int) $row['id'],
        'firstName'  => $row['first_name'],
        'lastName'   => $row['last_name'],
        'email'      => $row['email'],
        'department' => $row['department'],
        'salary'     => $row['salary'] !== null ? (float) $row['salary'] : null,
        'hireDate'   => $row['hire_date'],
        'createdAt'  => $row['created_at'],
        'updatedAt'  => $row['updated_at'] ?? null,
    ];
}

function extractEmployeeFields(array $body): array
{
    return [
        'firstName' => trim($body['firstName'] ?? $body['first_name'] ?? ''),
        'lastName'  => trim($body['lastName']  ?? $body['last_name']  ?? ''),
        'email'     => trim($body['email']      ?? ''),
        'dept'      => trim($body['department'] ?? '') ?: null,
        'salary'    => (isset($body['salary']) && $body['salary'] !== '')
                           ? (float) $body['salary']
                           : null,
        'hireDate'  => trim($body['hireDate'] ?? $body['hire_date'] ?? '') ?: null,
    ];
}

function validateEmployeeFields(array $fields): void
{
    if ($fields['firstName'] === '' || $fields['lastName'] === '' || $fields['email'] === '') {
        sendJson(400, [
            'status'  => 'error',
            'code'    => 'MISSING_FIELDS',
            'message' => 'firstName, lastName, and email are required.',
        ]);
    }
    if (!filter_var($fields['email'], FILTER_VALIDATE_EMAIL)) {
        sendJson(400, [
            'status'  => 'error',
            'code'    => 'INVALID_EMAIL',
            'message' => 'A valid email address is required.',
        ]);
    }
    if ($fields['salary'] !== null && $fields['salary'] < 0) {
        sendJson(400, [
            'status'  => 'error',
            'code'    => 'INVALID_SALARY',
            'message' => 'Salary must be a non-negative number.',
        ]);
    }
}

// ── Route handlers ────────────────────────────────────────────

function handleList(): void
{
    try {
        $pdo  = Database::getInstance()->getConnection();
        $stmt = $pdo->query(
            'SELECT id, first_name, last_name, email, department, salary, hire_date, created_at, updated_at
             FROM employees
             ORDER BY last_name ASC, first_name ASC'
        );
        $rows      = $stmt->fetchAll();
        $employees = array_map('rowToEmployee', $rows);

        sendJson(200, [
            'status' => 'success',
            'total'  => count($employees),
            'data'   => $employees,
        ]);
    } catch (PDOException $e) {
        error_log('[EMS] List employees error: ' . $e->getMessage());
        sendJson(500, ['status' => 'error', 'code' => 'DB_ERROR', 'message' => 'Failed to fetch employees.']);
    }
}

function handleCreate(): void
{
    $fields = extractEmployeeFields(readJsonBody());
    validateEmployeeFields($fields);

    try {
        $pdo  = Database::getInstance()->getConnection();
        $stmt = $pdo->prepare(
            'INSERT INTO employees (first_name, last_name, email, department, salary, hire_date)
             VALUES (?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $fields['firstName'],
            $fields['lastName'],
            $fields['email'],
            $fields['dept'],
            $fields['salary'],
            $fields['hireDate'],
        ]);
        $newId = (int) $pdo->lastInsertId();

        $fetch = $pdo->prepare('SELECT * FROM employees WHERE id = ?');
        $fetch->execute([$newId]);
        $row = $fetch->fetch();

        sendJson(201, [
            'status'  => 'success',
            'message' => 'Employee created successfully.',
            'data'    => rowToEmployee($row),
        ]);
    } catch (PDOException $e) {
        error_log('[EMS] Create employee error: ' . $e->getMessage());
        if ($e->getCode() === '23000') {
            sendJson(409, [
                'status'  => 'error',
                'code'    => 'DUPLICATE_EMAIL',
                'message' => 'An employee with that email already exists.',
            ]);
        }
        sendJson(500, ['status' => 'error', 'code' => 'DB_ERROR', 'message' => 'Failed to create employee.']);
    }
}

function handleUpdate(): void
{
    $id     = getEmployeeId();
    $fields = extractEmployeeFields(readJsonBody());
    validateEmployeeFields($fields);

    try {
        $pdo  = Database::getInstance()->getConnection();
        $stmt = $pdo->prepare(
            'UPDATE employees
             SET first_name = ?, last_name = ?, email = ?, department = ?, salary = ?, hire_date = ?
             WHERE id = ?'
        );
        $stmt->execute([
            $fields['firstName'],
            $fields['lastName'],
            $fields['email'],
            $fields['dept'],
            $fields['salary'],
            $fields['hireDate'],
            $id,
        ]);

        if ($stmt->rowCount() === 0) {
            // Verify if it actually does not exist
            $check = $pdo->prepare('SELECT id FROM employees WHERE id = ?');
            $check->execute([$id]);
            if (!$check->fetch()) {
                sendJson(404, [
                    'status'  => 'error',
                    'code'    => 'NOT_FOUND',
                    'message' => "Employee #{$id} not found.",
                ]);
            }
        }

        $fetch = $pdo->prepare('SELECT * FROM employees WHERE id = ?');
        $fetch->execute([$id]);
        $row = $fetch->fetch();

        sendJson(200, [
            'status'  => 'success',
            'message' => 'Employee updated successfully.',
            'data'    => rowToEmployee($row),
        ]);
    } catch (PDOException $e) {
        error_log('[EMS] Update employee error: ' . $e->getMessage());
        if ($e->getCode() === '23000') {
            sendJson(409, [
                'status'  => 'error',
                'code'    => 'DUPLICATE_EMAIL',
                'message' => 'An employee with that email already exists.',
            ]);
        }
        sendJson(500, ['status' => 'error', 'code' => 'DB_ERROR', 'message' => 'Failed to update employee.']);
    }
}

function handleDelete(): void
{
    requireRole('ADMIN');  // Only ADMINs may delete
    $id = getEmployeeId();

    try {
        $pdo  = Database::getInstance()->getConnection();
        $stmt = $pdo->prepare('DELETE FROM employees WHERE id = ?');
        $stmt->execute([$id]);

        if ($stmt->rowCount() === 0) {
            sendJson(404, [
                'status'  => 'error',
                'code'    => 'NOT_FOUND',
                'message' => "Employee #{$id} not found.",
            ]);
        }

        sendJson(200, [
            'status'    => 'success',
            'message'   => 'Employee deleted successfully.',
            'deletedId' => $id,
        ]);
    } catch (PDOException $e) {
        error_log('[EMS] Delete employee error: ' . $e->getMessage());
        sendJson(500, ['status' => 'error', 'code' => 'DB_ERROR', 'message' => 'Failed to delete employee.']);
    }
}
