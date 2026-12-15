<?php
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/config/content-store.php';

// Endpoint AJAX untuk Login & Logout Super User
amanmart_handle_auth_request();

$siteContent = amanmart_load_content();
$promoSlides = $siteContent['promo_slides'] ?? [];
$firstSlide  = $promoSlides[0] ?? [
    'title'    => 'BELANJA HEMAT<br>DI AMANMART!',
    'subtitle' => 'Diskon harian untuk kebutuhan pokok & produk segar pilihan.',
    'image'    => 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=750&q=80',
    'cta_text' => 'Lihat Promo!',
    'cta_link' => 'promo-kategori.php'
];
$countdownData = $siteContent['countdown'] ?? [];
$categoryCards = $siteContent['categories'] ?? [];
$articleItems  = $siteContent['articles'] ?? [];
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Amanmart - Halal Terjangkau</title>

    <!-- Import Font Nunito Sans -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800;6..12,900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">

    <!-- Import CSS -->
    <link rel="stylesheet" href="assets/css/style.css?v=<?= (int)@filemtime(__DIR__ . '/assets/css/style.css'); ?>">

    <!-- Import Map tunggal untuk Three.js 3D Product Showcase (Kategori Unggulan Fresh) -->
    <script type="importmap">
        {
            "imports": {
                "three": "https://unpkg.com/three@0.169.0/build/three.module.js",
                "three/addons/": "https://unpkg.com/three@0.169.0/examples/jsm/"
            }
        }
    </script>
