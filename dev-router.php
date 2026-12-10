<?php
/**
 * Amanmart Local Live-Reload Router
 * Jalankan dengan: php -S localhost:8000 dev-router.php
 * Atau via Node watcher: npm run dev / node dev.js
 */

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$rootDir = __DIR__;

// 1. Endpoint Pengecekan Perubahan File (Live Reload Polling)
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
                    return !in_array($name, ['vendor', 'node_modules', '.git', '.gemini'], true);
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

// 2. Routing Friendly URL (/admin, /admin/, /admin.php)
if ($uri === '/admin' || $uri === '/admin/' || $uri === '/admin.php') {
    $requestedFile = $rootDir . DIRECTORY_SEPARATOR . 'admin.php';
} else {
    // Layani File Statis (CSS, JS, Gambar) secara langsung
    $requestedFile = $rootDir . $uri;
    if ($uri !== '/' && is_file($requestedFile) && pathinfo($requestedFile, PATHINFO_EXTENSION) !== 'php') {
        return false;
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
if ($_SERVER['REQUEST_METHOD'] !== 'GET' || isset($_GET['action']) || strpos($uri, '/api/') === 0) {
    require $targetPhp;
    exit;
}

// 4. Tangkap Output HTML & Injeksi Script Auto-Reload Client
ob_start();
require $targetPhp;
$output = ob_get_clean();

$liveReloadSnippet = <<<'HTML'
<!-- Amanmart Local Live-Reload Client -->
<script>
(() => {
    let lastHash = null;
    async function checkChanges() {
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
                    // Hot-reload CSS tanpa reload penuh halaman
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
    setInterval(checkChanges, 750);
    checkChanges();
})();
</script>
HTML;

if (stripos($output, '</body>') !== false) {
    $output = str_ireplace('</body>', $liveReloadSnippet . "\n</body>", $output);
} else {
    $output .= $liveReloadSnippet;
}

echo $output;
