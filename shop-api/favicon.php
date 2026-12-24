<?php
/**
 * Dynamic website favicon for Crease Edits.
 * Reads the current siteFavicon setting from MySQL and serves the image
 * directly so every page gets the same browser-tab logo.
 */
ini_set('display_errors','0');
error_reporting(E_ALL);
require_once __DIR__ . '/config.php';

function send_fallback(): void {
    $file = dirname(__DIR__) . '/icons/favicon.svg';
    if (is_file($file)) {
        header('Content-Type: image/svg+xml');
        header('Cache-Control: no-cache, no-store, must-revalidate');
        header('Pragma: no-cache');
        header('Expires: 0');
        readfile($file);
        exit;
    }
    http_response_code(404);
    exit;
}

try {
    $pdo = db();
    $stmt = $pdo->prepare('SELECT setting_value FROM settings WHERE setting_key=? LIMIT 1');
    $stmt->execute(['siteFavicon']);
    $row = $stmt->fetch();
    $url = $row ? json_decode($row['setting_value'], true) : null;
    if (!is_string($url) || !preg_match('#^/uploads/[A-Za-z0-9._/-]+$#', $url)) {
        send_fallback();
    }

    $relative = ltrim($url, '/');
    $root = realpath(dirname(__DIR__));
    $file = realpath(dirname(__DIR__) . '/' . $relative);
    $uploads = realpath(dirname(__DIR__) . '/uploads');
    if (!$root || !$uploads || !$file || strpos($file, $uploads . DIRECTORY_SEPARATOR) !== 0 || !is_file($file)) {
        send_fallback();
    }

    $mime = function_exists('mime_content_type') ? mime_content_type($file) : null;
    $allowed = ['image/png'=>'image/png','image/jpeg'=>'image/jpeg','image/webp'=>'image/webp','image/gif'=>'image/gif','image/x-icon'=>'image/x-icon','image/vnd.microsoft.icon'=>'image/x-icon','image/svg+xml'=>'image/svg+xml'];
    if (!isset($allowed[$mime])) {
        $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
        $mime = match ($ext) {
            'jpg','jpeg' => 'image/jpeg',
            'webp' => 'image/webp',
            'gif' => 'image/gif',
            'ico' => 'image/x-icon',
            default => 'image/png',
        };
    } else {
        $mime = $allowed[$mime];
    }

    header('Content-Type: ' . $mime);
    header('Content-Length: ' . filesize($file));
    header('Cache-Control: no-cache, no-store, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    header('Expires: 0');
    header('X-Content-Type-Options: nosniff');
    readfile($file);
    exit;
} catch (Throwable $e) {
    error_log($e->getMessage());
    send_fallback();
}