</head>
<body>

    <!-- Sticky/Fixed Navbar (Mengikuti Saat Scroll) -->
    <nav class="navbar" id="mainNavbar">
        <a href="#" class="logo">
            <img src="assets/images/logo1.png" alt="Amanmart Logo">
        </a>

        <!-- Tombol Hamburger untuk versi HP -->
        <div class="hamburger" id="hamburger">
            <span></span>
            <span></span>
            <span></span>
        </div>

        <!-- Link Menu -->
        <ul class="nav-links" id="nav-links">
            <li><a href="#">Home</a></li>
            <li><a href="#katalog">Katalog</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#article">Article</a></li>
            <li><a href="https://wa.me/628122535888" target="_blank" rel="noopener noreferrer" class="btn-contact">Contact Us!</a></li>
        </ul>
    </nav>

    <!-- =====================================================================
         MULAI SECTION 1: AMANMART HERO (REVISI INTERAKTIF)
         Background: foto toko asli (bg-toko.png)
         ===================================================================== -->
    <section id="amanmart-hero" class="am-hero" aria-label="Amanmart Hero Banner">
        <!-- Atmospheric Color Overlay, Cursor Spotlight & Ambient Canvas -->
        <div class="am-overlay"></div>
        <div class="am-spotlight"></div>
        <canvas id="am-particles" aria-hidden="true"></canvas>

        <!-- Floating Produce Assets (4 Sayuran Kiri & 4 Buah Kanan) -->
        <div class="am-produce-layer" aria-hidden="true">
            <!-- 4 Sayuran di Sisi Kiri -->
            <div class="am-produce-item am-left-1">
                <img src="assets/images/aset1.png" alt="" decoding="async" draggable="false" onerror="this.style.display='none'">
            </div>
            <div class="am-produce-item am-left-2">
                <img src="assets/images/aset2.png" alt="" decoding="async" draggable="false" onerror="this.style.display='none'">
            </div>
            <div class="am-produce-item am-left-3">
                <img src="assets/images/aset3.png" alt="" decoding="async" draggable="false" onerror="this.style.display='none'">
            </div>
            <div class="am-produce-item am-left-4">
                <img src="assets/images/aset4.png" alt="" decoding="async" draggable="false" onerror="this.style.display='none'">
            </div>

            <!-- 4 Buah di Sisi Kanan -->
            <div class="am-produce-item am-right-1">
                <img src="assets/images/aset5.png" alt="" decoding="async" draggable="false" onerror="this.style.display='none'">
            </div>
            <div class="am-produce-item am-right-2">
                <img src="assets/images/aset6.png" alt="" decoding="async" draggable="false" onerror="this.style.display='none'">
            </div>
            <div class="am-produce-item am-right-3">
                <img src="assets/images/aset7.png" alt="" decoding="async" draggable="false" onerror="this.style.display='none'">
            </div>
            <div class="am-produce-item am-right-4">
                <img src="assets/images/aset8.png" alt="" decoding="async" draggable="false" onerror="this.style.display='none'">
            </div>
        </div>

        <!-- Main Centered Focal Area -->
        <div class="am-center">
            <div class="am-status-pill">
                <span class="am-status-dot"></span>
                <span>Assalamu'alaikum • Buka Hari Ini 07.00 – 22.00 WIB</span>
            </div>

            <div class="am-title-wrap">
                <h1 class="am-title" id="am-title">AMANMART</h1>
            </div>

            <p class="am-subtitle">
                Belanja Kebutuhan Harian Keluarga — <strong>Segar, Lengkap &amp; Terjamin Halal</strong> dengan Harga Bersahabat.
            </p>

            <div class="am-cta-group">
                <button type="button" class="am-btn-next" data-am-modal="explore">
                    <span>SELANJUTNYA</span>
                    <span class="am-arrow">→</span>
                </button>
            </div>
        </div>

        <!-- Bottom Controls -->
        <div class="am-bottom-bar">
            <div class="am-theme-switcher" role="group" aria-label="Mode Pencahayaan Gerai">
                <button type="button" class="am-theme-btn active" data-am-theme="gerai">Gerai Asli</button>
                <button type="button" class="am-theme-btn" data-am-theme="pagi">Segar Pagi</button>
                <button type="button" class="am-theme-btn" data-am-theme="malam">Belanja Malam</button>
            </div>

            <button type="button" class="am-scroll-cue" data-am-modal="explore" aria-label="Scroll ke bawah">
                <span>SCROLL KE BAWAH</span>
                <svg class="am-scroll-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
            </button>
        </div>

        <!-- In-Section Modal Dialog -->
        <div class="am-modal-backdrop" id="am-modal" role="dialog" aria-modal="true">
            <div class="am-modal-card">
                <button type="button" class="am-modal-close" id="am-modal-close" aria-label="Tutup">✕</button>
                <div id="am-modal-content"></div>
            </div>
        </div>
    </section>
    <!-- =====================================================================
         AKHIR SECTION 1: AMANMART HERO
         ===================================================================== -->

    <!-- =====================================================================
         SECTION BARU: ABOUT US AMANMART (Setelah Beranda Awal Amanmart)
         Gambar kanan: assets/images/Banner_Amanmart.png
         ===================================================================== -->
    <section id="about" class="am-about-section" aria-labelledby="amAboutTitle">
        <canvas id="amAboutParticles" class="am-about-particles" aria-hidden="true"></canvas>

        <div class="am-about-top-header">
            <div class="am-about-badge">
                <i class="am-about-badge-dot" aria-hidden="true"></i>
                <span>Tentang Kami &bull; Ritel Modern Halal</span>
            </div>
        </div>

        <div class="am-about-container">
            <!-- Kolom Kiri: Narasi Perusahaan & Tab Interaktif -->
            <article class="am-about-content">
                <h2 id="amAboutTitle" class="am-about-title">
                    Pilihan Aman Belanja Halal, <span>Pilihan Tepat Belanja Murah</span>
                </h2>

                <!-- Navigasi Tab Interaktif -->
                <div class="am-about-tabs" role="tablist" aria-label="Informasi Perusahaan Amanmart">
                    <button type="button" class="am-about-tab active" data-am-about-tab="profil" role="tab" aria-selected="true">Profil Kami</button>
                    <button type="button" class="am-about-tab" data-am-about-tab="visimisi" role="tab" aria-selected="false">Visi &amp; Misi</button>
                    <button type="button" class="am-about-tab" data-am-about-tab="keunggulan" role="tab" aria-selected="false">Jaminan Halal</button>
                </div>

                <!-- Panel Konten Dinamis Tab -->
                <div class="am-about-panel" id="amAboutTabContent" role="tabpanel" aria-live="polite">
                    <p>
                        PT AMANAH MULIA NIAGA berdiri pada Desember 2023, berkantor di Plaza HNI, Jalan Raya Kalimalang – Billymoon, Pondok Kelapa, Duren Sawit, Jaktim.
                    </p>
                    <p>
                        PT AMANAH MULIA NIAGA menyediakan kebutuhan sehari-hari untuk perseorangan, rumah tangga, katering, rumah makan dan institusi lainnya dengan jaminan barang pilihan, terjangkau, lengkap dan tentunya halal yang telah terlisensi oleh BPPOM MUI dan lembaga resmi pemerintah lainnya. Kami menamai gerai kami dengan Amanstore.
                    </p>
                </div>

                <!-- Statistik Perusahaan dengan Counter Otomatis -->
                <ul class="am-about-stats">
                    <li class="am-about-stat">
                        <span class="am-about-stat-num" data-target="100" data-suffix="%">0%</span>
                        <span class="am-about-stat-label">Produk Terkurasi Halal</span>
                    </li>
                    <li class="am-about-stat">
                        <span class="am-about-stat-num" data-target="5000" data-suffix="+">0+</span>
                        <span class="am-about-stat-label">Varian Kebutuhan Harian</span>
                    </li>
                    <li class="am-about-stat">
                        <span class="am-about-stat-num" data-target="98" data-suffix="%">0%</span>
                        <span class="am-about-stat-label">Kepuasan Pelanggan</span>
                    </li>
                </ul>
            </article>

            <!-- Kolom Kanan: Kartu 3D Tilt Parallax Banner_Amanmart.png -->
            <figure class="am-about-visual" id="amAboutTiltContainer">
                <div class="am-about-frame" id="amAboutTiltCard">
                    <img
                        src="assets/images/Banner_Amanmart.png"
                        alt="Banner Resmi Amanmart — Halal Terjangkau, Pilihan Aman Belanja Halal"
                        class="am-about-banner-img"
                        loading="lazy"
                        draggable="false"
                    >
                    <span class="am-about-glare" id="amAboutGlare" aria-hidden="true"></span>
                </div>

                <figcaption class="am-about-caption">
                    <div class="am-about-caption-text">
                        <strong>Belanja Nyaman &amp; Penuh Berkah</strong>
                        <span>Arahkan kursor pada banner untuk melihat efek 3D</span>
                    </div>
                    <a href="#katalog" class="am-about-cta" id="amAboutExploreBtn">Jelajahi Gerai &rarr;</a>
                </figcaption>
            </figure>
        </div>
    </section>
    <!-- =====================================================================
         AKHIR SECTION ABOUT US AMANMART
         ===================================================================== -->

    <!-- ==================================================== -->
    <!-- SECTION 2: EXPLORE KATALOG KAMI (Reference Design)   -->
    <!-- ==================================================== -->
    <section id="katalog" class="catalog-section" aria-label="Explore Katalog Kami">
        <div class="catalog-container">
            <!-- Section Header -->
            <div class="catalog-header">
                <span class="catalog-kicker" id="catalogSecretTrigger">Katalog kami</span>
                <h2 class="catalog-title">EXPLORE KATALOG KAMI</h2>
                <p class="catalog-subtitle">
                    Temukan produk-produk segar berkualitas, kebutuhan harian terlengkap, dan penawaran spesial langsung dari toko kami.
                </p>
            </div>

            <!-- Carousel Area (Infinite Loop & Dead-Centered) -->
            <div class="catalog-carousel-wrapper">
                <!-- Tombol Panah Kiri -->
                <button type="button" class="catalog-nav-arrow prev" id="catalogPrevBtn" aria-label="Geser ke kiri">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                </button>

                <!-- Viewport untuk kliping horizontal simetris -->
                <div class="catalog-viewport" id="catalogViewport">
                    <!-- Cards Track (Transform-based Infinite Carousel) -->
                    <div class="catalog-track" id="catalogTrack" role="region" aria-label="Daftar Kartu Produk">
                        <!-- Kartu produk di-generate dinamis dari localStorage -->
                    </div>
                </div>

                <!-- Tombol Panah Kanan -->
                <button type="button" class="catalog-nav-arrow next" id="catalogNextBtn" aria-label="Geser ke kanan">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                </button>
            </div>

            <!-- Pagination Dots Indicator -->
            <div class="catalog-dots" id="catalogDots" aria-label="Indikator slide katalog"></div>

            <!-- Bottom Main CTA Button -->
            <div class="catalog-cta-wrap">
                <button type="button" class="catalog-btn-cta" id="catalogMainCtaBtn">
                    Selengkapnya!
                </button>
            </div>
        </div>
    </section>

    <!-- Detail Modal (Interactive Card Viewer - Untuk Publik) -->
    <div id="catalogDetailModal" class="catalog-modal-backdrop" hidden>
        <div class="catalog-modal-card">
            <button type="button" class="catalog-modal-close" id="closeDetailModalBtn" aria-label="Tutup Detail">&times;</button>
            <div class="modal-card-media">
                <img id="detailModalImage" src="" alt="Detail Produk">
                <span class="modal-badge-avail">Tersedia di Toko</span>
            </div>
            <div class="modal-card-content">
                <span class="modal-category-label">KATALOG AMANMART</span>
                <h3 class="modal-product-title" id="detailModalTitle">Judul Produk</h3>
                <p class="modal-product-desc" id="detailModalDesc">Deskripsi detail produk...</p>
                <div class="modal-chips-container" id="detailModalChips"></div>
                <div class="modal-actions-row">
                    <a id="detailModalWaLink" href="https://wa.me/628122535888" target="_blank" rel="noopener noreferrer" class="btn-modal-wa">
                        Pesan / Tanya Stok via WhatsApp
                    </a>
                </div>
            </div>
        </div>
    </div>

    <!-- Toast Notification Container -->
    <div id="catalogToastContainer" class="catalog-toast-container" aria-live="polite"></div>

    <main class="main-wrapper">
        <div class="container">

            <!-- Section 1: Asymmetric Hero Banner + Flash Promo Countdown -->
            <section class="hero-promo-grid" aria-label="Promo Utama">
                <!-- Left Banner Slider -->
                <div class="promo-banner-card" id="promoBanner">
                    <div class="promo-slide-content">
                        <?php
                        $slideTitleLines = array_map(
                            static fn(string $line): string => htmlspecialchars($line, ENT_QUOTES, 'UTF-8'),
                            explode('<br>', (string)($firstSlide['title'] ?? 'BELANJA HEMAT<br>DI AMANMART!'))
                        );
                        ?>
                        <h1 class="promo-headline" id="promoTitle"><?= implode('<br>', $slideTitleLines); ?></h1>
                        <p class="promo-subtext" id="promoSubtitle"><?= htmlspecialchars((string)($firstSlide['subtitle'] ?? ''), ENT_QUOTES, 'UTF-8'); ?></p>
                        <a href="<?= htmlspecialchars((string)($firstSlide['cta_link'] ?? 'promo-kategori.php'), ENT_QUOTES, 'UTF-8'); ?>" class="btn-white-pill" id="heroPromoBtn">
                            <?= htmlspecialchars((string)($firstSlide['cta_text'] ?? 'Lihat Promo!'), ENT_QUOTES, 'UTF-8'); ?>
                        </a>
                    </div>

                    <div class="promo-visual">
                        <img id="promoImg" src="<?= htmlspecialchars((string)($firstSlide['image'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" alt="Belanja Hemat Amanmart">
                    </div>

                    <!-- Slider Dots -->
                    <div class="banner-dots" id="bannerDots" role="tablist" aria-label="Slide Promo">
                        <?php foreach ($promoSlides as $sIdx => $slideItem): ?>
                        <button type="button" class="b-dot<?= $sIdx === 0 ? ' active' : ''; ?>" data-slide="<?= (int)$sIdx; ?>" aria-label="Slide <?= (int)($sIdx + 1); ?>"></button>
                        <?php endforeach; ?>
                    </div>
                </div>

                <!-- Right Dark Countdown Card -->
                <aside class="countdown-card" aria-label="Hitung Mundur Promo">
                    <h2 class="cd-title"><?= htmlspecialchars((string)($countdownData['title'] ?? 'AMBIL PROMO NYA!!!'), ENT_QUOTES, 'UTF-8'); ?></h2>

                    <div class="cd-timer-row" id="countdownTimer">
                        <div class="cd-unit">
                            <div class="cd-box" id="cdDays"><?= (int)($countdownData['days'] ?? 1); ?></div>
                            <span class="cd-label">Hari</span>
                        </div>
                        <span class="cd-colon">:</span>
                        <div class="cd-unit">
                            <div class="cd-box" id="cdHours"><?= str_pad((string)(int)($countdownData['hours'] ?? 15), 2, '0', STR_PAD_LEFT); ?></div>
                            <span class="cd-label">Jam</span>
                        </div>
                        <span class="cd-colon">:</span>
                        <div class="cd-unit">
                            <div class="cd-box" id="cdMinutes"><?= str_pad((string)(int)($countdownData['minutes'] ?? 30), 2, '0', STR_PAD_LEFT); ?></div>
                            <span class="cd-label">Menit</span>
                        </div>
                    </div>

                    <p class="cd-subtitle"><?= htmlspecialchars((string)($countdownData['subtitle'] ?? 'DAPATKAN DISKONYA!!'), ENT_QUOTES, 'UTF-8'); ?></p>

                    <a href="<?= htmlspecialchars((string)($countdownData['cta_link'] ?? 'promo-kategori.php'), ENT_QUOTES, 'UTF-8'); ?>" class="btn-orange-pill" id="claimPromoBtn">
                        <?= htmlspecialchars((string)($countdownData['cta_text'] ?? 'COBA SEKARANG'), ENT_QUOTES, 'UTF-8'); ?>
                    </a>
                </aside>
            </section>

            <!-- Section 2: Kategori Unggulan -->
            <section id="katalog" class="categories-section">
                <div class="categories-header">
                    <h2>KATEGORI UNGGULAN</h2>
                    <p>Belanja harian lebih mudah, segar, dan hemat!</p>
                </div>

                <div class="categories-grid" id="categoriesGrid">
                    <?php foreach ($categoryCards as $cat): ?>
                    <?php $isFresh3D = strtolower((string)($cat['key'] ?? '')) === 'fresh'; ?>
                    <?php if ($isFresh3D): ?>
                    <article class="cat-card cat-card-3d-bare" data-category="<?= htmlspecialchars((string)($cat['key'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" tabindex="0" role="button" aria-label="<?= htmlspecialchars((string)($cat['name'] ?? 'Fresh') . ' - 3D Ayam Utuh Segar', ENT_QUOTES, 'UTF-8'); ?>">
                        <img class="cat-3d-fallback-img" src="<?= htmlspecialchars((string)($cat['image'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" alt="<?= htmlspecialchars((string)($cat['name'] ?? '') . ' - ' . (string)($cat['subtitle'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>">
                        <div class="cat-3d-spotlight-fx" aria-hidden="true">
                            <span class="cat-3d-spot-lamp"></span>
                            <span class="cat-3d-spot-cone"></span>
                            <span class="cat-3d-spot-floor"></span>
                        </div>
                        <div id="freshChicken3DViewer" class="cat-3d-canvas-host" aria-label="Tampilan 3D Interaktif Ayam Utuh Segar di atas Podium"></div>
                        <div class="cat-3d-controls-bar">
                            <div class="cat-3d-podium-label">
                                <span class="cat-3d-podium-dot"></span>
                                <strong><?= htmlspecialchars((string)($cat['name'] ?? 'Fresh'), ENT_QUOTES, 'UTF-8'); ?></strong>
                                <span>3D</span>
                            </div>
                        </div>
                    </article>
                    <?php else: ?>
                    <article class="cat-card" data-category="<?= htmlspecialchars((string)($cat['key'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" tabindex="0" role="button">
                        <div class="cat-top <?= htmlspecialchars((string)($cat['theme'] ?? 'theme-green'), ENT_QUOTES, 'UTF-8'); ?>">
                            <img src="<?= htmlspecialchars((string)($cat['image'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" alt="<?= htmlspecialchars((string)($cat['name'] ?? '') . ' - ' . (string)($cat['subtitle'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>">
                        </div>
                        <div class="cat-bottom">
                            <h3><?= htmlspecialchars((string)($cat['name'] ?? ''), ENT_QUOTES, 'UTF-8'); ?></h3>
                            <p><?= htmlspecialchars((string)($cat['subtitle'] ?? ''), ENT_QUOTES, 'UTF-8'); ?></p>
                            <span class="btn-lihat">Lihat &rarr;</span>
                        </div>
                    </article>
                    <?php endif; ?>
                    <?php endforeach; ?>
                </div>
            </section>

        </div>
    </main>

    <!-- =====================================================================
         POP-DOWN HALF-CIRCLE ARCH TAB (Muncul sebelum masuk section Artikel,
         hilang otomatis saat berpindah ke section lain)
         ===================================================================== -->
    <a href="#article" id="amArticleArchPop" class="am-article-arch-pop" aria-label="Menuju Section News dan Artikel">
        <span class="am-arch-label">NEWS &amp;<br>ARTIKEL</span>
        <span class="am-arch-dot" aria-hidden="true"></span>
    </a>

    <!-- =====================================================================
         SECTION BARU: NEWS & ARTIKEL AMANMART (Terintegrasi dengan Admin)
         ===================================================================== -->
    <section id="article" class="am-articles-section" aria-labelledby="amArticlesHeading">
        <div class="am-art-container">

            <!-- Header & Kontrol Filter -->
            <div class="am-art-top-head">
                <div class="am-art-title-block">
                    <nav class="am-art-breadcrumb" aria-label="Breadcrumb Artikel">
                        <a href="#">Beranda</a>
                        <span>/</span>
                        <strong>News &amp; Artikel</strong>
                    </nav>
                    <h2 id="amArticlesHeading" class="am-art-heading">NEWS &amp; ARTIKEL</h2>
                    <p class="am-art-sub">Informasi, tips belanja halal, inspirasi nutrisi keluarga &amp; cerita terkini dari Amanmart.</p>
                </div>

                <div class="am-art-controls">
                    <div class="am-art-search-wrap">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                            <circle cx="11" cy="11" r="7"></circle>
                            <path d="M20 20l-3.5-3.5" stroke-linecap="round"></path>
                        </svg>
                        <input type="search" id="amArtSearchInput" class="am-art-search" placeholder="Cari berita atau artikel..." aria-label="Cari artikel Amanmart">
                    </div>

                    <button type="button" id="amArtBookmarkBtn" class="am-art-saved-btn" aria-label="Daftar Bacaan Tersimpan">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M6 4h12a1 1 0 011 1v15l-7-4-7 4V5a1 1 0 011-1z" />
                        </svg>
                        <span>Tersimpan</span>
                        <span id="amArtBookmarkBadge" class="am-art-badge-count" hidden>0</span>
                    </button>
                </div>
            </div>

            <!-- Interactive Category Filter Pills (Dinamis dari data Admin) -->
            <div id="amArtCategoryPills" class="am-art-pills" role="tablist" aria-label="Filter Kategori Artikel"></div>

            <!-- Featured Highlight Card (Sorotan Utama) -->
            <div id="amArtHeroWrap" class="am-art-hero-wrap"></div>

            <!-- Our Articles Grid Header -->
            <div class="am-art-grid-head">
                <div>
                    <h3 class="am-art-grid-title">OUR ARTICLES</h3>
                    <p class="am-art-grid-sub">Artikel Terbaru Pilihan Amanmart</p>
                </div>
                <button type="button" id="amArtToggleAllBtn" class="am-art-toggle-all">
                    <span id="amArtToggleLabel">Lihat Semua Artikel</span>
                    <span id="amArtToggleArrow" aria-hidden="true">&rarr;</span>
                </button>
            </div>

            <!-- 3-Column Editorial Cards Grid -->
            <div id="amArtGrid" class="am-art-grid"></div>

            <!-- Empty State -->
            <div id="amArtEmptyState" class="am-art-empty" hidden>
                <h4>Artikel tidak ditemukan</h4>
                <p>Tidak ada artikel yang cocok dengan kata kunci atau kategori yang dipilih.</p>
                <button type="button" id="amArtResetFilterBtn" class="am-art-btn-primary">Tampilkan Semua Artikel</button>
            </div>
        </div>
    </section>

    <!-- Editorial Full Article Reader Modal -->
    <div id="amArticleModal" class="am-art-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="amModalArticleTitle" hidden>
        <div class="am-art-modal-panel">
            <div class="am-art-modal-sticky">
                <div class="am-art-progress-track">
                    <div id="amReadingProgressBar" class="am-art-progress-bar"></div>
                </div>
                <div class="am-art-modal-topbar">
                    <span id="amModalTopCategory" class="am-art-cat-chip">ARTIKEL</span>
                    <div class="am-art-modal-tools">
                        <button type="button" id="amReaderFontBtn" class="am-art-tool-btn" title="Ubah ukuran huruf">Aa</button>
                        <button type="button" id="amModalBookmarkBtn" class="am-art-tool-btn">Simpan</button>
                        <button type="button" id="amModalShareBtn" class="am-art-tool-btn">Bagikan</button>
                        <button type="button" id="amModalCloseBtn" class="am-art-close-btn" aria-label="Tutup artikel">&times;</button>
                    </div>
                </div>
            </div>
            <div id="amModalScrollBox" class="am-art-modal-body">
                <h2 id="amModalArticleTitle" class="am-art-modal-title"></h2>
                <div class="am-art-modal-author">
                    <img id="amModalAuthorAvatar" src="" alt="">
                    <div>
                        <strong id="amModalAuthorName"></strong>
                        <span id="amModalMetaInfo"></span>
                    </div>
                </div>
                <div class="am-art-modal-cover">
                    <img id="amModalArticleImage" src="" alt="">
                </div>
                <div id="amModalArticleContent" class="am-art-modal-content"></div>
            </div>
        </div>
    </div>

    <!-- Saved Bookmarks Slide-Over Drawer -->
    <div id="amBookmarkDrawer" class="am-art-drawer-backdrop" role="dialog" aria-modal="true" aria-label="Artikel Tersimpan" hidden>
        <div class="am-art-drawer-panel">
            <div class="am-art-drawer-head">
                <div>
                    <h3>Artikel Tersimpan</h3>
                    <p>Daftar bacaan pilihan Anda di Amanmart</p>
                </div>
                <button type="button" id="amCloseDrawerBtn" class="am-art-close-btn" aria-label="Tutup daftar">&times;</button>
            </div>
            <div id="amBookmarkList" class="am-art-drawer-list"></div>
        </div>
    </div>

    <!-- Modal Detail Kategori / Promo -->
    <div id="infoModal" class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modalTitle" hidden>
        <div class="modal-box">
            <button type="button" class="modal-close" id="closeModalBtn" aria-label="Tutup">&times;</button>
            <div class="modal-banner">
                <img id="modalImg" src="" alt="Preview Kategori">
                <span class="modal-pill-badge" id="modalBadge">Promo Aktif</span>
            </div>
            <div class="modal-content">
                <h3 id="modalTitle">Judul Kategori</h3>
                <p id="modalDesc">Deskripsi lengkap kategori.</p>
                <div class="modal-products" id="modalProducts"></div>
                <a id="modalWaLink" href="#" target="_blank" rel="noopener" class="btn-modal-wa">
                    Tanya Stok &amp; Pesan via WhatsApp
                </a>
            </div>
        </div>
    </div>

    <!-- Script Navbar Section 1 (Fixed Sticky Scroll + Mobile Drawer) -->
    <script>
        (() => {
            const navbar = document.getElementById('mainNavbar');
            const hamburger = document.getElementById('hamburger');
            const navLinks = document.getElementById('nav-links');

            if (hamburger && navLinks) {
                hamburger.addEventListener('click', () => {
                    navLinks.classList.toggle('active');
                    hamburger.classList.toggle('active');
                });

                navLinks.querySelectorAll('a').forEach((link) => {
                    link.addEventListener('click', () => {
                        navLinks.classList.remove('active');
                        hamburger.classList.remove('active');
                    });
                });
            }

            if (navbar) {
                let isScrolled = null;
                let scrollRaf = null;
                const applyScrollState = () => {
                    scrollRaf = null;
                    const nextScrolled = window.scrollY > 40;
                    if (nextScrolled !== isScrolled) {
                        isScrolled = nextScrolled;
                        navbar.classList.toggle('scrolled', isScrolled);
                    }
                };
                const handleNavbarScroll = () => {
                    if (scrollRaf === null) {
                        scrollRaf = window.requestAnimationFrame(applyScrollState);
                    }
                };
                window.addEventListener('scroll', handleNavbarScroll, { passive: true });
                applyScrollState();
            }
        })();
    </script>

    <!-- Script Amanmart Hero Interaktif (Section 1 Revisi) -->
    <script>
        (function () {
            'use strict';

            const hero = document.getElementById('amanmart-hero');
            if (!hero) return;

            const title = hero.querySelector('#am-title');
            const modal = hero.querySelector('#am-modal');
            const modalContent = hero.querySelector('#am-modal-content');
            const modalClose = hero.querySelector('#am-modal-close');

            // 1. Cursor Spotlight + Subtle 3D Parallax
            hero.addEventListener('mousemove', function (e) {
                const rect = hero.getBoundingClientRect();
                const relX = e.clientX - rect.left;
                const relY = e.clientY - rect.top;
                hero.style.setProperty('--mx', relX + 'px');
                hero.style.setProperty('--my', relY + 'px');
                if (window.innerWidth > 768 && title) {
                    const normX = (relX / rect.width - 0.5);
                    const normY = (relY / rect.height - 0.5);
                    title.style.transform = 'rotateX(' + (normY * -8) + 'deg) rotateY(' + (normX * 10) + 'deg)';
                }
            }, { passive: true });

            hero.addEventListener('mouseleave', function () {
                if (title) title.style.transform = 'rotateX(0deg) rotateY(0deg)';
            });

            // 2. Atmosphere Switcher
            hero.querySelectorAll('.am-theme-btn').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    hero.querySelectorAll('.am-theme-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const theme = btn.getAttribute('data-am-theme');
                    if (theme === 'gerai') { hero.removeAttribute('data-theme'); }
                    else { hero.setAttribute('data-theme', theme); }
                });
            });

            // 3. Hotspot Click Toggle
            hero.querySelectorAll('.am-pin').forEach(function (pin) {
                pin.addEventListener('click', function (e) {
                    e.stopPropagation();
                    const parent = pin.closest('.am-hotspot');
                    const wasOpen = parent.classList.contains('open');
                    hero.querySelectorAll('.am-hotspot').forEach(h => h.classList.remove('open'));
                    if (!wasOpen) parent.classList.add('open');
                });
            });

            hero.addEventListener('click', function () {
                hero.querySelectorAll('.am-hotspot').forEach(h => h.classList.remove('open'));
            });

            // 4. Interactive Modals
            function openModal(type) {
                if (!modal || !modalContent) return;
                if (type === 'contact') {
                    modalContent.innerHTML = '<span style="display:inline-block;padding:4px 12px;border-radius:999px;background:#d1ebd5;color:#144728;font-size:11px;font-weight:800;">Layanan Pelanggan</span><h3 style="font-size:1.35rem;font-weight:900;margin-top:10px;color:#113b21;">Hubungi Amanmart</h3><p style="font-size:0.84rem;color:#4b6355;margin-top:4px;line-height:1.5;">Tanyakan ketersediaan produk halal, pesanan grosir, atau kemitraan UMKM.</p><form id="am-contact-form" style="margin-top:14px;"><input class="am-input" type="text" required placeholder="Nama Lengkap" /><input class="am-input" type="tel" required placeholder="Nomor WhatsApp (08xx...)" /><textarea class="am-input" rows="3" required placeholder="Pesan Anda..."></textarea><button type="submit" style="margin-top:14px;width:100%;padding:0.85rem;border:none;border-radius:999px;background:#1e8242;color:#fff;font-family:inherit;font-weight:800;font-size:0.88rem;cursor:pointer;">Kirim Pesan Sekarang &rarr;</button></form>';
                    const form = modalContent.querySelector('#am-contact-form');
                    if (form) {
                        form.addEventListener('submit', function (ev) {
                            ev.preventDefault();
                            modalContent.innerHTML = '<div style="text-align:center;padding:1.25rem 0;"><div style="width:52px;height:52px;margin:0 auto 12px;border-radius:50%;background:#d1ebd5;color:#1e8242;display:flex;align-items:center;justify-content:center;font-size:1.5rem;font-weight:900;">&#10003;</div><h3 style="font-size:1.2rem;font-weight:900;color:#113b21;">Pesan Terkirim!</h3><p style="font-size:0.85rem;color:#4b6355;margin-top:6px;">Terima kasih, tim Amanmart akan segera menghubungi WhatsApp Anda.</p></div>';
                        });
                    }
                } else {
                    modalContent.innerHTML = '<span style="display:inline-block;padding:4px 12px;border-radius:999px;background:#d1ebd5;color:#144728;font-size:11px;font-weight:800;">Selamat Datang di Amanmart</span><h3 style="font-size:1.35rem;font-weight:900;margin-top:10px;color:#113b21;">Belanja Hemat &amp; 100% Halal</h3><p style="font-size:0.84rem;color:#4b6355;margin-top:6px;line-height:1.55;">Temukan kebutuhan pokok, produk segar harian, dan produk UMKM lokal pilihan dengan standar kehalalan terjamin.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;"><div style="padding:12px;border-radius:14px;background:#f2f9f4;border:1px solid #d5eadb;"><strong style="display:block;font-size:0.85rem;color:#144728;">Katalog Promo</strong><span style="font-size:0.75rem;color:#4b6355;">Hemat hingga 25% tiap akhir pekan</span></div><div style="padding:12px;border-radius:14px;background:#f2f9f4;border:1px solid #d5eadb;"><strong style="display:block;font-size:0.85rem;color:#144728;">Jam Operasional</strong><span style="font-size:0.75rem;color:#4b6355;">Setiap hari 07.00 – 22.00 WIB</span></div></div><button type="button" id="am-modal-go-contact" style="margin-top:16px;width:100%;padding:0.85rem;border:none;border-radius:999px;background:#1e8242;color:#fff;font-family:inherit;font-weight:800;font-size:0.88rem;cursor:pointer;">Hubungi Gerai Kami &rarr;</button>';
                    const goContactBtn = modalContent.querySelector('#am-modal-go-contact');
                    if (goContactBtn) {
                        goContactBtn.addEventListener('click', function () { openModal('contact'); });
                    }
                }
                modal.classList.add('active');
            }

            hero.querySelectorAll('[data-am-modal]').forEach(function (trigger) {
                trigger.addEventListener('click', function () { openModal(trigger.getAttribute('data-am-modal')); });
            });

            if (modalClose && modal) {
                modalClose.addEventListener('click', function () { modal.classList.remove('active'); });
                modal.addEventListener('click', function (e) {
                    if (e.target === modal) modal.classList.remove('active');
                });
            }

            // 6. Ambient Light Dust Particles (Canvas)
            const canvas = hero.querySelector('#am-particles');
            const ctx = canvas ? canvas.getContext('2d') : null;
            if (canvas && ctx) {
                let particles = [];
                function resizeCanvas() { canvas.width = hero.offsetWidth; canvas.height = hero.offsetHeight; }
                resizeCanvas();
                window.addEventListener('resize', resizeCanvas);
                for (let i = 0; i < 28; i++) {
                    particles.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: Math.random() * 2 + 0.6, vx: (Math.random() - 0.5) * 0.25, vy: -Math.random() * 0.3 - 0.08, alpha: Math.random() * 0.45 + 0.15 });
                }
                function animateParticles() {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    particles.forEach(function (p) {
                        p.x += p.vx; p.y += p.vy;
                        if (p.y < -10) p.y = canvas.height + 10;
                        if (p.x < -10) p.x = canvas.width + 10;
                        if (p.x > canvas.width + 10) p.x = -10;
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                        ctx.fillStyle = 'rgba(187, 247, 208, ' + p.alpha + ')';
                        ctx.fill();
                    });
                    requestAnimationFrame(animateParticles);
                }
                animateParticles();
            }
        })();
    </script>

    <!-- Data Konten Dinamis dari Dashboard Admin (/admin) -->
    <script>
        window.__AMANMART_CONTENT__ = <?= json_encode($siteContent, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE); ?>;
    </script>

    <!-- Script Section 2: Catalog Engine & Interactive Sections -->
    <script src="config/app.js?v=<?= (int)@filemtime(__DIR__ . '/config/app.js'); ?>"></script>

    <!-- 3D Showcase Module: Ayam Utuh Segar pada Podium 3D Interaktif (Kategori Fresh) -->
    <script type="module" src="assets/js/chicken-3d.js?v=<?= (int)@filemtime(__DIR__ . '/assets/js/chicken-3d.js'); ?>"></script>
</body>
</html>
