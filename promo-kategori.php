<?php
require_once __DIR__ . '/config/content-store.php';

$siteContent   = amanmart_load_content();
$promo_data    = $siteContent['promo_pages'] ?? amanmart_default_content()['promo_pages'];
$countdownData = $siteContent['countdown'] ?? amanmart_default_content()['countdown'];

// Tangkap parameter kategori dari link halaman sebelumnya (contoh: ?kategori=fresh)
$kategori_param = isset($_GET['kategori']) ? strtolower(trim((string)$_GET['kategori'])) : 'semua';
if (!isset($promo_data[$kategori_param])) {
    $kategori_param = isset($promo_data['semua']) ? 'semua' : (string)array_key_first($promo_data);
}

$current_promo     = $promo_data[$kategori_param];
$wa_number         = "628122535888";
$isLeftFullMailer  = ($current_promo['flyer_mode'] ?? 'card') === 'poster';
$isRightFullMailer = ($current_promo['banner_mode'] ?? 'overlay') === 'poster';
$promoItems        = is_array($current_promo['items'] ?? null) ? $current_promo['items'] : [];
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Amanmart - <?= htmlspecialchars((string)$current_promo['badge'], ENT_QUOTES, 'UTF-8'); ?></title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,700;1,800;1,900&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="assets/css/style.css?v=<?= (int)@filemtime(__DIR__ . '/assets/css/style.css'); ?>">
</head>
<body data-wa="<?= htmlspecialchars($wa_number, ENT_QUOTES, 'UTF-8'); ?>" data-kategori="<?= htmlspecialchars($kategori_param, ENT_QUOTES, 'UTF-8'); ?>">

    <!-- Sticky/Fixed Navbar (Sama dengan halaman utama) -->
    <nav class="navbar navbar-light" id="mainNavbar">
        <a href="index.php#home" class="logo">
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
            <li><a href="index.php#home">Home</a></li>
            <li><a href="index.php#katalog">Katalog</a></li>
            <li><a href="index.php#about">About</a></li>
            <li><a href="index.php#article">Article</a></li>
            <li><a href="https://wa.me/628122535888" target="_blank" rel="noopener noreferrer" class="btn-contact">Contact Us!</a></li>
        </ul>
    </nav>

    <!-- Breadcrumb & Filter Quick Switcher antar Page -->
    <div class="sub-nav-bar">
        <div class="container sub-nav-inner">
            <a href="index.php#home" class="back-link">&larr; Kembali ke Promo</a>
            <div class="category-pills" role="navigation" aria-label="Pilih Promo Kategori">
                <?php foreach ($promo_data as $slug => $pInfo): ?>
                <a href="promo-kategori.php?kategori=<?= htmlspecialchars(urlencode((string)$slug), ENT_QUOTES, 'UTF-8'); ?>" class="cat-pill <?= $kategori_param === $slug ? 'active' : ''; ?>">
                    <?= htmlspecialchars((string)($pInfo['label'] ?? ucfirst((string)$slug)), ENT_QUOTES, 'UTF-8'); ?>
                </a>
                <?php endforeach; ?>
            </div>
        </div>
    </div>

    <!-- Main Promo Section (Struktur Tetap Utuh, Terintegrasi Penuh dengan Admin Studio) -->
    <main class="promo-page-main">
        <div class="container">
            <section class="promo-split-layout" aria-label="Detail Promo Kategori">

                <!-- KOLOM KIRI: Poster Mailer / Flyer Promo Vertikal -->
                <div class="flyer-poster-card<?= $isLeftFullMailer ? ' is-full-mailer' : ''; ?>" id="flyerCard" role="button" tabindex="0" title="Klik untuk memperbesar mailer promo">
                    <?php if ($isLeftFullMailer): ?>
                        <img id="flyerPosterImg" class="flyer-full-mailer-img" src="<?= htmlspecialchars((string)$current_promo['flyer_img'], ENT_QUOTES, 'UTF-8'); ?>" alt="<?= htmlspecialchars((string)$current_promo['badge'], ENT_QUOTES, 'UTF-8'); ?> - Mailer Promo Amanmart" decoding="async" fetchpriority="high">
                        <span class="flyer-period-tag flyer-mailer-float-tag"><?= htmlspecialchars((string)$current_promo['periode'], ENT_QUOTES, 'UTF-8'); ?></span>
                        <button type="button" class="btn-zoom-flyer" id="zoomFlyerBtn">
                            Perbesar Mailer &#128269;
                        </button>
                    <?php else: ?>
                        <div class="flyer-top-bar">
                            <span class="flyer-brand-mini">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                                    <circle cx="9" cy="21" r="1"></circle>
                                    <circle cx="20" cy="21" r="1"></circle>
                                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                                </svg>
                                Amanmart
                            </span>
                            <span class="flyer-period-tag"><?= htmlspecialchars((string)$current_promo['periode'], ENT_QUOTES, 'UTF-8'); ?></span>
                        </div>

                        <div class="flyer-hero-strip">
                            <div>
                                <span class="flyer-kicker"><?= htmlspecialchars((string)$current_promo['badge'], ENT_QUOTES, 'UTF-8'); ?></span>
                                <h2 class="flyer-big-title">PROMO HEBOH!</h2>
                            </div>
                            <div class="discount-burst">
                                <small>DISCOUNT UP TO</small>
                                <strong><?= htmlspecialchars((string)($current_promo['discount_text'] ?? '50%'), ENT_QUOTES, 'UTF-8'); ?></strong>
                            </div>
                        </div>

                        <!-- Preview Katalog Item di dalam Flyer -->
                        <div class="flyer-items-grid">
                            <?php foreach ($promoItems as $prod): ?>
                            <div class="flyer-mini-item">
                                <span class="mini-disc"><?= htmlspecialchars((string)($prod['disc'] ?? ''), ENT_QUOTES, 'UTF-8'); ?></span>
                                <div class="mini-item-name"><?= htmlspecialchars((string)($prod['name'] ?? ''), ENT_QUOTES, 'UTF-8'); ?></div>
                                <div class="mini-item-price"><?= htmlspecialchars((string)($prod['price'] ?? ''), ENT_QUOTES, 'UTF-8'); ?></div>
                            </div>
                            <?php endforeach; ?>
                        </div>

                        <div class="flyer-photo-footer">
                            <img id="flyerPosterImg" src="<?= htmlspecialchars((string)$current_promo['flyer_img'], ENT_QUOTES, 'UTF-8'); ?>" alt="Poster Flyer Promo Amanmart" decoding="async" fetchpriority="high">
                            <button type="button" class="btn-zoom-flyer" id="zoomFlyerBtn">
                                Perbesar Flyer &#128269;
                            </button>
                        </div>
                    <?php endif; ?>
                </div>

                <!-- KOLOM KANAN: Kotak Mailer/Headline Banner + CTA + Countdown -->
                <div class="promo-right-column">

                    <!-- Kotak Kecil Kanan Atas: Gambar Mailer Promo atau Headline Banner -->
                    <div class="headline-banner-card<?= $isRightFullMailer ? ' is-full-mailer' : ''; ?>" id="headlineBannerCard"<?= $isRightFullMailer ? ' role="button" tabindex="0" title="Klik untuk memperbesar gambar mailer promo"' : ''; ?>>
                        <img id="headlineBannerImg" src="<?= htmlspecialchars((string)$current_promo['banner_img'], ENT_QUOTES, 'UTF-8'); ?>" alt="<?= htmlspecialchars((string)$current_promo['headline'], ENT_QUOTES, 'UTF-8'); ?>" decoding="async">
                        <?php if ($isRightFullMailer): ?>
                            <button type="button" class="btn-zoom-flyer btn-zoom-banner" id="zoomBannerBtn">
                                Perbesar &#128269;
                            </button>
                        <?php else: ?>
                            <div class="headline-banner-overlay">
                                <span class="banner-chip"><?= htmlspecialchars((string)$current_promo['badge'], ENT_QUOTES, 'UTF-8'); ?></span>
                                <h2 class="banner-headline-text"><?= htmlspecialchars((string)$current_promo['headline'], ENT_QUOTES, 'UTF-8'); ?></h2>
                                <p class="banner-sub-text"><?= htmlspecialchars((string)$current_promo['subheadline'], ENT_QUOTES, 'UTF-8'); ?></p>
                                <span class="banner-date-pill"><?= htmlspecialchars((string)$current_promo['periode'], ENT_QUOTES, 'UTF-8'); ?></span>
                            </div>
                        <?php endif; ?>
                    </div>

                    <!-- Area Ajakan & Countdown (Bawah) -->
                    <div class="promo-action-block">
                        <h1 class="ambil-promo-title"><?= htmlspecialchars((string)($current_promo['cta_heading'] ?? 'AMBIL PROMO NYA!!!'), ENT_QUOTES, 'UTF-8'); ?></h1>
                        <p class="berlaku-text"><?= htmlspecialchars((string)$current_promo['periode'], ENT_QUOTES, 'UTF-8'); ?></p>

                        <!-- Link menuju halaman katalog produk promo -->
                        <a href="<?= htmlspecialchars((string)$current_promo['target_link'], ENT_QUOTES, 'UTF-8'); ?>" id="claimDiscountLink" class="btn-dapatkan-diskon">
                            <?= htmlspecialchars((string)$current_promo['cta_text'], ENT_QUOTES, 'UTF-8'); ?>
                        </a>

                        <!-- Countdown Timer: Hari : Jam : Menit (Tersinkronisasi dengan Admin Studio) -->
                        <div class="countdown-wrapper" aria-label="Sisa Waktu Promo">
                            <div class="time-group">
                                <div class="time-box" id="timerDays"><?= str_pad((string)(int)($countdownData['days'] ?? 1), 2, '0', STR_PAD_LEFT); ?></div>
                                <span class="time-caption">Hari</span>
                            </div>
                            <span class="time-sep">:</span>
                            <div class="time-group">
                                <div class="time-box" id="timerHours"><?= str_pad((string)(int)($countdownData['hours'] ?? 15), 2, '0', STR_PAD_LEFT); ?></div>
                                <span class="time-caption">Jam</span>
                            </div>
                            <span class="time-sep">:</span>
                            <div class="time-group">
                                <div class="time-box" id="timerMinutes"><?= str_pad((string)(int)($countdownData['minutes'] ?? 30), 2, '0', STR_PAD_LEFT); ?></div>
                                <span class="time-caption">Menit</span>
                            </div>
                        </div>
                    </div>

                </div>
            </section>
        </div>
    </main>

    <!-- Lightbox Modal untuk Perbesar Flyer / Mailer Promo -->
    <div id="flyerLightbox" class="lightbox-backdrop" role="dialog" aria-modal="true" aria-label="Tampilan Penuh Flyer Promo" hidden>
        <div class="lightbox-box">
            <button type="button" id="closeLightboxBtn" class="lightbox-close" aria-label="Tutup">&times;</button>
            <div class="lightbox-header">
                <h3 id="lightboxTitle"><?= htmlspecialchars((string)$current_promo['badge'], ENT_QUOTES, 'UTF-8'); ?> — <?= htmlspecialchars((string)$current_promo['periode'], ENT_QUOTES, 'UTF-8'); ?></h3>
            </div>
            <div class="lightbox-content<?= empty($promoItems) ? ' is-poster-only' : ''; ?>" id="lightboxContent">
                <img id="lightboxImg" src="<?= htmlspecialchars((string)$current_promo['flyer_img'], ENT_QUOTES, 'UTF-8'); ?>" alt="Full Mailer Promo" loading="lazy" decoding="async">
                <?php if (!empty($promoItems)): ?>
                <div class="lightbox-list" id="lightboxList">
                    <h4>Daftar Produk Promo Kategori Ini:</h4>
                    <ul>
                        <?php foreach ($promoItems as $prod): ?>
                        <li>
                            <span><?= htmlspecialchars((string)($prod['name'] ?? ''), ENT_QUOTES, 'UTF-8'); ?> (<strong><?= htmlspecialchars((string)($prod['disc'] ?? ''), ENT_QUOTES, 'UTF-8'); ?></strong>)</span>
                            <span class="lb-price"><?= htmlspecialchars((string)($prod['price'] ?? ''), ENT_QUOTES, 'UTF-8'); ?></span>
                        </li>
                        <?php endforeach; ?>
                    </ul>
                    <a href="<?= htmlspecialchars((string)$current_promo['target_link'], ENT_QUOTES, 'UTF-8'); ?>" class="btn-dapatkan-diskon full">
                        Lihat Semua Produk Promo &rarr;
                    </a>
                </div>
                <?php endif; ?>
            </div>
        </div>
    </div>

    <!-- Script Navbar (Sama dengan halaman utama) -->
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
                // PERF: Throttle listener scroll navbar via rAF + cek perubahan state
                let navScrollRaf = null;
                let wasScrolled = false;
                const applyScroll = () => {
                    navScrollRaf = null;
                    const scrolled = window.scrollY > 40;
                    if (scrolled !== wasScrolled) {
                        wasScrolled = scrolled;
                        navbar.classList.toggle('scrolled', scrolled);
                    }
                };
                window.addEventListener('scroll', () => {
                    if (navScrollRaf === null) navScrollRaf = window.requestAnimationFrame(applyScroll);
                }, { passive: true });
                applyScroll();
            }
        })();
    </script>

    <!-- Data Konten Dinamis dari Dashboard Admin (/admin) -->
    <script>
        window.__AMANMART_CONTENT__ = <?= json_encode($siteContent, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE); ?>;
    </script>

    <script src="config/app.js?v=<?= (int)@filemtime(__DIR__ . '/config/app.js'); ?>" defer></script>
</body>
</html>
