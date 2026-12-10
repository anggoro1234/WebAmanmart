<?php
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/config/content-store.php';

// Tangani AJAX login / logout jika dipanggil langsung
amanmart_handle_auth_request();

$isSuperUser = amanmart_is_superuser();

// Hitung base href secara dinamis agar /admin, /admin/, dan /admin.php selalu akurat
$scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/index.php'));
if (basename($scriptDir) === 'admin') {
    $scriptDir = dirname($scriptDir);
}
$baseHref = rtrim($scriptDir, '/') . '/';

$initialContent = $isSuperUser ? amanmart_load_content() : null;
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <base href="<?= htmlspecialchars($baseHref, ENT_QUOTES, 'UTF-8'); ?>">
    <title>Admin Dashboard — Amanmart</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="assets/css/admin.css">
</head>
<body class="adm-body">

<?php if (!$isSuperUser): ?>
    <!-- ==================== SUPER USER LOGIN SCREEN ==================== -->
    <main class="adm-login-screen">
        <div class="adm-login-card">
            <div class="adm-login-brand">
                <img src="assets/images/logo1.png" alt="Amanmart">
                <span class="adm-login-badge">Super User</span>
            </div>
            <h1>Dashboard Admin Amanmart</h1>
            <p class="adm-login-sub">
                Masuk sebagai Super User untuk mengelola kartu <strong>Explore Katalog Kami</strong>, <strong>Promo &amp; Countdown</strong>, dan <strong>Kategori Unggulan</strong>.
            </p>

            <div id="admLoginError" class="adm-login-error" hidden></div>

            <form id="admLoginForm" novalidate>
                <div class="adm-field">
                    <label for="admUsername">Username</label>
                    <input type="text" id="admUsername" placeholder="Masukkan username" autocomplete="username" required>
                </div>

                <div class="adm-field">
                    <label for="admPassword">Password</label>
                    <div class="adm-password-wrap">
                        <input type="password" id="admPassword" placeholder="Masukkan password" autocomplete="current-password" required>
                        <button type="button" id="admTogglePass" class="adm-toggle-pass">Lihat</button>
                    </div>
                </div>

                <button type="submit" id="admLoginBtn" class="adm-btn adm-btn-primary" style="width:100%; padding:12px;">
                    Masuk ke Dashboard
                </button>
            </form>

            <div class="adm-login-footer">
                <span>Khusus pengelola toko</span>
                <a href="index.php">&larr; Kembali ke Website</a>
            </div>
        </div>
    </main>
