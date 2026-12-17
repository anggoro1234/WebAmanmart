<?php
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/config/content-store.php';

// Tangani AJAX login / logout jika dipanggil langsung
amanmart_handle_auth_request();

$isSuperUser = amanmart_is_superuser();

// Hitung base href secara dinamis agar /admin, /admin/, /admin/index.php, dan /admin.php selalu akurat di Windows & Linux
$scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/index.php'));
if (basename($scriptDir) === 'admin') {
    $scriptDir = str_replace('\\', '/', dirname($scriptDir));
}
$scriptDir = trim($scriptDir, '/.');
$baseHref = $scriptDir === '' ? '/' : '/' . $scriptDir . '/';

$cssVer = @filemtime(__DIR__ . '/assets/css/admin.css') ?: time();
$jsVer  = @filemtime(__DIR__ . '/assets/js/admin.js') ?: time();

$initialContent = $isSuperUser ? amanmart_load_content() : null;
?>
<!DOCTYPE html>
<html lang="id" data-adm-theme="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <base href="<?= htmlspecialchars($baseHref, ENT_QUOTES, 'UTF-8'); ?>">
    <title>Amanmart Studio — Super User Command Center</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
    <script>
        (() => {
            try {
                const saved = localStorage.getItem('amanmart_admin_theme');
                if (saved === 'dark' || saved === 'light') {
                    document.documentElement.setAttribute('data-adm-theme', saved);
                }
            } catch (e) {}
        })();
    </script>
    <link rel="stylesheet" href="assets/css/admin.css?v=<?= (int)$cssVer; ?>">
</head>
<body class="adm-body <?= $isSuperUser ? 'adm-body-studio' : 'adm-body-vault'; ?>">

<?php if (!$isSuperUser): ?>
    <!-- ==================== SUPER USER VAULT LOGIN SCREEN ==================== -->
    <main class="adm-vault-screen" id="admVaultScreen">
        <div class="adm-vault-bg" aria-hidden="true">
            <div class="adm-vault-grid"></div>
            <div class="adm-vault-orb orb-1"></div>
            <div class="adm-vault-orb orb-2"></div>
            <div class="adm-vault-orb orb-3"></div>
            <div class="adm-vault-spotlight" id="admVaultSpotlight"></div>
        </div>

        <div class="adm-vault-shell">
            <!-- Left Botanical Brand & Live Showcase -->
            <section class="adm-vault-showcase" aria-label="Amanmart Studio Showcase">
                <div class="adm-vault-store-backdrop" aria-hidden="true"></div>

                <div class="adm-vault-top-bar">
                    <div class="adm-vault-brand-pill">
                        <img src="assets/images/logo1.png" alt="Amanmart">
                        <span class="adm-vault-divider"></span>
                        <span>STUDIO</span>
                    </div>
                    <div class="adm-vault-status">
                        <span class="adm-pulse-dot"></span>
                        <span>Storefront Live</span>
                    </div>
                </div>

                <div class="adm-vault-hero-copy">
                    <span class="adm-vault-kicker">SUPER USER COMMAND STUDIO</span>
                    <h2>Kendali Penuh Etalase <span>Digital Amanmart</span></h2>
                    <p>
                        Atur kartu katalog, rancang slide promo secara real-time dengan pratinjau langsung, dan kelola kategori unggulan dalam satu ruang kerja modern.
                    </p>
                </div>

                <!-- Floating Interactive Preview Mockups -->
                <div class="adm-vault-stage" aria-hidden="true">
                    <div class="adm-stage-card stage-promo">
                        <div class="adm-stage-chip">Live WYSIWYG</div>
                        <strong>BELANJA HEMAT<br>DI AMANMART!</strong>
                        <div class="adm-stage-pill-row">
                            <span>Katalog</span>
                            <span>Promo</span>
                            <span>Kategori</span>
                        </div>
                    </div>

                    <div class="adm-stage-card stage-timer">
                        <span class="adm-stage-mini-label">FLASH COUNTDOWN</span>
                        <div class="adm-stage-digits">
                            <span>01<i>H</i></span>
                            <b>:</b>
                            <span>15<i>J</i></span>
                            <b>:</b>
                            <span>30<i>M</i></span>
                        </div>
                    </div>

                    <div class="adm-stage-card stage-sync">
                        <div class="adm-stage-sync-icon">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        </div>
                        <div>
                            <strong>Sinkronisasi Instan</strong>
                            <span>Langsung tampil di beranda</span>
                        </div>
                    </div>
                </div>

                <div class="adm-vault-features">
                    <div class="adm-vault-feat">
                        <span class="adm-feat-icon">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect></svg>
                        </span>
                        <span>Drag &amp; Drop Urutan</span>
                    </div>
                    <div class="adm-vault-feat">
                        <span class="adm-feat-icon">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        </span>
                        <span>Pratinjau Live Kartu</span>
                    </div>
                    <div class="adm-vault-feat">
                        <span class="adm-feat-icon">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        </span>
                        <span>Command Palette Ctrl+K</span>
                    </div>
                </div>
            </section>

            <!-- Right Precision Auth Card -->
            <section class="adm-vault-auth" aria-label="Form Login Super User">
                <div class="adm-auth-card" id="admAuthCard">
                    <div class="adm-auth-header">
                        <div class="adm-auth-emblem">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                                <path d="M9 12l2 2 4-4"></path>
                            </svg>
                        </div>
                        <span class="adm-auth-chip">Akses Super User</span>
                    </div>

                    <h1>Masuk ke Studio Admin</h1>
                    <p class="adm-auth-sub">
                        Verifikasi kredensial pengelola untuk membuka kontrol katalog, promo banner, dan kategori Amanmart.
                    </p>

                    <div id="admLoginError" class="adm-login-error" role="alert" hidden></div>

                    <form id="admLoginForm" class="adm-auth-form" novalidate>
                        <div class="adm-field">
                            <label for="admUsername">Username Pengelola</label>
                            <div class="adm-input-icon-wrap">
                                <span class="adm-input-ico" aria-hidden="true">
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                                </span>
                                <input type="text" id="admUsername" placeholder="Masukkan username super user" autocomplete="username" required autofocus>
                            </div>
                        </div>

                        <div class="adm-field">
                            <label for="admPassword">Kata Sandi</label>
                            <div class="adm-input-icon-wrap adm-password-wrap">
                                <span class="adm-input-ico" aria-hidden="true">
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                                </span>
                                <input type="password" id="admPassword" placeholder="Masukkan kata sandi" autocomplete="current-password" required>
                                <button type="button" id="admTogglePass" class="adm-toggle-pass" aria-label="Tampilkan atau sembunyikan kata sandi">
                                    <svg class="ico-eye" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                                    <span class="adm-toggle-pass-text">Lihat</span>
                                </button>
                            </div>
                        </div>

                        <button type="submit" id="admLoginBtn" class="adm-btn adm-btn-primary adm-btn-lg adm-btn-full">
                            <span>Masuk ke Command Studio</span>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                        </button>
                    </form>

                    <div class="adm-auth-footer">
                        <span class="adm-auth-secure">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                            Sesi Terproteksi
                        </span>
                        <a href="index.php" class="adm-back-site">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                            Kembali ke Website
                        </a>
                    </div>
                </div>
            </section>
        </div>
    </main>

