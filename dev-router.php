<?php
/**
 * Amanmart Local Live-Reload & High-Speed Asset Router
 * Jalankan dengan: php -S 0.0.0.0:8000 dev-router.php
 * Atau via Node watcher: npm run dev / node dev.js
 */

$uri = urldecode((string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH));
$rootDir = __DIR__;
$realRoot = realpath($rootDir) ?: $rootDir;

// 1. Endpoint Pengecekan Perubahan File (Live Reload Polling — ringkas, skip folder gambar/data)
if ($uri === '/__livereload') {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-cache, no-store, must-revalidate');

    $latestMtime = 0;
    $latestFile = '';
    $extChanged = '';

    $iterator = new RecursiveIteratorIterator(
        new RecursiveCallbackFilterIterator(
            new RecursiveDirectoryIterator($rootDir, FilesystemIterator::SKIP_DOTS),
            function ($current) {
                $name = $current->getFilename();
                if ($current->isDir()) {
                    return !in_array($name, ['vendor', 'node_modules', '.git', '.gemini', 'images', 'data', 'src'], true);
                }
                return true;
            }
        )
    );

    foreach ($iterator as $fileInfo) {
        if (!$fileInfo->isFile()) {
            continue;
        }
        $ext = strtolower($fileInfo->getExtension());
        if (!in_array($ext, ['php', 'css', 'js', 'html'], true)) {
            continue;
        }
        $mtime = $fileInfo->getMTime();
        if ($mtime > $latestMtime) {
            $latestMtime = $mtime;
            $latestFile = str_replace($rootDir . DIRECTORY_SEPARATOR, '', $fileInfo->getPathname());
            $extChanged = $ext;
        }
    }

    echo json_encode([
        'hash' => md5($latestMtime . '|' . $latestFile),
        'mtime' => $latestMtime,
        'file' => str_replace('\\', '/', $latestFile),
        'ext' => $extChanged
    ]);
    exit;
}

// 2. Routing Friendly URL (/admin, /admin/, /admin.php) + High-Speed Static Asset Delivery
if ($uri === '/admin' || $uri === '/admin/' || $uri === '/admin.php') {
    $requestedFile = $rootDir . DIRECTORY_SEPARATOR . 'admin.php';
} else {
    $requestedFile = $rootDir . str_replace('/', DIRECTORY_SEPARATOR, $uri);
    $ext = strtolower((string)pathinfo($requestedFile, PATHINFO_EXTENSION));

    if ($uri !== '/' && is_file($requestedFile) && $ext !== 'php') {
        $realTarget = realpath($requestedFile);
        if ($realTarget === false || strpos($realTarget, $realRoot) !== 0) {
            http_response_code(403);
            exit;
        }

        // PERF: Negosiasi WebP transparan bila browser mendukung Accept: image/webp & file .webp tersedia
        $serveFile = $realTarget;
        $serveExt = $ext;
        $acceptHeader = (string)($_SERVER['HTTP_ACCEPT'] ?? '');
        $isRasterImg = in_array($ext, ['png', 'jpg', 'jpeg'], true);
        if ($isRasterImg && stripos($acceptHeader, 'image/webp') !== false) {
            $webpCandidate = preg_replace('/\.(png|jpe?g)$/i', '.webp', $realTarget);
            if ($webpCandidate && is_file($webpCandidate) && filesize($webpCandidate) < filesize($realTarget)) {
                $serveFile = $webpCandidate;
                $serveExt = 'webp';
            }
        }

        $mimeTypes = [
            'webp'  => 'image/webp',
            'png'   => 'image/png',
            'jpg'   => 'image/jpeg',
            'jpeg'  => 'image/jpeg',
            'gif'   => 'image/gif',
            'svg'   => 'image/svg+xml',
            'ico'   => 'image/x-icon',
            'avif'  => 'image/avif',
            'css'   => 'text/css; charset=utf-8',
            'js'    => 'application/javascript; charset=utf-8',
            'mjs'   => 'application/javascript; charset=utf-8',
            'json'  => 'application/json; charset=utf-8',
            'woff2' => 'font/woff2',
            'woff'  => 'font/woff',
            'ttf'   => 'font/ttf',
            'mp4'   => 'video/mp4',
            'webm'  => 'video/webm',
        ];
        $contentType = $mimeTypes[$serveExt] ?? 'application/octet-stream';

        // Video streaming tetap diserahkan ke built-in server agar Range request berfungsi penuh
        if (in_array($serveExt, ['mp4', 'webm'], true)) {
            return false;
        }

        $mtime = @filemtime($serveFile) ?: time();
        $size = @filesize($serveFile) ?: 0;
        $etag = '"' . md5($serveFile . '|' . $mtime . '|' . $size) . '"';
        $lastModified = gmdate('D, d M Y H:i:s', $mtime) . ' GMT';

        $isImageOrFont = in_array($serveExt, ['webp', 'png', 'jpg', 'jpeg', 'gif', 'svg', 'ico', 'avif', 'woff2', 'woff', 'ttf'], true);
        $cacheHeader = $isImageOrFont
            ? 'public, max-age=86400, stale-while-revalidate=604800'
            : 'public, max-age=3600';

        header('Content-Type: ' . $contentType);
        header('Cache-Control: ' . $cacheHeader);
        header('ETag: ' . $etag);
        header('Last-Modified: ' . $lastModified);
        if ($isRasterImg) {
            header('Vary: Accept');
        }

        // PERF: Jawab 304 Not Modified (0 byte transfer) bila cache browser masih cocok
        $ifNoneMatch = trim((string)($_SERVER['HTTP_IF_NONE_MATCH'] ?? ''));
        $ifModSince = trim((string)($_SERVER['HTTP_IF_MODIFIED_SINCE'] ?? ''));
        if ($ifNoneMatch === $etag || ($ifModSince !== '' && strtotime($ifModSince) >= $mtime)) {
            http_response_code(304);
            exit;
        }

        // PERF: Kompresi Gzip untuk CSS/JS/SVG/JSON agar transfer lewat Wi-Fi/LAN hingga 6x lebih cepat
        $isCompressible = in_array($serveExt, ['css', 'js', 'mjs', 'svg', 'json'], true);
        $acceptEncoding = (string)($_SERVER['HTTP_ACCEPT_ENCODING'] ?? '');
        if ($isCompressible && $size > 1024 && stripos($acceptEncoding, 'gzip') !== false && function_exists('gzencode')) {
            $raw = file_get_contents($serveFile);
            if ($raw !== false) {
                $gz = gzencode($raw, 6);
                if ($gz !== false) {
                    header('Content-Encoding: gzip');
                    header('Vary: Accept-Encoding');
                    header('Content-Length: ' . strlen($gz));
                    echo $gz;
                    exit;
                }
            }
        }

        header('Content-Length: ' . $size);
        readfile($serveFile);
        exit;
    }
}

