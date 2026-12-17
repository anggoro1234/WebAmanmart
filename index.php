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

    <!-- Import Font Nunito (Selaras Logo Aktual amanmart) & Preconnect Three.js CDN -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preconnect" href="https://unpkg.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,700;1,800;1,900&display=swap" rel="stylesheet">

    <!-- Preload gambar background Hero (LCP) agar tampil instan tanpa menunggu parse CSS -->
    <link rel="preload" as="image" href="assets/images/bgtoko.png" fetchpriority="high">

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
            <img src="assets/images/logo1.png" alt="Amanmart Logo" decoding="async" fetchpriority="high">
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
                <h1 class="am-title am-bc-wrapper" id="am-title" title="Arahkan kursor untuk scan atau klik untuk memindai ulang" aria-label="AMANMART">
                    <span class="am-bc-scanner-tag" id="amBcScannerTag" aria-hidden="true">READY SCAN</span>
                    <span class="am-bc-entrance-laser" id="amBcEntranceLaser" aria-hidden="true"></span>
                    <span class="am-bc-hover-laser" id="amBcHoverLaser" aria-hidden="true"></span>
                    <span class="am-bc-word-row" id="amBcWordRow">
                        <span class="am-bc-slot" data-tag="A • Aneka Sembako"><span class="am-bc-bars" aria-hidden="true"></span><span class="am-bc-glyph">A</span></span>
                        <span class="am-bc-slot" data-tag="M • Minuman Segar"><span class="am-bc-bars" aria-hidden="true"></span><span class="am-bc-glyph">M</span></span>
                        <span class="am-bc-slot" data-tag="A • Alat Rumah Tangga"><span class="am-bc-bars" aria-hidden="true"></span><span class="am-bc-glyph">A</span></span>
                        <span class="am-bc-slot" data-tag="N • Nutrisi &amp; Susu"><span class="am-bc-bars" aria-hidden="true"></span><span class="am-bc-glyph">N</span></span>
                        <span class="am-bc-slot" data-tag="M • Makanan Ringan"><span class="am-bc-bars" aria-hidden="true"></span><span class="am-bc-glyph">M</span></span>
                        <span class="am-bc-slot" data-tag="A • Area Buah &amp; Sayur"><span class="am-bc-bars" aria-hidden="true"></span><span class="am-bc-glyph">A</span></span>
                        <span class="am-bc-slot" data-tag="R • Roti &amp; Sarapan"><span class="am-bc-bars" aria-hidden="true"></span><span class="am-bc-glyph">R</span></span>
                        <span class="am-bc-slot" data-tag="T • Transaksi Hemat"><span class="am-bc-bars" aria-hidden="true"></span><span class="am-bc-glyph">T</span></span>
                    </span>
                </h1>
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
                        decoding="async"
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
                <img id="detailModalImage" src="" alt="Detail Produk" loading="lazy" decoding="async">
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
                        <img id="promoImg" src="<?= htmlspecialchars((string)($firstSlide['image'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" alt="Belanja Hemat Amanmart" loading="lazy" decoding="async">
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
                    <?php
                        $catKey = strtolower((string)($cat['key'] ?? ''));
                        $viewerId = '';
                        $viewerAria = '';
                        if ($catKey === 'food') {
                            $viewerId = 'foodEggTray3DViewer';
                            $viewerAria = 'Tampilan 3D Interaktif Rak dan Tray Telur Segar 30 Butir di atas Podium';
                        } elseif ($catKey === 'fresh') {
                            $viewerId = 'freshChicken3DViewer';
                            $viewerAria = 'Tampilan 3D Interaktif Ayam Utuh Segar di atas Podium';
                        } elseif ($catKey === 'snack') {
                            $viewerId = 'snackTrio3DViewer';
                            $viewerAria = 'Tampilan 3D Interaktif Trio Kemasan Snack Ritel di atas Podium';
                        } elseif ($catKey === 'household') {
                            $viewerId = 'householdKit3DViewer';
                            $viewerAria = 'Tampilan 3D Interaktif Peralatan Kebersihan Rumah Tangga di atas Podium';
                        }
                    ?>
                    <?php if ($viewerId !== ''): ?>
                    <article class="cat-card cat-card-3d-bare" data-category="<?= htmlspecialchars((string)($cat['key'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" tabindex="0" role="button" aria-label="<?= htmlspecialchars((string)($cat['name'] ?? '') . ' - Tampilan 3D Interaktif', ENT_QUOTES, 'UTF-8'); ?>">
                        <img class="cat-3d-fallback-img" src="<?= htmlspecialchars((string)($cat['image'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" alt="<?= htmlspecialchars((string)($cat['name'] ?? '') . ' - ' . (string)($cat['subtitle'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" loading="lazy" decoding="async">
                        <div class="cat-3d-spotlight-fx" aria-hidden="true">
                            <span class="cat-3d-spot-lamp"></span>
                            <span class="cat-3d-spot-cone"></span>
                            <span class="cat-3d-spot-floor"></span>
                        </div>
                        <div id="<?= $viewerId; ?>" class="cat-3d-canvas-host" aria-label="<?= $viewerAria; ?>"></div>
                        <div class="cat-3d-controls-bar">
                            <div class="cat-3d-podium-label">
                                <span class="cat-3d-podium-dot"></span>
                                <strong><?= htmlspecialchars((string)($cat['name'] ?? ''), ENT_QUOTES, 'UTF-8'); ?></strong>
                                <span>3D</span>
                            </div>
                        </div>
                    </article>
                    <?php else: ?>
                    <article class="cat-card" data-category="<?= htmlspecialchars((string)($cat['key'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" tabindex="0" role="button">
                        <div class="cat-top <?= htmlspecialchars((string)($cat['theme'] ?? 'theme-green'), ENT_QUOTES, 'UTF-8'); ?>">
                            <img src="<?= htmlspecialchars((string)($cat['image'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" alt="<?= htmlspecialchars((string)($cat['name'] ?? '') . ' - ' . (string)($cat['subtitle'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" loading="lazy" decoding="async">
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

    <!-- =====================================================================
         SECTION BARU: INSTAGRAM REELS SHOWCASE (Setelah #article, Sebelum #our-location)
         ===================================================================== -->
    <section id="amanmart-reels" class="am-reels-wrapper is-offscreen" aria-label="Amanmart Official Instagram Reels Showcase">
        <div class="am-reels-shell">
            <!-- LEFT COLUMN: Panel Hijau Amanmart dengan QR Instagram & Glass CTA -->
            <aside class="am-reels-brand-panel">
                <a
                    href="https://www.instagram.com/amanmart.official?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw=="
                    target="_blank"
                    rel="noopener noreferrer"
                    class="am-reels-qr-link"
                    aria-label="Scan atau klik untuk membuka @amanmart.official di Instagram"
                >
                    <div class="am-reels-qr-wrap" id="amanmart-qr-container">
                        <!-- Crisp Vector Instagram-Gradient QR Code dirender via JS -->
                    </div>
                    <span class="am-reels-handle-label">AMANMART.OFFICIAL</span>
                </a>

                <a
                    href="https://www.instagram.com/amanmart.official?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw=="
                    target="_blank"
                    rel="noopener noreferrer"
                    class="am-reels-cta-btn"
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                    <span>Ikuti &amp; Tonton Reels</span>
                </a>
            </aside>

            <!-- RIGHT COLUMN: Marquee Horizontal Reels 9:16 -->
            <div class="am-reels-stage" id="amReelsStage">
                <div class="am-reels-status-pill" aria-hidden="true">
                    <span class="am-reels-status-dot"></span>
                    <span>Dijeda &middot; Klik Reel untuk lihat di Instagram</span>
                </div>

                <div class="am-reels-marquee-track" id="amReelsTrack" role="list">
                    <!-- Kartu Reels 9:16 dirender dinamis oleh config/app.js -->
                </div>
            </div>
        </div>
    </section>
    <!-- =====================================================================
         AKHIR SECTION INSTAGRAM REELS SHOWCASE
         ===================================================================== -->

    <!-- =====================================================================
         SECTION BARU: OUR LOCATION AMANMART (Setelah Section News & Artikel)
         ===================================================================== -->
    <section id="our-location" class="am-loc-section" aria-labelledby="am-loc-heading">
        <div class="am-loc-container">
            <!-- Top Editorial Header & Live WIB Context -->
            <header class="am-loc-header">
                <div class="am-loc-title-group">
                    <p class="am-loc-eyebrow">
                        <span class="am-loc-eyebrow-mark" aria-hidden="true"></span>
                        <span>LOKASI GERAI RESMI &bull; AMANMART INDONESIA</span>
                    </p>
                    <h2 id="am-loc-heading" class="am-loc-heading">
                        Kunjungi Gerai <em>Amanmart</em> Terdekat
                    </h2>
                </div>

                <div class="am-loc-live-panel">
                    <div class="am-loc-clock-row" aria-label="Waktu Jakarta saat ini">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                            <circle cx="12" cy="12" r="9"></circle>
                            <polyline points="12 7 12 12 15.5 14"></polyline>
                        </svg>
                        <span id="am-loc-clock">--:--:-- WIB</span>
                    </div>
                    <div id="am-loc-status-badge" class="am-loc-status-badge" data-open="false" aria-live="polite">
                        <span class="am-loc-status-dot" aria-hidden="true"></span>
                        <span id="am-loc-status-text">Memuat status...</span>
                    </div>
                </div>
            </header>

            <!-- Branch Switcher Tabs -->
            <div class="am-loc-tabs" role="tablist" aria-label="Pilih Cabang Amanmart">
                <button
                    type="button"
                    class="am-loc-tab"
                    role="tab"
                    id="am-tab-kranggan"
                    aria-selected="true"
                    aria-controls="am-loc-panel"
                    data-branch="kranggan"
                >
                    <span class="am-loc-tab-top">
                        <span class="am-loc-tab-code">CABANG 01</span>
                        <span class="am-loc-tab-hours">08.00 &ndash; 20.00 WIB</span>
                    </span>
                    <span class="am-loc-tab-title">Aman Mart Kranggan</span>
                    <span class="am-loc-tab-sub">Jatisampurna, Kota Bekasi</span>
                </button>

                <button
                    type="button"
                    class="am-loc-tab"
                    role="tab"
                    id="am-tab-kalimalang"
                    aria-selected="false"
                    aria-controls="am-loc-panel"
                    data-branch="kalimalang"
                >
                    <span class="am-loc-tab-top">
                        <span class="am-loc-tab-code">CABANG 02</span>
                        <span class="am-loc-tab-hours">07.00 &ndash; 21.00 WIB</span>
                    </span>
                    <span class="am-loc-tab-title">Aman Mart Kalimalang</span>
                    <span class="am-loc-tab-sub">HNI Plaza &bull; Duren Sawit, Jakarta Timur</span>
                </button>
            </div>

            <!-- Main Split-Screen Grid -->
            <div id="am-loc-panel" class="am-loc-grid" role="tabpanel" aria-labelledby="am-tab-kranggan">
                <!-- Left: Branch Dossier -->
                <div class="am-loc-dossier">
                    <div>
                        <div class="am-loc-dossier-head">
                            <div class="am-loc-branch-kicker">
                                <span id="am-loc-branch-code" class="am-loc-branch-tag">CABANG 01 &bull; KOTA BEKASI</span>
                                <span id="am-loc-branch-region" class="am-loc-branch-city">JAWA BARAT 17432</span>
                            </div>
                            <h3 id="am-loc-branch-name" class="am-loc-branch-name">Aman Mart Kranggan</h3>
                        </div>

                        <div class="am-loc-specs">
                            <!-- Address -->
                            <div class="am-loc-spec-row">
                                <div class="am-loc-spec-label">Alamat</div>
                                <div class="am-loc-spec-content">
                                    <p id="am-loc-address" class="am-loc-spec-value"></p>
                                    <div class="am-loc-inline-actions">
                                        <button type="button" class="am-loc-copy-btn" id="am-loc-copy-address" data-copied="false">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                                                <rect x="9" y="9" width="13" height="13"></rect>
                                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                            </svg>
                                            <span>Salin Alamat</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- GPS Coordinates -->
                            <div class="am-loc-spec-row">
                                <div class="am-loc-spec-label">Koordinat</div>
                                <div class="am-loc-spec-content">
                                    <p id="am-loc-coords" class="am-loc-spec-value am-loc-spec-value--mono"></p>
                                    <div class="am-loc-inline-actions">
                                        <button type="button" class="am-loc-copy-btn" id="am-loc-copy-coords" data-copied="false">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                                                <rect x="9" y="9" width="13" height="13"></rect>
                                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                            </svg>
                                            <span>Salin Koordinat</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- Operational Hours -->
                            <div class="am-loc-spec-row">
                                <div class="am-loc-spec-label">Jam Buka</div>
                                <div class="am-loc-spec-content">
                                    <p id="am-loc-hours" class="am-loc-spec-value am-loc-spec-value--mono"></p>
                                </div>
                            </div>

                            <!-- Phone (Conditional) -->
                            <div class="am-loc-spec-row" id="am-loc-phone-row">
                                <div class="am-loc-spec-label">Telepon</div>
                                <div class="am-loc-spec-content">
                                    <div class="am-loc-inline-actions">
                                        <a id="am-loc-phone-link" class="am-loc-tel-link" href="tel:+6285211278834">0852-1127-8834</a>
                                        <button type="button" class="am-loc-copy-btn" id="am-loc-copy-phone" data-copied="false">
                                            <span>Salin Nomor</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- Interactive Landmarks -->
                            <div class="am-loc-spec-row">
                                <div class="am-loc-spec-label">Akses &amp; Titik</div>
                                <div class="am-loc-spec-content">
                                    <ul id="am-loc-landmarks-list" class="am-loc-landmarks-list"></ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Tactile / Magnetic CTAs -->
                    <div class="am-loc-cta-bar">
                        <a
                            id="am-loc-gmaps-btn"
                            class="am-loc-cta-primary"
                            href="https://maps.app.goo.gl/U1KNhAm1qC7rZhLj6"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <span>Buka di Google Maps</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                                <line x1="7" y1="17" x2="17" y2="7"></line>
                                <polyline points="7 7 17 7 17 17"></polyline>
                            </svg>
                        </a>
                        <a
                            id="am-loc-waze-btn"
                            class="am-loc-cta-secondary"
                            href="https://waze.com/ul?ll=-6.3494,106.9224&navigate=yes"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <span>Rute Waze</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
                            </svg>
                        </a>
                    </div>
                </div>

                <!-- Right: Deep Emerald Architectural Neighborhood Blueprint -->
                <div class="am-loc-blueprint" id="am-loc-blueprint">
                    <div class="am-loc-blueprint-grid" aria-hidden="true"></div>
                    <div class="am-loc-blueprint-spotlight" aria-hidden="true"></div>

                    <div class="am-loc-map-hud-top">
                        <div class="am-loc-hud-badge">
                            <span class="am-loc-hud-label">BLUEPRINT KOORDINAT // VEKTOR LOKAL</span>
                            <span id="am-loc-hud-coord" class="am-loc-hud-coord">6.3494&deg; S, 106.9224&deg; E</span>
                        </div>
                        <div class="am-loc-compass" aria-hidden="true">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" stroke-width="2.2">
                                <polygon points="12 2 16 14 12 11 8 14 12 2"></polygon>
                            </svg>
                            <span>UTARA</span>
                        </div>
                    </div>

                    <div class="am-loc-svg-stage">
                        <svg
                            id="am-loc-svg"
                            class="am-loc-svg"
                            viewBox="0 0 640 360"
                            role="img"
                            aria-label="Peta blueprint arsitektural sekitar gerai Amanmart"
                        ></svg>
                    </div>

                    <!-- Floating Landmark Info Drawer -->
                    <div class="am-loc-drawer" aria-live="polite">
                        <div>
                            <div class="am-loc-drawer-meta">
                                <span id="am-loc-drawer-kind" class="am-loc-drawer-kind">GERAI UTAMA</span>
                                <span id="am-loc-drawer-time" class="am-loc-drawer-time">Titik Tujuan</span>
                            </div>
                            <h4 id="am-loc-drawer-title" class="am-loc-drawer-title">Aman Mart Kranggan</h4>
                            <p id="am-loc-drawer-note" class="am-loc-drawer-note">
                                Akses langsung di tepi Jl. Raya Kranggan dengan area parkir depan gerai.
                            </p>
                        </div>
                        <div class="am-loc-drawer-dist-box">
                            <span class="am-loc-drawer-dist-label">Jarak</span>
                            <span id="am-loc-drawer-dist" class="am-loc-drawer-dist-val">On-Site</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Micro-Toast Confirmation -->
        <div id="am-loc-toast" class="am-loc-toast" role="status" aria-live="polite" data-visible="false">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" stroke-width="2.4" aria-hidden="true">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span id="am-loc-toast-text">Disalin ke papan klip</span>
        </div>
    </section>
    <!-- =====================================================================
         AKHIR SECTION OUR LOCATION AMANMART
         ===================================================================== -->

    <!-- =====================================================================
         FOOTER KREATIF KINETIK & SPOTLIGHT AMANMART
         ===================================================================== -->
    <footer class="am-ft-footer" id="amCreativeFooter" aria-label="Footer Amanmart">
        <div class="am-ft-spotlight" id="amFooterSpotlight" aria-hidden="true"></div>
        <div class="am-ft-noise" aria-hidden="true"></div>

        <div class="am-ft-container">
            <!-- Top CTA Row -->
            <div class="am-ft-top">
                <h2 class="am-ft-cta-heading">
                    Belanja harian yang <span>aman, halal &amp; hemat</span> bersama Amanmart.
                </h2>
                <a
                    href="https://wa.me/628122535888"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="am-ft-mag-btn"
                    id="amFooterMagBtn"
                >
                    Hubungi WhatsApp
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <line x1="7" y1="17" x2="17" y2="7"></line>
                        <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                </a>
            </div>

            <!-- 4-Column Asymmetric Grid -->
            <div class="am-ft-grid">
                <!-- Column 1: Live WIB Status & Brand Description -->
                <div>
                    <div class="am-ft-live-status">
                        <span class="am-ft-pulse-dot" aria-hidden="true"></span>
                        <span id="amFooterWibClock">Indonesia • Memuat waktu...</span>
                    </div>

                    <div class="am-ft-brand-lockup">
                        <span class="am-ft-logo-pill">
                            <img src="assets/images/logo1.png" alt="Amanmart" loading="lazy" decoding="async">
                        </span>
                        <span class="am-ft-entity-tag">PT Amanah Mulia Niaga</span>
                    </div>

                    <p class="am-ft-brand-desc">
                        Ritel modern halal (Amanstore) yang menghadirkan kebutuhan pokok, produk segar pilihan, serta promo hemat tepercaya untuk keluarga Indonesia.
                    </p>
                </div>

                <!-- Column 2: Eksplorasi -->
                <div>
                    <div class="am-ft-col-title">Eksplorasi</div>
                    <ul class="am-ft-links">
                        <li><a href="#amanmart-hero">Beranda</a></li>
                        <li><a href="#about">Tentang Kami</a></li>
                        <li><a href="#katalog">Katalog &amp; Produk 3D</a></li>
                        <li><a href="#article">News &amp; Artikel</a></li>
                        <li><a href="#amanmart-reels">Instagram Reels</a></li>
                        <li><a href="#our-location">Lokasi Gerai</a></li>
                    </ul>
                </div>

                <!-- Column 3: Gerai & Sosial -->
                <div>
                    <div class="am-ft-col-title">Gerai &amp; Sosial</div>
                    <ul class="am-ft-links">
                        <li><a href="https://www.instagram.com/amanmart.official?utm_source=ig_web_button_share_sheet&amp;evlk=ZDNlZDc0MzIxNw==" target="_blank" rel="noopener noreferrer">Instagram @amanmart.official ↗</a></li>
                        <li><a href="promo-kategori.php">Promo Kategori ↗</a></li>
                        <li><a href="https://maps.app.goo.gl/U1KNhAm1qC7rZhLj6" target="_blank" rel="noopener noreferrer">Gerai Kranggan (Bekasi) ↗</a></li>
                        <li><a href="https://maps.app.goo.gl/FGjjqsGiutUNbMf49" target="_blank" rel="noopener noreferrer">Gerai Kalimalang (HNI Plaza) ↗</a></li>
                    </ul>
                </div>

                <!-- Column 4: Kontak Cepat -->
                <div>
                    <div class="am-ft-col-title">Kontak Cepat</div>
                    <div class="am-ft-copy-stack">
                        <button
                            type="button"
                            class="am-ft-copy-pill"
                            id="amFooterCopyWa"
                            data-copy="0812-2535-888"
                            data-label="Nomor WhatsApp Amanmart"
                            aria-label="Salin nomor WhatsApp Amanmart 0812-2535-888"
                        >
                            <span class="am-ft-copy-meta">
                                <span class="am-ft-copy-sub">WhatsApp Utama</span>
                                <span class="am-ft-copy-val">0812-2535-888</span>
                            </span>
                            <span class="am-ft-copy-badge">Salin</span>
                        </button>

                        <button
                            type="button"
                            class="am-ft-copy-pill"
                            id="amFooterCopyKranggan"
                            data-copy="0852-1127-8834"
                            data-label="Nomor Gerai Kranggan"
                            aria-label="Salin nomor Gerai Kranggan 0852-1127-8834"
                        >
                            <span class="am-ft-copy-meta">
                                <span class="am-ft-copy-sub">Gerai Kranggan</span>
                                <span class="am-ft-copy-val">0852-1127-8834</span>
                            </span>
                            <span class="am-ft-copy-badge">Salin</span>
                        </button>
                    </div>

                    <p class="am-ft-hours-note">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        <span>Buka Setiap Hari • 07.00 – 21.00 WIB</span>
                    </p>
                </div>
            </div>

            <!-- Oversized Bleed Brand Typography (Selaras Logo Aktual amanmart) -->
            <div class="am-ft-bleed" aria-hidden="true"><span class="am-ft-bleed-aman">aman</span><span class="am-ft-bleed-mart">mart</span></div>

            <!-- Bottom Copyright Bar -->
            <div class="am-ft-bottom-bar">
                <span>&copy; <?= date('Y'); ?> Amanmart — PT Amanah Mulia Niaga. Hak cipta dilindungi.</span>
                <span>Halal Terjangkau • Pilihan Aman Belanja Keluarga.</span>
            </div>
        </div>
    </footer>

    <!-- Non-blocking Footer Toast Feedback -->
    <div class="am-ft-toast" id="amFooterToast" role="status" aria-live="polite">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span id="amFooterToastText">Berhasil disalin</span>
    </div>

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
                    <img id="amModalAuthorAvatar" src="" alt="" loading="lazy" decoding="async">
                    <div>
                        <strong id="amModalAuthorName"></strong>
                        <span id="amModalMetaInfo"></span>
                    </div>
                </div>
                <div class="am-art-modal-cover">
                    <img id="amModalArticleImage" src="" alt="" loading="lazy" decoding="async">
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
                <img id="modalImg" src="" alt="Preview Kategori" loading="lazy" decoding="async">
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

            // 1. Cursor Spotlight + Subtle 3D Parallax (rAF throttle + cached bounding rect)
            const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const canHover = !window.matchMedia || window.matchMedia('(hover: hover) and (pointer: fine)').matches;
            if (canHover) {
                let heroMoveRaf = null;
                let lastMouseX = 0;
                let lastMouseY = 0;
                let cachedHeroRect = null;

                const invalidateHeroRect = function () { cachedHeroRect = null; };
                hero.addEventListener('mouseenter', function () {
                    cachedHeroRect = hero.getBoundingClientRect();
                }, { passive: true });
                window.addEventListener('scroll', invalidateHeroRect, { passive: true });
                window.addEventListener('resize', invalidateHeroRect, { passive: true });

                hero.addEventListener('mousemove', function (e) {
                    lastMouseX = e.clientX;
                    lastMouseY = e.clientY;
                    if (heroMoveRaf !== null) return;
                    heroMoveRaf = window.requestAnimationFrame(function () {
                        heroMoveRaf = null;
                        // PERF: Gunakan rect ter-cache agar mousemove tidak memicu forced reflow tiap frame
                        const rect = cachedHeroRect || (cachedHeroRect = hero.getBoundingClientRect());
                        const relX = lastMouseX - rect.left;
                        const relY = lastMouseY - rect.top;
                        hero.style.setProperty('--mx', relX.toFixed(1) + 'px');
                        hero.style.setProperty('--my', relY.toFixed(1) + 'px');
                        if (window.innerWidth > 768 && title && !prefersReducedMotion && rect.width && rect.height) {
                            const normX = (relX / rect.width - 0.5);
                            const normY = (relY / rect.height - 0.5);
                            title.style.transform = 'rotateX(' + (normY * -4).toFixed(2) + 'deg) rotateY(' + (normX * 5).toFixed(2) + 'deg)';
                        }
                    });
                }, { passive: true });

                hero.addEventListener('mouseleave', function () {
                    if (heroMoveRaf !== null) {
                        window.cancelAnimationFrame(heroMoveRaf);
                        heroMoveRaf = null;
                    }
                    cachedHeroRect = null;
                    if (title) title.style.transform = 'rotateX(0deg) rotateY(0deg)';
                });
            }

            // 1b. Animasi Awal Barcode Laser Typography pada Judul AMANMART
            (function initHeroBarcodeTypography() {
                if (!title) return;
                const entranceLaser = hero.querySelector('#amBcEntranceLaser');
                const scannerTag = hero.querySelector('#amBcScannerTag');
                const slots = Array.prototype.slice.call(title.querySelectorAll('.am-bc-slot'));
                if (!slots.length) return;

                if (prefersReducedMotion) {
                    slots.forEach(function (slot) { slot.classList.add('is-decoded'); });
                    return;
                }

                let scanTimers = [];
                function runBarcodeEntrance() {
                    scanTimers.forEach(function (id) { window.clearTimeout(id); });
                    scanTimers = [];

                    slots.forEach(function (slot) {
                        slot.classList.remove('is-decoded', 'is-flash', 'is-active-scan');
                    });

                    if (entranceLaser) {
                        entranceLaser.classList.remove('is-scanning');
                        void entranceLaser.offsetWidth;
                        entranceLaser.classList.add('is-scanning');
                    }

                    const totalDuration = 950;
                    const stepDelay = totalDuration / slots.length;

                    slots.forEach(function (slot, idx) {
                        const triggerTime = 110 + idx * stepDelay;
                        const t1 = window.setTimeout(function () {
                            slot.classList.add('is-decoded', 'is-flash');
                            const t2 = window.setTimeout(function () {
                                slot.classList.remove('is-flash');
                            }, 220);
                            scanTimers.push(t2);
                        }, triggerTime);
                        scanTimers.push(t1);
                    });
                }

                if (canHover) {
                    let bcRaf = null;
                    let lastClientX = 0;
                    let cachedTitleRect = null;
                    let cachedSlotMetrics = null;
                    let activeSlotIdx = -1;

                    // PERF: Cache metrik posisi 8 huruf saat mouseenter/resize — nol getBoundingClientRect() di dalam loop mousemove
                    const measureBarcodeMetrics = function () {
                        cachedTitleRect = title.getBoundingClientRect();
                        cachedSlotMetrics = slots.map(function (slot) {
                            const sRect = slot.getBoundingClientRect();
                            return {
                                center: sRect.left + sRect.width / 2,
                                hitHalf: sRect.width * 0.55,
                                tag: slot.getAttribute('data-tag') || 'AMANMART'
                            };
                        });
                    };

                    const invalidateMetrics = function () {
                        cachedTitleRect = null;
                        cachedSlotMetrics = null;
                    };

                    title.addEventListener('mouseenter', measureBarcodeMetrics, { passive: true });
                    window.addEventListener('resize', invalidateMetrics, { passive: true });
                    window.addEventListener('scroll', invalidateMetrics, { passive: true });

                    title.addEventListener('mousemove', function (e) {
                        lastClientX = e.clientX;
                        if (bcRaf !== null) return;
                        bcRaf = window.requestAnimationFrame(function () {
                            bcRaf = null;
                            if (!cachedTitleRect || !cachedSlotMetrics) measureBarcodeMetrics();
                            const relX = lastClientX - cachedTitleRect.left;
                            const clampedTagX = Math.max(64, Math.min(cachedTitleRect.width - 64, relX));

                            // PERF: Update posisi laser & badge lewat CSS var untuk GPU transform translate3d
                            title.style.setProperty('--bc-x', relX.toFixed(1) + 'px');
                            title.style.setProperty('--bc-tag-x', clampedTagX.toFixed(1) + 'px');

                            let nextActiveIdx = -1;
                            for (let i = 0; i < cachedSlotMetrics.length; i++) {
                                const m = cachedSlotMetrics[i];
                                if (Math.abs(lastClientX - m.center) < m.hitHalf) {
                                    nextActiveIdx = i;
                                    break;
                                }
                            }

                            if (nextActiveIdx !== activeSlotIdx) {
                                if (activeSlotIdx >= 0) slots[activeSlotIdx].classList.remove('is-active-scan');
                                if (nextActiveIdx >= 0) {
                                    slots[nextActiveIdx].classList.add('is-active-scan');
                                    if (scannerTag) {
                                        scannerTag.textContent = cachedSlotMetrics[nextActiveIdx].tag;
                                        scannerTag.classList.add('is-visible');
                                    }
                                } else if (scannerTag) {
                                    scannerTag.classList.remove('is-visible');
                                }
                                activeSlotIdx = nextActiveIdx;
                            }
                        });
                    }, { passive: true });

                    title.addEventListener('mouseleave', function () {
                        if (bcRaf !== null) {
                            window.cancelAnimationFrame(bcRaf);
                            bcRaf = null;
                        }
                        if (activeSlotIdx >= 0) {
                            slots[activeSlotIdx].classList.remove('is-active-scan');
                            activeSlotIdx = -1;
                        }
                        if (scannerTag) scannerTag.classList.remove('is-visible');
                        invalidateMetrics();
                    });
                }

                // Klik / tap pada judul AMANMART untuk memutar ulang animasi scan laser
                title.addEventListener('click', function () {
                    runBarcodeEntrance();
                });

                // Jalankan otomatis saat halaman dibuka
                window.setTimeout(runBarcodeEntrance, 180);
            })();

            // 2. Atmosphere Switcher (cache NodeList sekali di awal)
            const themeBtns = Array.prototype.slice.call(hero.querySelectorAll('.am-theme-btn'));
            themeBtns.forEach(function (btn) {
                btn.addEventListener('click', function () {
                    themeBtns.forEach(function (b) { b.classList.remove('active'); });
                    btn.classList.add('active');
                    const theme = btn.getAttribute('data-am-theme');
                    if (theme === 'gerai') { hero.removeAttribute('data-theme'); }
                    else { hero.setAttribute('data-theme', theme); }
                });
            });

            // 3. Hotspot Click Toggle (cache NodeList sekali di awal)
            const hotspots = Array.prototype.slice.call(hero.querySelectorAll('.am-hotspot'));
            hero.querySelectorAll('.am-pin').forEach(function (pin) {
                pin.addEventListener('click', function (e) {
                    e.stopPropagation();
                    const parent = pin.closest('.am-hotspot');
                    const wasOpen = parent.classList.contains('open');
                    hotspots.forEach(function (h) { h.classList.remove('open'); });
                    if (!wasOpen) parent.classList.add('open');
                });
            });

            hero.addEventListener('click', function () {
                if (hotspots.length) hotspots.forEach(function (h) { h.classList.remove('open'); });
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

            // 6. Ambient Light Dust Particles (Auto-stop total saat di luar viewport / tab tersembunyi)
            const canvas = hero.querySelector('#am-particles');
            const ctx = canvas ? canvas.getContext('2d') : null;
            if (canvas && ctx && !prefersReducedMotion) {
                let particles = [];
                let heroVisible = true;
                let particleRaf = null;
                let resizeTimer = null;
                let lastParticleTime = 0;

                function resizeCanvas() {
                    canvas.width = hero.offsetWidth;
                    canvas.height = hero.offsetHeight;
                }
                resizeCanvas();
                window.addEventListener('resize', function () {
                    if (resizeTimer) window.clearTimeout(resizeTimer);
                    resizeTimer = window.setTimeout(resizeCanvas, 160);
                }, { passive: true });

                const count = window.innerWidth <= 640 ? 12 : 22;
                for (let i = 0; i < count; i++) {
                    particles.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: Math.random() * 2 + 0.6, vx: (Math.random() - 0.5) * 0.25, vy: -Math.random() * 0.3 - 0.08, alpha: Math.random() * 0.45 + 0.15 });
                }

                function animateParticles(now) {
                    particleRaf = null;
                    if (!heroVisible || document.hidden) return;
                    particleRaf = window.requestAnimationFrame(animateParticles);
                    if (lastParticleTime && (now - lastParticleTime) < 31) return;
                    lastParticleTime = now;

                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    for (let i = 0; i < particles.length; i++) {
                        const p = particles[i];
                        p.x += p.vx; p.y += p.vy;
                        if (p.y < -10) p.y = canvas.height + 10;
                        if (p.x < -10) p.x = canvas.width + 10;
                        if (p.x > canvas.width + 10) p.x = -10;
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                        ctx.fillStyle = 'rgba(187, 247, 208, ' + p.alpha + ')';
                        ctx.fill();
                    }
                }

                function startParticles() {
                    if (particleRaf !== null || !heroVisible || document.hidden) return;
                    lastParticleTime = 0;
                    particleRaf = window.requestAnimationFrame(animateParticles);
                }

                function stopParticles() {
                    if (particleRaf !== null) {
                        window.cancelAnimationFrame(particleRaf);
                        particleRaf = null;
                    }
                }

                const syncHeroActive = function () {
                    const active = heroVisible && !document.hidden;
                    // PERF: Jeda animasi CSS floating produce & partikel canvas bersamaan saat Hero offscreen
                    hero.classList.toggle('is-offscreen', !active);
                    if (active) startParticles();
                    else stopParticles();
                };

                if ('IntersectionObserver' in window) {
                    const heroObs = new IntersectionObserver(function (entries) {
                        heroVisible = entries.some(function (en) { return en.isIntersecting; });
                        syncHeroActive();
                    }, { threshold: 0.01 });
                    heroObs.observe(hero);
                }

                document.addEventListener('visibilitychange', syncHeroActive);

                syncHeroActive();
            } else if ('IntersectionObserver' in window) {
                // PERF: Tetap jeda animasi CSS Hero saat offscreen walau partikel tidak aktif
                const heroCssObs = new IntersectionObserver(function (entries) {
                    const visible = entries.some(function (en) { return en.isIntersecting; });
                    hero.classList.toggle('is-offscreen', !visible);
                }, { threshold: 0.01 });
                heroCssObs.observe(hero);
            }
        })();
    </script>

    <!-- Data Konten Dinamis dari Dashboard Admin (/admin) -->
    <script>
        window.__AMANMART_CONTENT__ = <?= json_encode($siteContent, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE); ?>;
    </script>

    <!-- Script Section 2: Catalog Engine & Interactive Sections (defer agar tidak memblokir parsing HTML) -->
    <script src="config/app.js?v=<?= (int)@filemtime(__DIR__ . '/config/app.js'); ?>" defer></script>

    <!-- 3D Showcase Module: Rak & Tray Telur Segar 30 Butir pada Podium 3D Interaktif (Kategori Food) -->
    <script type="module" src="assets/js/food-3d.js?v=<?= (int)@filemtime(__DIR__ . '/assets/js/food-3d.js'); ?>"></script>

    <!-- 3D Showcase Module: Ayam Utuh Segar pada Podium 3D Interaktif (Kategori Fresh) -->
    <script type="module" src="assets/js/chicken-3d.js?v=<?= (int)@filemtime(__DIR__ . '/assets/js/chicken-3d.js'); ?>"></script>

    <!-- 3D Showcase Module: Trio Kemasan Snack Ritel pada Podium 3D Interaktif (Kategori Snack) -->
    <script type="module" src="assets/js/snack-3d.js?v=<?= (int)@filemtime(__DIR__ . '/assets/js/snack-3d.js'); ?>"></script>

    <!-- 3D Showcase Module: Trio Peralatan Kebersihan pada Podium 3D Interaktif (Kategori Household) -->
    <script type="module" src="assets/js/household-3d.js?v=<?= (int)@filemtime(__DIR__ . '/assets/js/household-3d.js'); ?>"></script>
</body>
</html>
