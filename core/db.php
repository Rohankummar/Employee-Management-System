<?php
declare(strict_types=1);

/**
 * Database — PDO singleton.
 * Call Database::getInstance()->getConnection() to obtain the shared PDO handle.
 */
final class Database
{
    private static ?Database $instance = null;
    private PDO $pdo;

    // ── Connection defaults (override via environment variables) ──
    private const DB_HOST    = '127.0.0.1';
    private const DB_PORT    = '3306';
    private const DB_NAME    = 'employee_db';
    private const DB_USER    = 'root';
    private const DB_PASS    = 'root';
    private const DB_CHARSET = 'utf8mb4';

    private function __construct()
    {
        $host = getenv('DB_HOST') ?: self::DB_HOST;
        $port = getenv('DB_PORT') ?: self::DB_PORT;
        $name = getenv('DB_NAME') ?: self::DB_NAME;
        $user = getenv('DB_USER') ?: self::DB_USER;
        $pass = getenv('DB_PASS') ?: self::DB_PASS;

        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=%s',
            $host, $port, $name, self::DB_CHARSET
        );

        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];

        try {
            $this->pdo = new PDO($dsn, $user, $pass, $options);
        } catch (PDOException $e) {
            error_log('[EMS] DB connection failed: ' . $e->getMessage());
            http_response_code(500);
            header('Content-Type: application/json; charset=UTF-8');
            echo json_encode([
                'status'  => 'error',
                'code'    => 'DB_CONNECTION_FAILED',
                'message' => 'Database connection failed. Please try again later.',
            ]);
            exit;
        }
    }

    private function __clone() {}

    public static function getInstance(): self
    {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function getConnection(): PDO
    {
        return $this->pdo;
    }
}