// 3. Tentukan File PHP Target
$targetPhp = $uri === '/' ? $rootDir . DIRECTORY_SEPARATOR . 'index.php' : $requestedFile;
if (!is_file($targetPhp)) {
    http_response_code(404);
    echo "404 Not Found: " . htmlspecialchars($uri);
    exit;
}

// Untuk request POST/AJAX atau API JSON, jalankan langsung tanpa injeksi script
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET' || isset($_GET['action']) || strpos($uri, '/api/') === 0) {
    require $targetPhp;
    exit;
}

// 4. Tangkap Output HTML & Injeksi Script Auto-Reload Client (hemat request saat tab tidak aktif)
ob_start();
require $targetPhp;
$output = ob_get_clean();

$liveReloadSnippet = <<<'HTML'
<!-- Amanmart Local Live-Reload Client -->
<script>
(() => {
    let lastHash = null;
    async function checkChanges() {
        if (document.hidden) return;
        try {
            const res = await fetch('/__livereload?t=' + Date.now(), { cache: 'no-store' });
            if (!res.ok) return;
            const data = await res.json();
            if (!lastHash) {
                lastHash = data.hash;
                return;
            }
            if (data.hash && data.hash !== lastHash) {
                lastHash = data.hash;
                console.log('[Live Reload] Perubahan terdeteksi pada:', data.file);
                if (data.ext === 'css') {
                    document.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
                        const url = new URL(link.href, window.location.origin);
                        if (!url.hostname.includes('googleapis')) {
                            url.searchParams.set('_lr', Date.now());
                            link.href = url.toString();
                        }
                    });
                } else {
                    window.location.reload();
                }
            }
        } catch (e) {}
    }
    setInterval(checkChanges, 1500);
    checkChanges();
})();
</script>
HTML;

if (stripos($output, '</body>') !== false) {
    $output = str_ireplace('</body>', $liveReloadSnippet . "\n</body>", $output);
} else {
    $output .= $liveReloadSnippet;
}

// PERF: Kompresi Gzip untuk halaman HTML agar First Contentful Paint lebih cepat di jaringan LAN
$acceptEncoding = (string)($_SERVER['HTTP_ACCEPT_ENCODING'] ?? '');
if (stripos($acceptEncoding, 'gzip') !== false && function_exists('gzencode')) {
    $gzHtml = gzencode($output, 6);
    if ($gzHtml !== false) {
        header('Content-Encoding: gzip');
        header('Vary: Accept-Encoding');
        header('Content-Length: ' . strlen($gzHtml));
        echo $gzHtml;
        exit;
    }
}

echo $output;
