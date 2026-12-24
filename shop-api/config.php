<?php
/**
 * Hostinger MySQL configuration.
 * Fill these four values with the database created in Hostinger hPanel.
 * Keep this file outside public sharing if your hosting setup allows it.
 */
define('DB_HOST', '127.0.0.1');
define('DB_NAME', 'u839419443_crease_user');
define('DB_USER', 'u839419443_creaseUser1');
define('DB_PASS', 'Crease@1212');
define('DB_CHARSET', 'utf8mb4');

function db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    try {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=' . DB_CHARSET,
            DB_USER, DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
    } catch (Throwable $e) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['error' => 'Database connection failed. Check config.php.']);
        exit;
    }
    return $pdo;
}
