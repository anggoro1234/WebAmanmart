/**
 * Amanmart Live Development Watcher & PHP Server
 * Jalankan di terminal: node dev.js (atau npm run dev)
 */
const { spawn, execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8000;
const HOST = 'localhost';
const ROOT = __dirname;
const WATCH_EXTS = new Set(['.php', '.css', '.js', '.html']);
const IGNORE_DIRS = new Set(['vendor', 'node_modules', '.git', '.gemini']);

function timeNow() {
    return new Date().toLocaleTimeString('id-ID', { hour12: false });
}

console.log('\x1b[36m======================================================\x1b[0m');
console.log('\x1b[1m\x1b[32m🚀 AMANMART LIVE DEVELOPMENT SERVER AKTIF\x1b[0m');
console.log(`\x1b[33m🌐 URL Publik     :\x1b[0m http://${HOST}:${PORT}`);
console.log(`\x1b[33m🔑 URL Super User :\x1b[0m http://${HOST}:${PORT}/index.php?admin=1`);
console.log(`\x1b[33m📄 Promo Kategori :\x1b[0m http://${HOST}:${PORT}/promo-kategori.php`);
console.log('\x1b[36m======================================================\x1b[0m');
console.log('👀 Memantau perubahan file (.php, .css, .js, .html) secara live...\n');

// 1. Jalankan PHP Built-in Server dengan dev-router.php
const phpServer = spawn('php', ['-S', `${HOST}:${PORT}`, 'dev-router.php'], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe']
});

// Otomatis buka browser ke http://localhost:8000 saat server dijalankan
if (!process.argv.includes('--no-open')) {
    setTimeout(() => {
        const url = `http://${HOST}:${PORT}`;
        if (process.platform === 'win32') {
            spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore', detached: true }).unref();
        }
    }, 600);
}

phpServer.stdout.on('data', (data) => {
    const msg = data.toString().trim();
    if (msg) console.log(`\x1b[90m[HTTP] ${msg}\x1b[0m`);
});

phpServer.stderr.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    for (const line of lines) {
        if (!line || line.includes('/__livereload')) continue;
        console.log(`\x1b[90m[PHP] ${line}\x1b[0m`);
    }
});

// 2. Pantau Perubahan File & Validasi Sintaks Otomatis di Terminal
let debounceTimers = new Map();

function watchDirectory(dirPath) {
    try {
        fs.watch(dirPath, (eventType, filename) => {
            if (!filename) return;
            const fullPath = path.join(dirPath, filename);
            const relPath = path.relative(ROOT, fullPath).replace(/\\/g, '/');

            const parts = relPath.split('/');
            if (parts.some((p) => IGNORE_DIRS.has(p))) return;

            const ext = path.extname(filename).toLowerCase();
            if (!WATCH_EXTS.has(ext) || filename === 'dev-router.php' || filename === 'dev.js') return;

            clearTimeout(debounceTimers.get(relPath));
            debounceTimers.set(
                relPath,
                setTimeout(() => {
                    if (!fs.existsSync(fullPath)) return;

                    console.log(`\x1b[36m[${timeNow()}]\x1b[0m 🔄 Perubahan terdeteksi: \x1b[1m${relPath}\x1b[0m`);

                    if (ext === '.php') {
                        execFile('php', ['-l', fullPath], (err, stdout, stderr) => {
                            if (err) {
                                console.log(`\x1b[31m[${timeNow()}] ❌ PHP Syntax Error:\n${(stderr || stdout).trim()}\x1b[0m`);
                            } else {
                                console.log(`\x1b[32m[${timeNow()}] ✅ PHP Syntax OK -> Browser di-reload otomatis!\x1b[0m`);
                            }
                        });
                    } else if (ext === '.css') {
                        console.log(`\x1b[32m[${timeNow()}] 🎨 CSS Hot-Reload -> Style diperbarui tanpa reload halaman!\x1b[0m`);
                    } else {
                        console.log(`\x1b[32m[${timeNow()}] ⚡ Browser di-reload otomatis!\x1b[0m`);
                    }
                }, 120)
            );
        });

        for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
            if (entry.isDirectory() && !IGNORE_DIRS.has(entry.name)) {
                watchDirectory(path.join(dirPath, entry.name));
            }
        }
    } catch (e) {}
}

watchDirectory(ROOT);

process.on('SIGINT', () => {
    phpServer.kill();
    process.exit(0);
});