<?php else: ?>
    <!-- ==================== ADMIN DASHBOARD SHELL ==================== -->
    <div class="adm-shell">
        <aside class="adm-sidebar">
            <a href="index.php" class="adm-brand-box" title="Lihat Website Amanmart">
                <span class="adm-brand-logo">
                    <img src="assets/images/logo1.png" alt="Amanmart">
                </span>
                <span class="adm-brand-label">ADMIN</span>
            </a>

            <div>
                <div class="adm-nav-group-title">Kelola Section</div>
                <nav class="adm-nav" aria-label="Navigasi Dashboard">
                    <button type="button" class="adm-nav-btn active" data-tab="catalog">
                        <span>Explore Katalog Kami</span>
                        <span class="adm-nav-count" id="navCountCatalog">0</span>
                    </button>
                    <button type="button" class="adm-nav-btn" data-tab="promo">
                        <span>Promo &amp; Countdown</span>
                        <span class="adm-nav-count" id="navCountPromo">0</span>
                    </button>
                    <button type="button" class="adm-nav-btn" data-tab="categories">
                        <span>Kategori Unggulan</span>
                        <span class="adm-nav-count" id="navCountCategories">0</span>
                    </button>
                </nav>
            </div>

            <div class="adm-sidebar-footer">
                <a href="index.php" target="_blank" rel="noopener noreferrer" class="adm-side-link site">
                    Lihat Website Publik &rarr;
                </a>
                <button type="button" id="admLogoutBtn" class="adm-side-link logout">
                    Keluar (Logout)
                </button>
            </div>
        </aside>

        <main class="adm-main">
            <header class="adm-topbar">
                <div>
                    <h1>Dashboard Konten Amanmart</h1>
                    <p>Semua perubahan langsung tersimpan ke server dan tampil di halaman utama.</p>
                </div>
                <div class="adm-topbar-actions">
                    <button type="button" id="admResetAllBtn" class="adm-btn adm-btn-warn">
                        Reset Semua Default
                    </button>
                    <a href="index.php" target="_blank" rel="noopener noreferrer" class="adm-btn adm-btn-secondary">
                        Buka Halaman Utama
                    </a>
                </div>
            </header>

            <!-- Ringkasan Statistik -->
            <section class="adm-stats-grid" aria-label="Ringkasan Data">
                <div class="adm-stat-card" data-jump-tab="catalog">
                    <div>
                        <div class="adm-stat-label">Explore Katalog Kami</div>
                        <div class="adm-stat-value" id="statCatalog">0</div>
                    </div>
                    <span class="adm-stat-pill">Kartu Katalog</span>
                </div>
                <div class="adm-stat-card" data-jump-tab="promo">
                    <div>
                        <div class="adm-stat-label">Banner Slide Promo</div>
                        <div class="adm-stat-value" id="statPromo">0</div>
                    </div>
                    <span class="adm-stat-pill orange">Promo &amp; Timer</span>
                </div>
                <div class="adm-stat-card" data-jump-tab="categories">
                    <div>
                        <div class="adm-stat-label">Kategori Unggulan</div>
                        <div class="adm-stat-value" id="statCategories">0</div>
                    </div>
                    <span class="adm-stat-pill">Kartu Kategori</span>
                </div>
            </section>

            <!-- PANEL 1: EXPLORE KATALOG KAMI -->
            <section id="tab-catalog" class="adm-tab-panel">
                <div class="adm-panel-head">
                    <div class="adm-panel-title">
                        <h2>Explore Katalog Kami</h2>
                        <p>Kelola kartu carousel pada section Katalog Kami (gambar, judul, deskripsi, produk, &amp; kartu utama).</p>
                    </div>
                    <div class="adm-panel-tools">
                        <input type="search" id="searchCatalog" class="adm-search-input" placeholder="Cari kartu katalog...">
                        <button type="button" class="adm-btn adm-btn-warn" data-reset-section="catalog">Reset Section</button>
                        <button type="button" class="adm-btn adm-btn-primary" id="addCatalogBtn">+ Tambah Kartu</button>
                    </div>
                </div>
                <div id="gridCatalog" class="adm-cards-grid"></div>
            </section>

            <!-- PANEL 2: PROMO UTAMA & COUNTDOWN -->
            <section id="tab-promo" class="adm-tab-panel" hidden>
                <div class="adm-panel-head">
                    <div class="adm-panel-title">
                        <h2>Pengaturan Countdown Promo</h2>
                        <p>Atur judul, tombol ajakan, dan durasi hitung mundur pada kartu gelap sebelah kanan.</p>
                    </div>
                </div>

                <form id="countdownForm" class="adm-countdown-box" novalidate>
                    <div class="adm-countdown-grid">
                        <div class="adm-field span-2">
                            <label for="cdTitleInput">Judul Countdown *</label>
                            <input type="text" id="cdTitleInput" required>
                        </div>
                        <div class="adm-field span-2">
                            <label for="cdSubtitleInput">Subjudul Countdown *</label>
                            <input type="text" id="cdSubtitleInput" required>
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
                            <label for="cdEndDatetimeInput">Atau Tanggal Berakhir (Opsional)</label>
                            <input type="datetime-local" id="cdEndDatetimeInput">
                        </div>
                        <div class="adm-field span-2">
                            <label for="cdCtaTextInput">Teks Tombol CTA *</label>
                            <input type="text" id="cdCtaTextInput" required>
                        </div>
                        <div class="adm-field span-2">
                            <label for="cdCtaLinkInput">Link Tombol CTA *</label>
                            <input type="text" id="cdCtaLinkInput" placeholder="promo-kategori.php" required>
                        </div>
                    </div>
                    <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:8px;">
                        <button type="submit" id="saveCountdownBtn" class="adm-btn adm-btn-primary">Simpan Countdown</button>
                    </div>
                </form>

                <div class="adm-panel-head">
                    <div class="adm-panel-title">
                        <h2>Kartu Slide Banner Promo</h2>
                        <p>Kelola slide banner promo utama (teks headline, gambar, link, dan badge).</p>
                    </div>
                    <div class="adm-panel-tools">
                        <input type="search" id="searchPromo" class="adm-search-input" placeholder="Cari slide promo...">
                        <button type="button" class="adm-btn adm-btn-warn" data-reset-section="promo">Reset Section</button>
                        <button type="button" class="adm-btn adm-btn-primary" id="addPromoBtn">+ Tambah Slide Promo</button>
                    </div>
                </div>
                <div id="gridPromo" class="adm-cards-grid"></div>
            </section>

            <!-- PANEL 3: KATEGORI UNGGULAN -->
            <section id="tab-categories" class="adm-tab-panel" hidden>
                <div class="adm-panel-head">
                    <div class="adm-panel-title">
                        <h2>Kategori Unggulan</h2>
                        <p>Kelola setiap kartu kategori unggulan (Food, Fresh, Snack, Household, atau tambah kategori baru).</p>
                    </div>
                    <div class="adm-panel-tools">
                        <input type="search" id="searchCategories" class="adm-search-input" placeholder="Cari kategori...">
                        <button type="button" class="adm-btn adm-btn-warn" data-reset-section="categories">Reset Section</button>
                        <button type="button" class="adm-btn adm-btn-primary" id="addCategoryBtn">+ Tambah Kategori</button>
                    </div>
                </div>
                <div id="gridCategories" class="adm-cards-grid"></div>
            </section>
        </main>
    </div>

    <!-- ==================== UNIVERSAL CARD EDITOR MODAL ==================== -->
    <div id="admEditorModal" class="adm-modal-backdrop" hidden>
        <div class="adm-modal-card">
            <div class="adm-modal-head">
                <h3 id="admEditorTitle">Edit Kartu</h3>
                <button type="button" id="admEditorClose" class="adm-modal-close" aria-label="Tutup">&times;</button>
            </div>
            <div class="adm-modal-body">
                <form id="admEditorForm" novalidate>
                    <input type="hidden" id="edSection">
                    <input type="hidden" id="edIndex">

                    <!-- Pratinjau & Upload Gambar (Untuk Semua Jenis Kartu) -->
                    <div class="adm-editor-img-preview">
                        <img id="edPreviewImg" src="" alt="Preview">
                        <div>
                            <strong>Gambar Kartu</strong>
                            <span id="edImgStatus">Masukkan URL/path lokal atau unggah gambar langsung dari perangkat.</span>
                        </div>
                    </div>

                    <div class="adm-form-2col">
                        <div class="adm-field">
                            <label for="edImageUrl">URL / Path Gambar</label>
                            <input type="text" id="edImageUrl" placeholder="https://... atau assets/images/...">
                        </div>
                        <div class="adm-field">
                            <label for="edImageFile">Upload Foto dari Perangkat</label>
                            <input type="file" id="edImageFile" accept="image/jpeg,image/png,image/webp,image/gif">
                            <small>Maks. 5MB (JPG, PNG, WebP, GIF)</small>
                        </div>
                    </div>

                    <!-- Field Khusus Catalog -->
                    <div id="edFieldsCatalog" hidden>
                        <div class="adm-form-2col">
                            <div class="adm-field">
                                <label for="edCatTitle">Judul Kartu *</label>
                                <input type="text" id="edCatTitle" placeholder="Contoh: Bahan Makanan & Produk Segar">
                            </div>
                            <div class="adm-field">
                                <label for="edCatFeatured">Status Kartu Tengah Awal</label>
                                <select id="edCatFeatured">
                                    <option value="false">Normal</option>
                                    <option value="true">Kartu Utama (Center)</option>
                                </select>
                            </div>
                        </div>
                        <div class="adm-field">
                            <label for="edCatDesc">Deskripsi Lengkap *</label>
                            <textarea id="edCatDesc" rows="3" placeholder="Deskripsi yang tampil saat kartu diklik..."></textarea>
                        </div>
                        <div class="adm-field">
                            <label for="edCatTags">Daftar Produk / Tag (Pisahkan dengan koma)</label>
                            <input type="text" id="edCatTags" placeholder="Sayur Segar, Buah Pilihan, Beras Premium">
                        </div>
                    </div>

                    <!-- Field Khusus Promo Slide -->
                    <div id="edFieldsPromo" hidden>
                        <div class="adm-form-2col">
                            <div class="adm-field">
                                <label for="edPromoTitle">Headline Promo * (Enter untuk baris baru)</label>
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
                                <label for="edCatgTheme">Tema Warna Kartu</label>
                                <select id="edCatgTheme">
                                    <option value="theme-green">Hijau Segar (Green)</option>
                                    <option value="theme-emerald">Hijau Zamrud (Emerald)</option>
                                    <option value="theme-orange">Oranye Cerah (Orange)</option>
                                    <option value="theme-teal">Hijau Tua (Teal)</option>
                                </select>
                            </div>
                        </div>
                        <div class="adm-form-2col">
                            <div class="adm-field">
                                <label for="edCatgSubtitle">Subjudul Singkat di Kartu *</label>
                                <input type="text" id="edCatgSubtitle" placeholder="Contoh: Makanan & Bahan Pokok">
                            </div>
                            <div class="adm-field">
                                <label for="edCatgBadge">Badge Modal Detail</label>
                                <input type="text" id="edCatgBadge" placeholder="Kategori Food">
                            </div>
                        </div>
                        <div class="adm-field">
                            <label for="edCatgModalTitle">Judul Lengkap di Modal Detail</label>
                            <input type="text" id="edCatgModalTitle" placeholder="Food — Makanan & Bahan Pokok">
                        </div>
                        <div class="adm-field">
                            <label for="edCatgDesc">Deskripsi Kategori *</label>
                            <textarea id="edCatgDesc" rows="3" placeholder="Jelaskan daftar produk unggulan kategori ini..."></textarea>
                        </div>
                        <div class="adm-field">
                            <label for="edCatgProducts">Daftar Produk Unggulan (Pisahkan dengan koma)</label>
                            <input type="text" id="edCatgProducts" placeholder="Beras Pulen 5kg, Minyak Goreng, Mie Instan">
                        </div>
                    </div>

                    <div class="adm-modal-actions">
                        <button type="button" id="admEditorCancel" class="adm-btn adm-btn-secondary">Batal</button>
                        <button type="submit" id="admEditorSave" class="adm-btn adm-btn-primary">Simpan Perubahan</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <script>
        window.__AMANMART_ADMIN_DATA__ = <?= json_encode($initialContent, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE); ?>;
    </script>
<?php endif; ?>

    <div id="admToastContainer" class="adm-toast-container" aria-live="polite"></div>
    <script src="assets/js/admin.js"></script>
</body>
</html>
