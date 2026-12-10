<?php
/**
 * Amanmart Shared Super User Authentication Helper
 */

if (session_status() === PHP_SESSION_NONE && !headers_sent()) {
    session_start();
}

if (!defined('SUPERUSER_USERNAME')) {
    define('SUPERUSER_USERNAME', 'admin');
}
if (!defined('SUPERUSER_PASS_PLAIN')) {
    define('SUPERUSER_PASS_PLAIN', 'amanmart123');
}

/**
 * Cek apakah sesi saat ini terautentikasi sebagai Super User.
 */
function amanmart_is_superuser(): bool
{
    return !empty($_SESSION['amanmart_is_superuser']);
}

/**
 * Wajibkan autentikasi Super User untuk endpoint JSON API.
 */
function amanmart_require_superuser_json(): void
{
    if (!amanmart_is_superuser()) {
        http_response_code(401);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => false,
            'message' => 'Akses ditolak. Silakan login sebagai Super User terlebih dahulu.'
        ]);
        exit;
    }
}

/**
 * Proses aksi login/logout AJAX via ?action=admin_login|admin_logout.
 * Mengembalikan true jika request sudah ditangani dan keluar.
 */
function amanmart_handle_auth_request(): bool
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !isset($_GET['action'])) {
        return false;
    }

    $action = (string)$_GET['action'];
    if ($action !== 'admin_login' && $action !== 'admin_logout') {
        return false;
    }

    header('Content-Type: application/json; charset=utf-8');

    if ($action === 'admin_login') {
        $rawInput = file_get_contents('php://input');
        $data = is_string($rawInput) ? json_decode($rawInput, true) : null;
        if (!is_array($data)) {
            $data = $_POST;
        }

        $username = isset($data['username']) ? trim((string)$data['username']) : '';
        $password = isset($data['password']) ? (string)$data['password'] : '';

        if ($username === SUPERUSER_USERNAME && hash_equals(SUPERUSER_PASS_PLAIN, $password)) {
            if (function_exists('session_regenerate_id')) {
                @session_regenerate_id(true);
            }
            $_SESSION['amanmart_is_superuser'] = true;
            echo json_encode([
                'success' => true,
                'message' => 'Selamat datang, Super User! Mode Admin aktif.'
            ]);
        } else {
            http_response_code(401);
            echo json_encode([
                'success' => false,
                'message' => 'Username atau password Super User tidak valid.'
            ]);
        }
        exit;
    }

    unset($_SESSION['amanmart_is_superuser']);
    echo json_encode([
        'success' => true,
        'message' => 'Berhasil keluar dari Mode Super User.'
    ]);
    exit;
}
