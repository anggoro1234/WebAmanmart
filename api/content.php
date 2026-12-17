<?php
/**
 * Amanmart Admin Content API
 * Mendukung:
 * - GET ?action=get_content (ambil seluruh data konten)
 * - POST ?action=save_content (simpan seluruh / per-bagian konten, khusus Super User)
 * - POST ?action=reset_content (pulihkan data default, khusus Super User)
 * - POST ?action=upload_image (upload file gambar ke assets/images/uploads/, khusus Super User)
 */

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/content-store.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, no-store, must-revalidate');

// Tangani login / logout jika dipanggil langsung ke endpoint ini
if (amanmart_handle_auth_request()) {
    exit;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = isset($_GET['action']) ? (string)$_GET['action'] : 'get_content';

if ($method === 'GET' && $action === 'get_content') {
    echo json_encode([
        'success' => true,
        'data' => amanmart_load_content()
    ]);
    exit;
}

if ($method !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metode HTTP tidak diizinkan.']);
    exit;
}

// Semua operasi tulis wajib Super User
amanmart_require_superuser_json();

if ($action === 'upload_image') {
    if (!isset($_FILES['image']) || !is_array($_FILES['image'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Tidak ada berkas gambar yang dikirim.']);
        exit;
    }

    $file = $_FILES['image'];
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Gagal mengunggah gambar (kode error: ' . (int)$file['error'] . ').']);
        exit;
    }

    $maxBytes = 5 * 1024 * 1024; // 5MB
    if (($file['size'] ?? 0) <= 0 || ($file['size'] ?? 0) > $maxBytes) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Ukuran gambar harus di bawah 5MB.']);
        exit;
    }

    $tmpPath = $file['tmp_name'] ?? '';
    if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Berkas unggahan tidak valid.']);
        exit;
    }

    $mimeMap = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif'
    ];

    $detectedMime = '';
    if (function_exists('finfo_open')) {
        $finfo = @finfo_open(FILEINFO_MIME_TYPE);
        if ($finfo) {
            $detectedMime = (string)@finfo_file($finfo, $tmpPath);
            @finfo_close($finfo);
        }
    } elseif (function_exists('getimagesize')) {
        $info = @getimagesize($tmpPath);
        if (is_array($info) && !empty($info['mime'])) {
            $detectedMime = (string)$info['mime'];
        }
    }

    if (!isset($mimeMap[$detectedMime])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Format file harus JPG, PNG, WebP, atau GIF.']);
        exit;
    }

    $uploadDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'assets' . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'uploads';
    if (!is_dir($uploadDir)) {
        if (!@mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Gagal membuat folder uploads.']);
            exit;
        }
    }

    try {
        $randHex = bin2hex(random_bytes(4));
    } catch (Throwable $e) {
        $randHex = substr(md5((string)mt_rand()), 0, 8);
    }

    $ext = $mimeMap[$detectedMime];
    $fileName = 'card_' . date('Ymd_His') . '_' . $randHex . '.' . $ext;
    $destPath = $uploadDir . DIRECTORY_SEPARATOR . $fileName;

    if (!@move_uploaded_file($tmpPath, $destPath)) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Gagal menyimpan file gambar ke server.']);
        exit;
    }

    echo json_encode([
        'success' => true,
        'url' => 'assets/images/uploads/' . $fileName,
        'message' => 'Gambar berhasil diunggah.'
    ]);
    exit;
}

if ($action === 'reset_content') {
    $rawInput = file_get_contents('php://input');
    $payload = is_string($rawInput) ? json_decode($rawInput, true) : null;
    $section = is_array($payload) && isset($payload['section']) ? (string)$payload['section'] : 'all';

    $defaults = amanmart_default_content();
    $current = amanmart_load_content();

    if ($section === 'catalog') {
        $current['catalog'] = $defaults['catalog'];
    } elseif ($section === 'promo') {
        $current['promo_slides'] = $defaults['promo_slides'];
        $current['countdown'] = $defaults['countdown'];
    } elseif ($section === 'categories') {
        $current['categories'] = $defaults['categories'];
    } elseif ($section === 'promo_pages') {
        $current['promo_pages'] = $defaults['promo_pages'];
    } elseif ($section === 'articles') {
        $current['articles'] = $defaults['articles'];
    } elseif ($section === 'reels') {
        $current['reels'] = $defaults['reels'];
    } else {
        $current = $defaults;
    }

    $result = amanmart_save_content($current);
    if (!$result['success']) {
        http_response_code(500);
    }
    echo json_encode($result);
    exit;
}

if ($action === 'save_content') {
    $rawInput = file_get_contents('php://input');
    $payload = is_string($rawInput) ? json_decode($rawInput, true) : null;
    if (json_last_error() !== JSON_ERROR_NONE || !is_array($payload)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Payload JSON tidak valid.']);
        exit;
    }

    $current = amanmart_load_content();

    if (isset($payload['catalog']) && is_array($payload['catalog'])) {
        $current['catalog'] = $payload['catalog'];
    }
    if (isset($payload['promo_slides']) && is_array($payload['promo_slides'])) {
        $current['promo_slides'] = $payload['promo_slides'];
    }
    if (isset($payload['countdown']) && is_array($payload['countdown'])) {
        $current['countdown'] = $payload['countdown'];
    }
    if (isset($payload['categories']) && is_array($payload['categories'])) {
        $current['categories'] = $payload['categories'];
    }
    if (isset($payload['promo_pages']) && is_array($payload['promo_pages'])) {
        $current['promo_pages'] = $payload['promo_pages'];
    }
    if (isset($payload['articles']) && is_array($payload['articles'])) {
        $current['articles'] = $payload['articles'];
    }
    if (isset($payload['reels']) && is_array($payload['reels'])) {
        $current['reels'] = $payload['reels'];
    }

    $result = amanmart_save_content($current);
    if (!$result['success']) {
        http_response_code(500);
    }
    echo json_encode($result);
    exit;
}

http_response_code(400);
echo json_encode(['success' => false, 'message' => 'Aksi API tidak dikenali.']);