<?php else: ?>
    <!-- ==================== SUPER USER STUDIO SHELL ==================== -->
    <div class="adm-studio-backdrop-mesh" aria-hidden="true"></div>
    <div class="adm-mobile-overlay" id="admMobileOverlay" hidden></div>

    <div class="adm-shell" id="admShell">
        <!-- FLOATING STUDIO SIDEBAR -->
        <aside class="adm-sidebar" id="admSidebar" aria-label="Menu Utama Studio">
            <div class="adm-sidebar-top">
                <a href="index.php" class="adm-brand-box" title="Buka Website Amanmart" target="_blank" rel="noopener noreferrer">
                    <span class="adm-brand-logo">
                        <img src="assets/images/logo1.png" alt="Amanmart">
                    </span>
                    <div class="adm-brand-meta">
                        <span class="adm-brand-title">Amanmart</span>
                        <span class="adm-brand-badge">
                            <i class="adm-pulse-dot sm"></i>
                            SUPER USER
                        </span>
                    </div>
                </a>
                <button type="button" class="adm-icon-btn adm-mobile-close-btn" id="admSidebarClose" aria-label="Tutup Navigasi">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>

            <!-- Quick Command Trigger -->
            <button type="button" class="adm-cmd-trigger" id="admCmdTrigger" title="Buka Command Palette (Ctrl+K)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <span>Cari &amp; perintah cepat...</span>
                <kbd>Ctrl K</kbd>
            </button>

            <div class="adm-nav-section">
                <div class="adm-nav-group-title">Workspace Studio</div>
                <nav class="adm-nav" aria-label="Navigasi Dashboard">
                    <button type="button" class="adm-nav-btn active" data-tab="overview">
                        <span class="adm-nav-left">
                            <span class="adm-nav-ico">
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="2"></rect><rect x="14" y="3" width="7" height="5" rx="2"></rect><rect x="14" y="12" width="7" height="9" rx="2"></rect><rect x="3" y="16" width="7" height="5" rx="2"></rect></svg>
                            </span>
                            <span>Studio Overview</span>
                        </span>
                        <span class="adm-nav-pill-tag">Hub</span>
                    </button>

                    <button type="button" class="adm-nav-btn" data-tab="catalog">
                        <span class="adm-nav-left">
                            <span class="adm-nav-ico">
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                            </span>
                            <span>Explore Katalog</span>
                        </span>
                        <span class="adm-nav-count" id="navCountCatalog">0</span>
                    </button>

                    <button type="button" class="adm-nav-btn" data-tab="promo">
                        <span class="adm-nav-left">
                            <span class="adm-nav-ico">
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                            </span>
                            <span>Promo &amp; Timer</span>
                        </span>
                        <span class="adm-nav-count" id="navCountPromo">0</span>
                    </button>

                    <button type="button" class="adm-nav-btn" data-tab="categories">
                        <span class="adm-nav-left">
                            <span class="adm-nav-ico">
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
                            </span>
                            <span>Kategori Unggulan</span>
                        </span>
                        <span class="adm-nav-count" id="navCountCategories">0</span>
                    </button>

                    <button type="button" class="adm-nav-btn" data-tab="promo_pages">
                        <span class="adm-nav-left">
                            <span class="adm-nav-ico">
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="9" y1="12" x2="21" y2="12"></line></svg>
                            </span>
                            <span>Mailer Promo Page</span>
                        </span>
                        <span class="adm-nav-count" id="navCountPromoPages">0</span>
                    </button>

                    <button type="button" class="adm-nav-btn" data-tab="articles">
                        <span class="adm-nav-left">
                            <span class="adm-nav-ico">
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"></path><path d="M18 14h-8"></path><path d="M15 18h-5"></path><path d="M10 6h8v4h-8V6Z"></path></svg>
                            </span>
                            <span>News &amp; Artikel</span>
                        </span>
                        <span class="adm-nav-count" id="navCountArticles">0</span>
                    </button>

                    <button type="button" class="adm-nav-btn" data-tab="reels">
                        <span class="adm-nav-left">
                            <span class="adm-nav-ico">
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                            </span>
                            <span>Instagram Reels</span>
                        </span>
                        <span class="adm-nav-count" id="navCountReels">0</span>
                    </button>
                </nav>
            </div>

            <div class="adm-nav-section">
                <div class="adm-nav-group-title">Alat Cepat</div>
                <div class="adm-quick-tools-stack">
                    <button type="button" class="adm-side-util-btn" id="admOpenPreviewBtn">
                        <span class="adm-nav-ico">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><rect x="2" y="3" width="20" height="14" rx="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                        </span>
                        <span>Live Store Preview</span>
                    </button>
                    <button type="button" class="adm-side-util-btn" id="admThemeToggleBtn">
                        <span class="adm-nav-ico" id="admThemeIcon">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                        </span>
                        <span id="admThemeLabel">Mode Malam Studio</span>
                    </button>
                </div>
            </div>

            <!-- Super User Profile & Footer -->
            <div class="adm-sidebar-footer">
                <div class="adm-su-card">
                    <div class="adm-su-avatar">SU</div>
                    <div class="adm-su-info">
                        <strong>Super User</strong>
                        <span id="admSyncStatus">Tersinkronisasi</span>
                    </div>
                    <span class="adm-su-dot" title="Sesi Aktif"></span>
                </div>

                <div class="adm-footer-links">
                    <a href="index.php" target="_blank" rel="noopener noreferrer" class="adm-side-link site" title="Buka halaman publik di tab baru">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                        <span>Buka Web</span>
                    </a>
                    <button type="button" id="admLogoutBtn" class="adm-side-link logout" title="Keluar dari Super User">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                        <span>Keluar</span>
                    </button>
                </div>
            </div>
        </aside>

        <!-- MAIN STUDIO WORKSPACE -->
        <main class="adm-main">
            <!-- Sticky Glass Command Header -->
            <header class="adm-topbar">
                <div class="adm-topbar-left">
                    <button type="button" class="adm-icon-btn adm-mobile-menu-btn" id="admMobileMenuBtn" aria-label="Buka Menu">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                    </button>
                    <div class="adm-topbar-heading">
                        <div class="adm-breadcrumb">
                            <span>Amanmart Studio</span>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="9 18 15 12 9 6"></polyline></svg>
                            <strong id="admActiveBreadcrumb">Studio Overview</strong>
                        </div>
                        <h1 id="admTopbarTitle">Command Center</h1>
                    </div>
                </div>

                <div class="adm-topbar-actions">
                    <div class="adm-live-clock" id="admLiveClock" title="Waktu Lokal Server / Browser">
                        <span class="adm-pulse-dot sm"></span>
                        <span id="admClockText">--:-- WIB</span>
                    </div>

                    <button type="button" class="adm-btn adm-btn-ghost adm-hide-sm" id="admTopPreviewBtn" title="Pratinjau Website Langsung">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        <span>Live Preview</span>
                    </button>

                    <button type="button" id="admResetAllBtn" class="adm-btn adm-btn-warn" title="Pulihkan seluruh konten ke default">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
                        <span class="adm-hide-xs">Reset Default</span>
                    </button>

                    <button type="button" id="admQuickCreateBtn" class="adm-btn adm-btn-primary">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span>Tambah Baru</span>
                    </button>
                </div>
            </header>

            <!-- ==================== PANEL 0: STUDIO OVERVIEW (BENTO HUB) ==================== -->
            <section id="tab-overview" class="adm-tab-panel adm-fade-in">
                <!-- Hero Greeting Banner -->
                <div class="adm-hero-bento">
                    <div class="adm-hero-bento-content">
                        <span class="adm-hero-tag">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                            Super User Workspace Aktif
                        </span>
                        <h2 id="admGreetingTitle">Selamat Datang di Amanmart Studio</h2>
                        <p>
                            Semua pembaruan kartu katalog, banner promo, hitung mundur, dan kategori langsung tersimpan ke <code>site_content.json</code> dan terpublikasi otomatis ke halaman utama.
                        </p>
                        <div class="adm-hero-bento-cta">
                            <button type="button" class="adm-btn adm-btn-glow" data-quick-add="catalog">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                Tambah Kartu Katalog
                            </button>
                            <button type="button" class="adm-btn adm-btn-glass" data-jump-tab="promo">
                                Atur Flash Promo &amp; Timer &rarr;
                            </button>
                        </div>
                    </div>

                    <!-- Mini Live Storefront Telemetry Card -->
                    <div class="adm-hero-mini-store" id="admHeroMiniStore">
                        <div class="adm-mini-browser-bar">
                            <div class="adm-browser-dots"><i></i><i></i><i></i></div>
                            <span>amanmart / beranda</span>
                            <button type="button" class="adm-mini-open-btn" id="admMiniPreviewTrigger">Perbesar</button>
                        </div>
                        <div class="adm-mini-store-body">
                            <div class="adm-mini-promo-box" id="ovMiniPromoBox">
                                <div class="adm-mini-promo-text">
                                    <span class="adm-mini-badge" id="ovMiniSlideBadge">Promo Utama</span>
                                    <strong id="ovMiniSlideTitle">BELANJA HEMAT DI AMANMART!</strong>
                                </div>
                                <img id="ovMiniSlideImg" src="" alt="Preview Promo">
                            </div>
                            <div class="adm-mini-cd-box">
                                <span id="ovMiniCdTitle">FLASH PROMO</span>
                                <div class="adm-mini-cd-digits" id="ovMiniCdTimer">01 : 15 : 30</div>
                                <small id="ovMiniCdMode">Mode Durasi</small>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 4 KPI Bento Cards -->
                <div class="adm-kpi-grid" aria-label="Statistik Konten">
                    <button type="button" class="adm-kpi-card" data-jump-tab="catalog">
                        <div class="adm-kpi-head">
                            <span class="adm-kpi-icon green">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                            </span>
                            <span class="adm-kpi-arrow">&rarr;</span>
                        </div>
                        <div class="adm-kpi-val" id="statCatalog">0</div>
                        <div class="adm-kpi-label">Explore Katalog Kami</div>
                        <div class="adm-kpi-sub" id="statCatalogSub">0 item produk ditandai</div>
                    </button>

                    <button type="button" class="adm-kpi-card" data-jump-tab="promo">
                        <div class="adm-kpi-head">
                            <span class="adm-kpi-icon orange">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                            </span>
                            <span class="adm-kpi-arrow">&rarr;</span>
                        </div>
                        <div class="adm-kpi-val" id="statPromo">0</div>
                        <div class="adm-kpi-label">Slide Banner Promo</div>
                        <div class="adm-kpi-sub" id="statPromoSub">Slider aktif di beranda</div>
                    </button>

                    <button type="button" class="adm-kpi-card" data-jump-tab="categories">
                        <div class="adm-kpi-head">
                            <span class="adm-kpi-icon teal">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
                            </span>
                            <span class="adm-kpi-arrow">&rarr;</span>
                        </div>
                        <div class="adm-kpi-val" id="statCategories">0</div>
                        <div class="adm-kpi-label">Kategori Unggulan</div>
                        <div class="adm-kpi-sub" id="statCategoriesSub">0 produk unggulan</div>
                    </button>

                    <button type="button" class="adm-kpi-card" data-jump-tab="promo">
                        <div class="adm-kpi-head">
                            <span class="adm-kpi-icon violet">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                            </span>
                            <span class="adm-kpi-pill live">LIVE</span>
                        </div>
                        <div class="adm-kpi-val adm-kpi-mono" id="statTotalItems">0</div>
                        <div class="adm-kpi-label">Total Elemen Aktif</div>
                        <div class="adm-kpi-sub" id="statHealthSub">Semua media &amp; tag siap</div>
                    </button>
                </div>

                <!-- Secondary Bento Row: Launchpad + Category Palette + Activity Log -->
                <div class="adm-bento-lower">
                    <div class="adm-bento-panel">
                        <div class="adm-bento-panel-head">
                            <div>
                                <h3>Aksi Cepat Studio</h3>
                                <p>Pintasan instan untuk memperbarui konten toko Anda.</p>
                            </div>
                        </div>
                        <div class="adm-launchpad-grid">
                            <button type="button" class="adm-launch-tile" data-quick-add="catalog">
                                <span class="adm-launch-ico green">+</span>
                                <strong>Kartu Katalog Baru</strong>
                                <small>Tambah item carousel</small>
                            </button>
                            <button type="button" class="adm-launch-tile" data-quick-add="promo">
                                <span class="adm-launch-ico orange">+</span>
                                <strong>Slide Promo Baru</strong>
                                <small>Buat banner hero diskon</small>
                            </button>
                            <button type="button" class="adm-launch-tile" data-quick-add="categories">
                                <span class="adm-launch-ico teal">+</span>
                                <strong>Kategori Baru</strong>
                                <small>Tambah kartu kategori</small>
                            </button>
                            <button type="button" class="adm-launch-tile" data-jump-tab="promo_pages">
                                <span class="adm-launch-ico slate">&#9733;</span>
                                <strong>Mailer Promo Page</strong>
                                <small>Atur flyer kiri &amp; kotak kanan</small>
                            </button>
                        </div>

                        <div class="adm-bento-subhead">
                            <span>Distribusi Konten Etalase</span>
                            <strong id="ovDistributionLabel">100% Terisi</strong>
                        </div>
                        <div class="adm-dist-bar" id="ovDistributionBar" aria-hidden="true">
                            <span class="dist-seg seg-catalog" style="width:34%"></span>
                            <span class="dist-seg seg-promo" style="width:33%"></span>
                            <span class="dist-seg seg-cat" style="width:33%"></span>
                        </div>
                        <div class="adm-dist-legend">
                            <span><i class="dot green"></i>Katalog</span>
                            <span><i class="dot orange"></i>Promo Slides</span>
                            <span><i class="dot teal"></i>Kategori</span>
                        </div>
                    </div>

                    <div class="adm-bento-panel">
                        <div class="adm-bento-panel-head">
                            <div>
                                <h3>Aktivitas Sesi Ini</h3>
                                <p>Jejak perubahan real-time selama Anda masuk.</p>
                            </div>
                            <button type="button" class="adm-text-btn" id="admClearLogBtn">Bersihkan</button>
                        </div>
                        <ul class="adm-activity-list" id="admActivityList"></ul>
                    </div>
                </div>
            </section>

            <!-- ==================== PANEL 1: EXPLORE KATALOG KAMI ==================== -->
            <section id="tab-catalog" class="adm-tab-panel adm-fade-in" hidden>
                <div class="adm-panel-head">
                    <div class="adm-panel-title">
                        <h2>Explore Katalog Kami</h2>
                        <p>Seret &amp; lepas kartu untuk mengatur urutan carousel. Klik ikon bintang untuk menentukan kartu tengah utama.</p>
                    </div>
                    <div class="adm-panel-tools">
                        <div class="adm-search-wrap">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                            <input type="search" id="searchCatalog" class="adm-search-input" placeholder="Cari kartu katalog...">
                        </div>

                        <div class="adm-view-toggle" role="group" aria-label="Tampilan Daftar">
                            <button type="button" class="adm-view-btn active" data-view-target="gridCatalog" data-view="grid" title="Tampilan Grid">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></svg>
                            </button>
                            <button type="button" class="adm-view-btn" data-view-target="gridCatalog" data-view="list" title="Tampilan List Ringkas">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                            </button>
                        </div>

                        <button type="button" class="adm-btn adm-btn-warn" data-reset-section="catalog">Reset Section</button>
                        <button type="button" class="adm-btn adm-btn-primary" id="addCatalogBtn">+ Tambah Kartu</button>
                    </div>
                </div>
                <div id="gridCatalog" class="adm-cards-grid" data-sortable-section="catalog"></div>
            </section>

            <!-- ==================== PANEL 2: PROMO UTAMA & COUNTDOWN ==================== -->
            <section id="tab-promo" class="adm-tab-panel adm-fade-in" hidden>
                <div class="adm-panel-head">
                    <div class="adm-panel-title">
                        <h2>Studio Countdown Flash Promo</h2>
                        <p>Ubah teks, tombol ajakan, atau durasi — pratinjau kartu gelap di sebelah kanan diperbarui secara langsung.</p>
                    </div>
                </div>

                <!-- Split Countdown Editor + Live WYSIWYG Preview -->
                <div class="adm-countdown-studio">
                    <form id="countdownForm" class="adm-countdown-box" novalidate>
                        <div class="adm-preset-bar">
                            <span>Preset Cepat Durasi:</span>
                            <div class="adm-preset-pills">
                                <button type="button" class="adm-preset-pill" data-cd-preset="0,6,0">6 Jam</button>
                                <button type="button" class="adm-preset-pill" data-cd-preset="1,0,0">1 Hari</button>
                                <button type="button" class="adm-preset-pill" data-cd-preset="3,0,0">3 Hari</button>
                                <button type="button" class="adm-preset-pill" data-cd-preset="7,0,0">7 Hari</button>
                                <button type="button" class="adm-preset-pill" data-cd-preset-clear="1">Pakai Tanggal</button>
                            </div>
                        </div>

                        <div class="adm-countdown-grid">
                            <div class="adm-field span-2">
                                <label for="cdTitleInput">Judul Countdown *</label>
                                <input type="text" id="cdTitleInput" placeholder="AMBIL PROMO NYA!!!" required>
                            </div>
                            <div class="adm-field span-2">
                                <label for="cdSubtitleInput">Subjudul Countdown *</label>
                                <input type="text" id="cdSubtitleInput" placeholder="DAPATKAN DISKONYA!!" required>
                            </div>
                            <div class="adm-field">
                                <label for="cdDaysInput">Hari (0–99)</label>
                                <input type="number" id="cdDaysInput" min="0" max="99" required>
                            </div>
                            <div class="adm-field">
                                <label for="cdHoursInput">Jam (0–23)</label>
                                <input type="number" id="cdHoursInput" min="0" max="23" required>
                            </div>
                            <div class="adm-field">
                                <label for="cdMinutesInput">Menit (0–59)</label>
                                <input type="number" id="cdMinutesInput" min="0" max="59" required>
                            </div>
                            <div class="adm-field">
                                <label for="cdEndDatetimeInput">Target Tanggal (Opsional)</label>
                                <input type="datetime-local" id="cdEndDatetimeInput">
                            </div>
                            <div class="adm-field span-2">
                                <label for="cdCtaTextInput">Teks Tombol CTA *</label>
                                <input type="text" id="cdCtaTextInput" placeholder="COBA SEKARANG" required>
                            </div>
                            <div class="adm-field span-2">
                                <label for="cdCtaLinkInput">Link Tombol CTA *</label>
                                <input type="text" id="cdCtaLinkInput" placeholder="promo-kategori.php" required>
                            </div>
                        </div>

                        <div class="adm-countdown-footer">
                            <span class="adm-hint-inline" id="cdModeHint">Jika Target Tanggal diisi, timer dihitung otomatis hingga tanggal tersebut.</span>
                            <button type="submit" id="saveCountdownBtn" class="adm-btn adm-btn-primary">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                                Simpan Countdown
                            </button>
                        </div>
                    </form>

                    <!-- Live WYSIWYG Countdown Replica -->
                    <aside class="adm-cd-preview-stage" aria-label="Pratinjau Langsung Kartu Countdown">
                        <div class="adm-preview-caption">
                            <span class="adm-pulse-dot sm"></span>
                            <span>LIVE WYSIWYG PREVIEW</span>
                        </div>
                        <div class="adm-live-cd-card">
                            <h3 class="adm-live-cd-title" id="cdLiveTitle">AMBIL PROMO NYA!!!</h3>
                            <div class="adm-live-cd-row">
                                <div class="adm-live-cd-unit">
                                    <div class="adm-live-cd-box" id="cdLiveDays">01</div>
                                    <span>Hari</span>
                                </div>
                                <span class="adm-live-cd-colon">:</span>
                                <div class="adm-live-cd-unit">
                                    <div class="adm-live-cd-box" id="cdLiveHours">15</div>
                                    <span>Jam</span>
                                </div>
                                <span class="adm-live-cd-colon">:</span>
                                <div class="adm-live-cd-unit">
                                    <div class="adm-live-cd-box" id="cdLiveMinutes">30</div>
                                    <span>Menit</span>
                                </div>
                            </div>
                            <p class="adm-live-cd-sub" id="cdLiveSubtitle">DAPATKAN DISKONYA!!</p>
                            <span class="adm-live-cd-btn" id="cdLiveCta">COBA SEKARANG</span>
                            <span class="adm-live-cd-link-tag" id="cdLiveLink">promo-kategori.php</span>
                        </div>
                    </aside>
                </div>

                <div class="adm-panel-head adm-panel-head-spaced">
                    <div class="adm-panel-title">
                        <h2>Kartu Slide Banner Promo</h2>
                        <p>Kelola urutan &amp; desain slide promo utama di hero beranda (seret kartu untuk mengubah urutan slide).</p>
                    </div>
                    <div class="adm-panel-tools">
                        <div class="adm-search-wrap">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                            <input type="search" id="searchPromo" class="adm-search-input" placeholder="Cari slide promo...">
                        </div>
                        <button type="button" class="adm-btn adm-btn-warn" data-reset-section="promo">Reset Section</button>
                        <button type="button" class="adm-btn adm-btn-primary" id="addPromoBtn">+ Tambah Slide Promo</button>
                    </div>
                </div>
                <div id="gridPromo" class="adm-cards-grid" data-sortable-section="promo"></div>
            </section>

            <!-- ==================== PANEL 3: KATEGORI UNGGULAN ==================== -->
            <section id="tab-categories" class="adm-tab-panel adm-fade-in" hidden>
                <div class="adm-panel-head">
                    <div class="adm-panel-title">
                        <h2>Kategori Unggulan</h2>
                        <p>Kelola kartu kategori (Food, Fresh, Snack, Household) beserta tema warna, gambar, dan daftar produknya.</p>
                    </div>
                    <div class="adm-panel-tools">
                        <div class="adm-search-wrap">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                            <input type="search" id="searchCategories" class="adm-search-input" placeholder="Cari kategori...">
                        </div>

                        <div class="adm-view-toggle" role="group" aria-label="Tampilan Daftar">
                            <button type="button" class="adm-view-btn active" data-view-target="gridCategories" data-view="grid" title="Tampilan Grid">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></svg>
                            </button>
                            <button type="button" class="adm-view-btn" data-view-target="gridCategories" data-view="list" title="Tampilan List Ringkas">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                            </button>
                        </div>

                        <button type="button" class="adm-btn adm-btn-warn" data-reset-section="categories">Reset Section</button>
                        <button type="button" class="adm-btn adm-btn-primary" id="addCategoryBtn">+ Tambah Kategori</button>
                    </div>
                </div>
                <div id="gridCategories" class="adm-cards-grid" data-sortable-section="categories"></div>
            </section>

            <!-- ==================== PANEL 4: MAILER PROMO PAGE (promo-kategori.php) ==================== -->
            <section id="tab-promo_pages" class="adm-tab-panel adm-fade-in" hidden>
                <div class="adm-panel-head">
                    <div class="adm-panel-title">
                        <h2>Mailer Promo Halaman Kategori</h2>
                        <p>Kelola gambar <strong>Mailer Promo Kiri</strong> (poster vertikal) &amp; <strong>Mailer Promo Kanan</strong> (kotak kecil) yang tampil pada halaman <code>promo-kategori.php</code>.</p>
                    </div>
                    <div class="adm-panel-tools">
                        <div class="adm-search-wrap">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                            <input type="search" id="searchPromoPages" class="adm-search-input" placeholder="Cari halaman promo...">
                        </div>
                        <a href="promo-kategori.php" target="_blank" rel="noopener noreferrer" class="adm-btn adm-btn-secondary">Buka promo-kategori.php</a>
                        <button type="button" class="adm-btn adm-btn-warn" data-reset-section="promo_pages">Reset Section</button>
                        <button type="button" class="adm-btn adm-btn-primary" id="addPromoPageBtn">+ Tambah Promo Kategori</button>
                    </div>
                </div>
                <div id="gridPromoPages" class="adm-cards-grid adm-mailer-grid"></div>
            </section>

            <!-- ==================== PANEL 5: NEWS & ARTIKEL ==================== -->
            <section id="tab-articles" class="adm-tab-panel adm-fade-in" hidden>
                <div class="adm-panel-head">
                    <div class="adm-panel-title">
                        <h2>News &amp; Artikel Amanmart</h2>
                        <p>Kelola artikel editorial di beranda (klik ikon bintang untuk menentukan <strong>Sorotan Utama</strong>, seret kartu untuk mengubah urutan).</p>
                    </div>
                    <div class="adm-panel-tools">
                        <div class="adm-search-wrap">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                            <input type="search" id="searchArticles" class="adm-search-input" placeholder="Cari judul, kategori, penulis...">
                        </div>

                        <div class="adm-view-toggle" role="group" aria-label="Tampilan Artikel">
                            <button type="button" class="adm-view-btn active" data-view-target="gridArticles" data-view="grid" title="Tampilan Grid">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></svg>
                            </button>
                            <button type="button" class="adm-view-btn" data-view-target="gridArticles" data-view="list" title="Tampilan List Ringkas">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                            </button>
                        </div>

                        <button type="button" class="adm-btn adm-btn-warn" data-reset-section="articles">Reset Section</button>
                        <button type="button" class="adm-btn adm-btn-primary" id="addArticleBtn">+ Tambah Artikel</button>
                    </div>
                </div>
                <div id="gridArticles" class="adm-cards-grid" data-sortable-section="articles"></div>
            </section>

            <!-- ==================== PANEL 6: INSTAGRAM REELS (INPUT URL CEPAT) ==================== -->
            <section id="tab-reels" class="adm-tab-panel adm-fade-in" hidden>
                <div class="adm-panel-head">
                    <div class="adm-panel-title">
                        <h2>Instagram Reels &amp; Post Showcase</h2>
                        <p>Cukup <strong>tempel URL postingan atau Reels Instagram</strong> (atau link video <code>.mp4</code> / foto) lalu langsung tampil di beranda <code>#amanmart-reels</code>.</p>
                    </div>
                    <div class="adm-panel-tools">
                        <div class="adm-search-wrap">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                            <input type="search" id="searchReels" class="adm-search-input" placeholder="Cari URL, label, atau caption...">
                        </div>
                        <button type="button" class="adm-btn adm-btn-warn" data-reset-section="reels">Reset Section</button>
                        <button type="button" class="adm-btn adm-btn-primary" id="addReelBtn">+ Edit Detail Baru</button>
                    </div>
                </div>

                <!-- Bar Tambah Cepat Hanya Dengan Tempel URL -->
                <form id="quickReelForm" class="adm-reel-quickbar" novalidate>
                    <div class="adm-reel-quickbar-head">
                        <div class="adm-reel-quickbar-title">
                            <span class="adm-reel-ig-dot" aria-hidden="true"></span>
                            <strong>Tambah Cepat via URL Instagram</strong>
                        </div>
                        <span id="quickReelDetectBadge" class="adm-reel-detect-badge">Tempel URL Instagram / MP4 / Foto</span>
                    </div>
                    <div class="adm-reel-quickbar-row">
                        <input
                            type="url"
                            id="quickReelUrlInput"
                            class="adm-reel-quick-input"
                            placeholder="Contoh: https://www.instagram.com/reel/ABC123xyz/ atau https://www.instagram.com/p/XYZ456/"
                            autocomplete="off"
                            required
                        >
                        <button type="submit" id="quickReelAddBtn" class="adm-btn adm-btn-primary">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                            <span>Tambah &amp; Tampilkan</span>
                        </button>
                    </div>
                </form>

                <div id="gridReels" class="adm-cards-grid adm-reels-admin-grid" data-sortable-section="reels"></div>
            </section>
        </main>
    </div>

    <!-- ==================== SPLIT LIVE-STUDIO CARD EDITOR MODAL ==================== -->
    <div id="admEditorModal" class="adm-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="admEditorTitle" hidden>
        <div class="adm-modal-card adm-modal-studio">
            <div class="adm-modal-head">
                <div class="adm-modal-head-info">
                    <span class="adm-modal-section-pill" id="admEditorSectionPill">KATALOG</span>
                    <h3 id="admEditorTitle">Edit Kartu</h3>
                </div>
                <button type="button" id="admEditorClose" class="adm-modal-close" aria-label="Tutup">&times;</button>
            </div>

            <div class="adm-editor-split">
                <!-- Left Form Controls -->
                <div class="adm-editor-form-pane">
                    <form id="admEditorForm" novalidate>
                        <input type="hidden" id="edSection">
                        <input type="hidden" id="edIndex">

                        <!-- Wrapper Upload Gambar Tunggal (Catalog, Promo Slide, Kategori) -->
                        <div id="admSingleImageBlock">
                            <!-- Drag & Drop Image Upload Zone -->
                            <div class="adm-dropzone" id="admImageDropzone">
                                <input type="file" id="edImageFile" accept="image/jpeg,image/png,image/webp,image/gif" hidden>
                                <div class="adm-dropzone-thumb">
                                    <img id="edPreviewImg" src="" alt="Preview">
                                </div>
                                <div class="adm-dropzone-content">
                                    <strong>Seret foto ke sini atau <button type="button" id="edBrowseImgBtn" class="adm-inline-link">Pilih File</button></strong>
                                    <span id="edImgStatus">JPG, PNG, WebP, GIF • Maksimal 5MB</span>
                                    <div class="adm-upload-bar" id="edUploadBar" hidden><i></i></div>
                                </div>
                            </div>

                            <div class="adm-field">
                                <label for="edImageUrl">URL / Path Gambar</label>
                                <input type="text" id="edImageUrl" placeholder="https://... atau assets/images/...">
                            </div>

                            <!-- Quick Media Library Strip (Auto-populated from site media) -->
                            <div class="adm-media-strip-wrap" id="edMediaStripWrap">
                                <span class="adm-media-strip-label">Atau gunakan media tersimpan:</span>
                                <div class="adm-media-strip" id="edMediaStrip"></div>
                            </div>
                        </div>

                        <!-- Field Khusus Catalog -->
                        <div id="edFieldsCatalog" hidden>
                            <div class="adm-field">
                                <label for="edCatTitle">Judul Kartu *</label>
                                <input type="text" id="edCatTitle" placeholder="Contoh: Bahan Makanan & Produk Segar">
                            </div>

                            <div class="adm-switch-card">
                                <div>
                                    <strong>Kartu Utama (Center Spotlight)</strong>
                                    <small>Ditampilkan di tengah carousel dengan skala lebih menonjol.</small>
                                </div>
                                <label class="adm-switch">
                                    <input type="checkbox" id="edCatFeaturedToggle">
                                    <span class="adm-switch-slider"></span>
                                </label>
                                <select id="edCatFeatured" hidden>
                                    <option value="false">Normal</option>
                                    <option value="true">Kartu Utama (Center)</option>
                                </select>
                            </div>

                            <div class="adm-field">
                                <label for="edCatDesc">Deskripsi Lengkap *</label>
                                <textarea id="edCatDesc" rows="3" placeholder="Deskripsi yang tampil saat kartu diklik..."></textarea>
                            </div>

                            <div class="adm-field">
                                <label for="edCatTagsInput">Daftar Produk / Tag <small class="adm-label-hint">(Enter atau koma untuk menambah)</small></label>
                                <div class="adm-chip-builder" data-chip-target="edCatTags">
                                    <div class="adm-chips-list" id="edCatTagsChips"></div>
                                    <input type="text" id="edCatTagsInput" class="adm-chip-input" placeholder="Ketik item lalu tekan Enter...">
                                </div>
                                <input type="hidden" id="edCatTags">
                            </div>
                        </div>

                        <!-- Field Khusus Promo Slide -->
                        <div id="edFieldsPromo" hidden>
                            <div class="adm-form-2col">
                                <div class="adm-field">
                                    <label for="edPromoTitle">Headline Promo * (Enter = baris baru)</label>
                                    <textarea id="edPromoTitle" rows="2" placeholder="BELANJA HEMAT&#10;DI AMANMART!"></textarea>
                                </div>
                                <div class="adm-field">
                                    <label for="edPromoBadge">Label Badge</label>
                                    <input type="text" id="edPromoBadge" placeholder="Promo Utama">
                                </div>
                            </div>
                            <div class="adm-field">
                                <label for="edPromoSubtitle">Subjudul Promo *</label>
                                <input type="text" id="edPromoSubtitle" placeholder="Diskon harian untuk kebutuhan pokok...">
                            </div>
                            <div class="adm-form-2col">
                                <div class="adm-field">
                                    <label for="edPromoCtaText">Teks Tombol</label>
                                    <input type="text" id="edPromoCtaText" placeholder="Lihat Promo!">
                                </div>
                                <div class="adm-field">
                                    <label for="edPromoCtaLink">Link Tujuan</label>
                                    <input type="text" id="edPromoCtaLink" placeholder="promo-kategori.php">
                                </div>
                            </div>
                        </div>

                        <!-- Field Khusus Kategori Unggulan -->
                        <div id="edFieldsCategory" hidden>
                            <div class="adm-form-2col">
                                <div class="adm-field">
                                    <label for="edCatgName">Nama Kategori *</label>
                                    <input type="text" id="edCatgName" placeholder="Contoh: Food">
                                </div>
                                <div class="adm-field">
                                    <label for="edCatgSubtitle">Subjudul di Kartu *</label>
                                    <input type="text" id="edCatgSubtitle" placeholder="Makanan & Bahan Pokok">
                                </div>
                            </div>

                            <!-- Visual Color Swatch Picker -->
                            <div class="adm-field">
                                <label>Tema Warna Kartu</label>
                                <div class="adm-swatch-grid" id="edThemeSwatches">
                                    <button type="button" class="adm-swatch active" data-theme-val="theme-green">
                                        <span class="adm-swatch-orb theme-green"></span>
                                        <span>Green</span>
                                    </button>
                                    <button type="button" class="adm-swatch" data-theme-val="theme-emerald">
                                        <span class="adm-swatch-orb theme-emerald"></span>
                                        <span>Emerald</span>
                                    </button>
                                    <button type="button" class="adm-swatch" data-theme-val="theme-orange">
                                        <span class="adm-swatch-orb theme-orange"></span>
                                        <span>Orange</span>
                                    </button>
                                    <button type="button" class="adm-swatch" data-theme-val="theme-teal">
                                        <span class="adm-swatch-orb theme-teal"></span>
                                        <span>Teal</span>
                                    </button>
                                </div>
                                <select id="edCatgTheme" hidden>
                                    <option value="theme-green">Hijau Segar (Green)</option>
                                    <option value="theme-emerald">Hijau Zamrud (Emerald)</option>
                                    <option value="theme-orange">Oranye Cerah (Orange)</option>
                                    <option value="theme-teal">Hijau Tua (Teal)</option>
                                </select>
                            </div>

                            <div class="adm-form-2col">
                                <div class="adm-field">
                                    <label for="edCatgBadge">Badge Modal Detail</label>
                                    <input type="text" id="edCatgBadge" placeholder="Kategori Food">
                                </div>
                                <div class="adm-field">
                                    <label for="edCatgModalTitle">Judul Lengkap Modal</label>
                                    <input type="text" id="edCatgModalTitle" placeholder="Food — Makanan & Bahan Pokok">
                                </div>
                            </div>

                            <div class="adm-field">
                                <label for="edCatgDesc">Deskripsi Kategori *</label>
                                <textarea id="edCatgDesc" rows="3" placeholder="Jelaskan daftar produk unggulan kategori ini..."></textarea>
                            </div>

                            <div class="adm-field">
                                <label for="edCatgProductsInput">Daftar Produk Unggulan <small class="adm-label-hint">(Enter atau koma)</small></label>
                                <div class="adm-chip-builder" data-chip-target="edCatgProducts">
                                    <div class="adm-chips-list" id="edCatgProductsChips"></div>
                                    <input type="text" id="edCatgProductsInput" class="adm-chip-input" placeholder="Ketik nama produk lalu tekan Enter...">
                                </div>
                                <input type="hidden" id="edCatgProducts">
                            </div>
                        </div>

                        <!-- Field Khusus Mailer Promo Page (promo-kategori.php) -->
                        <div id="edFieldsPromoPage" hidden>
                            <div class="adm-form-2col">
                                <div class="adm-field">
                                    <label for="edPpLabel">Nama Tab Kategori *</label>
                                    <input type="text" id="edPpLabel" placeholder="Contoh: Semua Promo / Food / Fresh">
                                </div>
                                <div class="adm-field">
                                    <label for="edPpKey">Slug URL (?kategori=...) *</label>
                                    <input type="text" id="edPpKey" placeholder="contoh: fresh">
                                </div>
                            </div>

                            <!-- SLOT 1: MAILER PROMO KIRI -->
                            <div class="adm-mailer-slot-box">
                                <div class="adm-mailer-slot-head">
                                    <div>
                                        <strong>Slot Kiri — Mailer Promo Vertikal</strong>
                                        <small>Tampil di kotak besar sebelah kiri pada promo-kategori.php</small>
                                    </div>
                                    <div class="adm-seg-switch" id="edLeftModeSwitch">
                                        <button type="button" class="adm-seg-btn" data-mode="poster">Poster Penuh</button>
                                        <button type="button" class="adm-seg-btn active" data-mode="card">Kartu + Foto</button>
                                    </div>
                                    <input type="hidden" id="edPpFlyerMode" value="card">
                                </div>

                                <div class="adm-dropzone adm-dropzone-compact" id="admLeftMailerDropzone">
                                    <input type="file" id="edLeftMailerFile" accept="image/jpeg,image/png,image/webp,image/gif" hidden>
                                    <div class="adm-dropzone-thumb">
                                        <img id="edLeftMailerPreview" src="" alt="Preview Mailer Kiri">
                                    </div>
                                    <div class="adm-dropzone-content">
                                        <strong>Upload Mailer Kiri atau <button type="button" id="edLeftMailerBrowseBtn" class="adm-inline-link">Pilih File</button></strong>
                                        <span id="edLeftMailerStatus">JPG, PNG, WebP, GIF • Maks. 5MB</span>
                                        <div class="adm-upload-bar" id="edLeftMailerUploadBar" hidden><i></i></div>
                                    </div>
                                </div>

                                <div class="adm-field" style="margin-bottom:0;">
                                    <label for="edPpFlyerImg">URL / Path Gambar Mailer Kiri</label>
                                    <input type="text" id="edPpFlyerImg" placeholder="https://... atau assets/images/uploads/...">
                                </div>
                            </div>

                            <!-- SLOT 2: MAILER PROMO KANAN (KOTAK KECIL) -->
                            <div class="adm-mailer-slot-box">
                                <div class="adm-mailer-slot-head">
                                    <div>
                                        <strong>Slot Kanan — Kotak Kecil Mailer Promo</strong>
                                        <small>Tampil di kotak atas sebelah kanan pada promo-kategori.php</small>
                                    </div>
                                    <div class="adm-seg-switch" id="edRightModeSwitch">
                                        <button type="button" class="adm-seg-btn" data-mode="poster">Gambar Penuh</button>
                                        <button type="button" class="adm-seg-btn active" data-mode="overlay">Banner Teks</button>
                                    </div>
                                    <input type="hidden" id="edPpBannerMode" value="overlay">
                                </div>

                                <div class="adm-dropzone adm-dropzone-compact" id="admRightMailerDropzone">
                                    <input type="file" id="edRightMailerFile" accept="image/jpeg,image/png,image/webp,image/gif" hidden>
                                    <div class="adm-dropzone-thumb">
                                        <img id="edRightMailerPreview" src="" alt="Preview Mailer Kanan">
                                    </div>
                                    <div class="adm-dropzone-content">
                                        <strong>Upload Mailer Kanan atau <button type="button" id="edRightMailerBrowseBtn" class="adm-inline-link">Pilih File</button></strong>
                                        <span id="edRightMailerStatus">JPG, PNG, WebP, GIF • Maks. 5MB</span>
                                        <div class="adm-upload-bar" id="edRightMailerUploadBar" hidden><i></i></div>
                                    </div>
                                </div>

                                <div class="adm-field" style="margin-bottom:0;">
                                    <label for="edPpBannerImg">URL / Path Gambar Mailer Kanan</label>
                                    <input type="text" id="edPpBannerImg" placeholder="https://... atau assets/images/uploads/...">
                                </div>
                            </div>

                            <div class="adm-form-2col">
                                <div class="adm-field">
                                    <label for="edPpBadge">Label Badge Promo *</label>
                                    <input type="text" id="edPpBadge" placeholder="PROMO BULAN BELANJA">
                                </div>
                                <div class="adm-field">
                                    <label for="edPpPeriode">Periode Berlaku *</label>
                                    <input type="text" id="edPpPeriode" placeholder="Berlaku hingga 1-30">
                                </div>
                            </div>

                            <div class="adm-form-2col">
                                <div class="adm-field">
                                    <label for="edPpHeadline">Headline Banner Kanan *</label>
                                    <input type="text" id="edPpHeadline" placeholder="BULAN BELANJA!">
                                </div>
                                <div class="adm-field">
                                    <label for="edPpDiscount">Badge Diskon Kiri</label>
                                    <input type="text" id="edPpDiscount" placeholder="50%">
                                </div>
                            </div>

                            <div class="adm-field">
                                <label for="edPpSubheadline">Subjudul Banner Kanan</label>
                                <input type="text" id="edPpSubheadline" placeholder="Diskon hingga 50% untuk kebutuhan harian keluarga">
                            </div>

                            <div class="adm-form-2col">
                                <div class="adm-field">
                                    <label for="edPpCtaHeading">Judul Ajakan Bawah</label>
                                    <input type="text" id="edPpCtaHeading" placeholder="AMBIL PROMO NYA!!!">
                                </div>
                                <div class="adm-field">
                                    <label for="edPpCtaText">Teks Tombol CTA</label>
                                    <input type="text" id="edPpCtaText" placeholder="DAPATKAN DISKONYA!!">
                                </div>
                            </div>

                            <div class="adm-field">
                                <label for="edPpTargetLink">Link Tujuan Tombol CTA</label>
                                <input type="text" id="edPpTargetLink" placeholder="katalog-promo.php?kategori=semua atau https://wa.me/...">
                            </div>

                            <!-- Daftar Item Promo Mini (untuk Mode Kartu + Foto & Lightbox) -->
                            <div class="adm-field">
                                <div class="adm-items-editor-head">
                                    <label style="margin-bottom:0;">Daftar Produk Promo Mini <small class="adm-label-hint">(opsional untuk mode Kartu)</small></label>
                                    <button type="button" class="adm-btn adm-btn-secondary adm-btn-xs" id="edPpAddItemBtn">+ Tambah Item</button>
                                </div>
                                <div class="adm-pp-items-list" id="edPpItemsList"></div>
                            </div>
                        </div>

                        <!-- Field Khusus News & Artikel -->
                        <div id="edFieldsArticle" hidden>
                            <div class="adm-field">
                                <label for="edArtTitle">Judul Artikel *</label>
                                <input type="text" id="edArtTitle" placeholder="Contoh: 7 Strategi Cerdas Mengatur Belanja Bulanan Keluarga">
                            </div>

                            <div class="adm-switch-card">
                                <div>
                                    <strong>Sorotan Utama (Featured Highlight)</strong>
                                    <small>Ditampilkan di kartu besar utama di bagian atas section News &amp; Artikel.</small>
                                </div>
                                <label class="adm-switch">
                                    <input type="checkbox" id="edArtFeaturedToggle">
                                    <span class="adm-switch-slider"></span>
                                </label>
                                <input type="hidden" id="edArtFeatured" value="false">
                            </div>

                            <div class="adm-form-2col">
                                <div class="adm-field">
                                    <label for="edArtCategory">Kategori Filter *</label>
                                    <input type="text" id="edArtCategory" placeholder="Tips Belanja / Produk Halal / Resep & Nutrisi">
                                </div>
                                <div class="adm-field">
                                    <label for="edArtBadge">Label Badge Kartu</label>
                                    <input type="text" id="edArtBadge" placeholder="TIPS BELANJA HEMAT">
                                </div>
                            </div>

                            <div class="adm-form-2col">
                                <div class="adm-field">
                                    <label for="edArtReadTime">Estimasi Waktu Baca</label>
                                    <input type="text" id="edArtReadTime" placeholder="4 min read">
                                </div>
                                <div class="adm-field">
                                    <label for="edArtDate">Tanggal Terbit</label>
                                    <input type="text" id="edArtDate" placeholder="10 Des 2026">
                                </div>
                            </div>

                            <div class="adm-form-2col">
                                <div class="adm-field">
                                    <label for="edArtAuthor">Nama Penulis</label>
                                    <input type="text" id="edArtAuthor" placeholder="Redaksi Amanmart">
                                </div>
                                <div class="adm-field">
                                    <label for="edArtRole">Peran / Desk Penulis</label>
                                    <input type="text" id="edArtRole" placeholder="Editor Gaya Hidup">
                                </div>
                            </div>

                            <div class="adm-field">
                                <label for="edArtAvatar">URL Avatar Penulis (Opsional)</label>
                                <input type="text" id="edArtAvatar" placeholder="https://... (kosongkan untuk avatar otomatis)">
                            </div>

                            <div class="adm-field">
                                <label for="edArtExcerpt">Ringkasan Singkat (Excerpt) *</label>
                                <textarea id="edArtExcerpt" rows="2" placeholder="Ringkasan yang tampil di kartu artikel..."></textarea>
                            </div>

                            <div class="adm-field">
                                <label for="edArtBody">Isi Artikel Lengkap * <small class="adm-label-hint">(Enter untuk paragraf baru)</small></label>
                                <textarea id="edArtBody" rows="5" placeholder="Tuliskan paragraf lengkap artikel di sini..."></textarea>
                            </div>
                        </div>

                        <!-- Field Khusus Instagram Reels (URL-First) -->
                        <div id="edFieldsReel" hidden>
                            <div class="adm-field">
                                <label for="edReelUrl">URL Instagram (Reel / Post) atau Video / Foto *</label>
                                <input type="url" id="edReelUrl" placeholder="https://www.instagram.com/reel/... atau https://www.instagram.com/p/...">
                                <small class="adm-label-hint" id="edReelDetectHint">Otomatis mendeteksi Embed Reel/Post Instagram, Video MP4, atau Foto.</small>
                            </div>

                            <div class="adm-form-2col">
                                <div class="adm-field">
                                    <label for="edReelTag">Label Tag <small class="adm-label-hint">(opsional)</small></label>
                                    <input type="text" id="edReelTag" placeholder="Contoh: Promo Segar / Instagram Reel">
                                </div>
                                <div class="adm-field">
                                    <label for="edReelLikes">Jumlah Like Awal <small class="adm-label-hint">(opsional)</small></label>
                                    <input type="number" id="edReelLikes" min="0" max="999999" placeholder="128">
                                </div>
                            </div>

                            <div class="adm-field">
                                <label for="edReelCaption">Caption Singkat <small class="adm-label-hint">(opsional)</small></label>
                                <textarea id="edReelCaption" rows="2" placeholder="Kosongkan untuk caption otomatis Amanmart..."></textarea>
                            </div>
                        </div>

                        <div class="adm-modal-actions">
                            <button type="button" id="admEditorCancel" class="adm-btn adm-btn-secondary">Batal</button>
                            <button type="submit" id="admEditorSave" class="adm-btn adm-btn-primary">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                Simpan Perubahan
                            </button>
                        </div>
                    </form>
                </div>

                <!-- Right Real-Time WYSIWYG Preview Stage -->
                <aside class="adm-editor-preview-pane" aria-label="Pratinjau Kartu Live">
                    <div class="adm-preview-stage-head">
                        <span class="adm-pulse-dot sm"></span>
                        <span>PRATINJAU LANGSUNG WEBSITE</span>
                    </div>
                    <div class="adm-preview-canvas" id="edLivePreviewStage"></div>
                    <p class="adm-preview-note">
                        Tampilan ini menyerupai komponen asli pada halaman publik Amanmart dan diperbarui otomatis saat Anda mengetik.
                    </p>
                </aside>
            </div>
        </div>
    </div>

    <!-- ==================== COMMAND PALETTE (CTRL+K) ==================== -->
    <div id="admCmdModal" class="adm-modal-backdrop adm-cmd-backdrop" role="dialog" aria-modal="true" aria-label="Command Palette" hidden>
        <div class="adm-cmd-card">
            <div class="adm-cmd-input-row">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <input type="text" id="admCmdInput" placeholder="Cari kartu, navigasi tab, atau jalankan perintah..." autocomplete="off">
                <kbd>ESC</kbd>
            </div>
            <div class="adm-cmd-results" id="admCmdResults"></div>
            <div class="adm-cmd-footer">
                <span><kbd>&uarr;</kbd><kbd>&darr;</kbd> Navigasi</span>
                <span><kbd>Enter</kbd> Jalankan</span>
                <span><kbd>Esc</kbd> Tutup</span>
            </div>
        </div>
    </div>

    <!-- ==================== LIVE STOREFRONT PREVIEW DRAWER ==================== -->
    <div id="admPreviewDrawer" class="adm-preview-overlay" role="dialog" aria-modal="true" aria-label="Live Storefront Preview" hidden>
        <div class="adm-preview-shell">
            <div class="adm-preview-toolbar">
                <div class="adm-preview-title">
                    <span class="adm-pulse-dot sm"></span>
                    <strong>Live Storefront Preview</strong>
                    <div class="adm-preview-page-tabs" role="group" aria-label="Pilih Halaman Preview">
                        <button type="button" class="adm-preview-page-btn active" data-preview-page="index.php">Beranda</button>
                        <button type="button" class="adm-preview-page-btn" data-preview-page="promo-kategori.php">Promo Kategori</button>
                    </div>
                </div>
                <div class="adm-device-switcher" role="group" aria-label="Ukuran Layar">
                    <button type="button" class="adm-device-btn active" data-device="desktop" title="Desktop (100%)">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                        <span>Desktop</span>
                    </button>
                    <button type="button" class="adm-device-btn" data-device="tablet" title="Tablet (768px)">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>
                        <span>Tablet</span>
                    </button>
                    <button type="button" class="adm-device-btn" data-device="mobile" title="Mobile (390px)">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>
                        <span>Mobile</span>
                    </button>
                </div>
                <div class="adm-preview-controls">
                    <button type="button" class="adm-btn adm-btn-secondary adm-btn-xs" id="admRefreshPreviewBtn">Muat Ulang</button>
                    <a href="index.php" target="_blank" rel="noopener noreferrer" class="adm-btn adm-btn-primary adm-btn-xs">Buka Tab Baru</a>
                    <button type="button" class="adm-modal-close" id="admClosePreviewBtn" aria-label="Tutup Preview">&times;</button>
                </div>
            </div>
            <div class="adm-preview-frame-wrap">
                <iframe id="admPreviewIframe" class="adm-preview-iframe desktop" title="Preview Website Amanmart"></iframe>
            </div>
        </div>
    </div>

    <!-- ==================== CUSTOM CONFIRMATION DIALOG ==================== -->
    <div id="admConfirmModal" class="adm-modal-backdrop adm-confirm-backdrop" role="alertdialog" aria-modal="true" hidden>
        <div class="adm-confirm-card">
            <div class="adm-confirm-icon" id="admConfirmIcon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            </div>
            <h3 id="admConfirmTitle">Konfirmasi Aksi</h3>
            <p id="admConfirmMessage">Apakah Anda yakin ingin melanjutkan tindakan ini?</p>
            <div class="adm-confirm-actions">
                <button type="button" id="admConfirmCancel" class="adm-btn adm-btn-secondary">Batal</button>
                <button type="button" id="admConfirmOk" class="adm-btn adm-btn-danger">Ya, Lanjutkan</button>
            </div>
        </div>
    </div>

    <script>
        window.__AMANMART_ADMIN_DATA__ = <?= json_encode($initialContent, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE); ?>;
    </script>
<?php endif; ?>

    <div id="admToastContainer" class="adm-toast-container" aria-live="polite"></div>
    <script src="assets/js/admin.js?v=<?= (int)$jsVer; ?>"></script>
</body>
</html>
