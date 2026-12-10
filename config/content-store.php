<?php
/**
 * Amanmart Content Store (JSON File Persistence + Safe Fallbacks)
 * Mengelola data dinamis untuk:
 * 1. Explore Katalog Kami (catalog)
 * 2. Promo Utama Banner Slider (promo_slides) & Countdown (countdown)
 * 3. Kategori Unggulan (categories)
 */

define('AMANMART_DATA_DIR', dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data');
define('AMANMART_CONTENT_FILE', AMANMART_DATA_DIR . DIRECTORY_SEPARATOR . 'site_content.json');

/**
 * Mengembalikan data default persis seperti desain awal website.
 */
function amanmart_default_content(): array
{
    return [
        'catalog' => [
            [
                'id' => 'item-1',
                'featured' => false,
                'title' => 'Kategori Makanan Ringan & Instan',
                'image' => 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=800&q=80',
                'description' => 'Pilihan aneka camilan renyah favorit keluarga, keripik kentang & singkong, biskuit manis, wafer lezat, dan aneka mie instan komplit untuk melengkapi momen santai Anda.',
                'tags' => ['Keripik Kentang', 'Mie Instan', 'Biskuit & Wafer', 'Camilan Tradisional']
            ],
            [
                'id' => 'item-2',
                'featured' => true,
                'title' => 'Bahan Makanan & Produk Segar',
                'image' => 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
                'description' => 'Sayuran hijau panen harian, buah-buahan segar lokal & impor, daging ayam segar higienis, telur ayam pilihan, serta beras dan bumbu dapur lengkap dengan mutu terjaga setiap hari.',
                'tags' => ['Sayur Segar Harian', 'Buah Segar Pilihan', 'Beras Premium', 'Minyak & Bumbu Dapur', 'Telur Ayam Segar']
            ],
            [
                'id' => 'item-3',
                'featured' => false,
                'title' => 'Kebutuhan Rumah Tangga & Harian',
                'image' => 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=800&q=80',
                'description' => 'Peralatan kebersihan rumah tangga, deterjen pakaian harum, cairan pencuci piring, pembersih lantai, sabun mandi, sampo, dan tisu dapur berkualitas dengan harga hemat.',
                'tags' => ['Deterjen & Pewangi', 'Sabun & Perawatan Tubuh', 'Pembersih Lantai', 'Tisu Wajah & Dapur']
            ],
            [
                'id' => 'item-4',
                'featured' => false,
                'title' => 'Susu, Kopi & Minuman Keluarga',
                'image' => 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
                'description' => 'Susu UHT full cream dan aneka rasa bergizi, kopi bubuk pilihan, teh celup wangi, madu murni, serta sereal sarapan sehat untuk keluarga tercinta.',
                'tags' => ['Susu UHT Keluarga', 'Kopi Pilihan', 'Teh Celup Aromatik', 'Air Mineral Galon']
            ]
        ],
        'promo_slides' => [
            [
                'id' => 'slide-1',
                'title' => 'BELANJA HEMAT<br>DI AMANMART!',
                'subtitle' => 'Diskon harian untuk kebutuhan pokok & produk segar pilihan.',
                'image' => 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=750&q=80',
                'badge' => 'Promo Utama',
                'cta_text' => 'Lihat Promo!',
                'cta_link' => 'promo-kategori.php',
                'products' => ['Beras Premium 5kg', 'Minyak Goreng 2L', 'Sayur Segar', 'Paket Sembako']
            ],
            [
                'id' => 'slide-2',
                'title' => 'FRESH MARKET<br>PANEN SETIAP PAGI!',
                'subtitle' => 'Sayuran hijau, buah lokal & impor langsung segar setiap hari.',
                'image' => 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=750&q=80',
                'badge' => 'Fresh Promo',
                'cta_text' => 'Lihat Promo!',
                'cta_link' => 'promo-kategori.php?kategori=fresh',
                'products' => ['Apel Fuji', 'Jeruk Sunkist', 'Brokoli Segar', 'Wortel Organik']
            ],
            [
                'id' => 'slide-3',
                'title' => 'PESTA SNACK &<br>MINUMAN SERU!',
                'subtitle' => 'Beli 2 lebih hemat untuk berbagai keripik & camilan favorit.',
                'image' => 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=750&q=80',
                'badge' => 'Snack Fair',
                'cta_text' => 'Lihat Promo!',
                'cta_link' => 'promo-kategori.php?kategori=snack',
                'products' => ['Keripik Kentang', 'Biskuit Cokelat', 'Mie Instan', 'Minuman Dingin']
            ],
            [
                'id' => 'slide-4',
                'title' => 'BERSIH HEMAT<br>KEBUTUHAN RUMAH!',
                'subtitle' => 'Potongan spesial deterjen, sabun cair & perlengkapan rumah tangga.',
                'image' => 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=750&q=80',
                'badge' => 'Household Deal',
                'cta_text' => 'Lihat Promo!',
                'cta_link' => 'promo-kategori.php?kategori=household',
                'products' => ['Deterjen Cair', 'Sabun Mandi', 'Tisu Dapur', 'Pembersih Lantai']
            ]
        ],
        'countdown' => [
            'title' => 'AMBIL PROMO NYA!!!',
            'subtitle' => 'DAPATKAN DISKONYA!!',
            'cta_text' => 'COBA SEKARANG',
            'cta_link' => 'promo-kategori.php',
            'days' => 1,
            'hours' => 15,
            'minutes' => 30,
            'end_datetime' => ''
        ],
        'categories' => [
            [
                'id' => 'cat-food',
                'key' => 'food',
                'name' => 'Food',
                'subtitle' => 'Makanan & Bahan Pokok',
                'theme' => 'theme-green',
                'badge' => 'Kategori Food',
                'modal_title' => 'Food — Makanan & Bahan Pokok',
                'image' => 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
                'description' => 'Ketersediaan lengkap beras pilihan, minyak goreng, gula pasir, tepung, mie instan, bumbu dapur, hingga makanan siap masak untuk stok harian keluarga Anda.',
                'products' => ['Beras Pulen 5kg', 'Minyak Goreng', 'Mie Instan Aneka Rasa', 'Bumbu Dapur & Saus', 'Sarden & Makanan Kaleng']
            ],
            [
                'id' => 'cat-fresh',
                'key' => 'fresh',
                'name' => 'Fresh',
                'subtitle' => 'Bahan Segar Pilihan',
                'theme' => 'theme-emerald',
                'badge' => 'Kategori Fresh',
                'modal_title' => 'Fresh — Bahan Segar Pilihan',
                'image' => 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=600&q=80',
                'description' => 'Produk segar yang dikurasi setiap pagi: sayuran hijau, buah-buahan segar, telur ayam omega, daging ayam segar, serta produk olahan dingin.',
                'products' => ['Sayur Mayur Segar', 'Buah Potong & Utuh', 'Telur Ayam Negeri', 'Daging Ayam Segar', 'Susu & Yogurt']
            ],
            [
                'id' => 'cat-snack',
                'key' => 'snack',
                'name' => 'Snack',
                'subtitle' => 'Camilan & Makanan Ringan',
                'theme' => 'theme-orange',
                'badge' => 'Kategori Snack',
                'modal_title' => 'Snack — Camilan & Makanan Ringan',
                'image' => 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=600&q=80',
                'description' => 'Beragam pilihan keripik kentang, biskuit renyah, wafer, cokelat, kacang-kacangan, dan minuman ringan penyegar suasana.',
                'products' => ['Keripik Kentang & Singkong', 'Biskuit & Wafer', 'Cokelat & Permen', 'Kacang Panggang', 'Minuman Kemasan']
            ],
            [
                'id' => 'cat-household',
                'key' => 'household',
                'name' => 'Household',
                'subtitle' => 'Kebutuhan Rumah Tangga',
                'theme' => 'theme-teal',
                'badge' => 'Kategori Household',
                'modal_title' => 'Household — Kebutuhan Rumah Tangga',
                'image' => 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80',
                'description' => 'Solusi lengkap kebersihan rumah dan perawatan diri mulai dari deterjen pakaian, pewangi, sabun cuci piring, tisu, hingga perlengkapan mandi.',
                'products' => ['Deterjen & Softener', 'Sabun Cuci Piring', 'Pembersih Lantai & Kaca', 'Tisu Wajah & Toilet', 'Sabun & Sampo']
            ]
        ]
    ];
}

/**
 * Sanitasi array string (tags / products).
 */
function amanmart_sanitize_string_list($list): array
{
    if (!is_array($list)) {
        return [];
    }
    $clean = [];
    foreach ($list as $entry) {
        $val = trim((string)$entry);
        if ($val !== '') {
            $clean[] = $val;
        }
    }
    return $clean;
}

/**
 * Sanitasi headline promo yang hanya mengizinkan tag <br>.
 */
function amanmart_sanitize_headline(string $text): string
{
    $normalized = str_replace(["\r\n", "\r", "\n"], '<br>', $text);
    $normalized = preg_replace('/<\s*br\s*\/?\s*>/i', '[[BR]]', $normalized);
    $stripped = strip_tags((string)$normalized);
    return str_replace('[[BR]]', '<br>', trim($stripped));
}

/**
 * Normalisasi seluruh struktur data konten agar tidak pernah rusak/null.
 */
function amanmart_normalize_content($raw): array
{
    $defaults = amanmart_default_content();
    if (!is_array($raw)) {
        return $defaults;
    }

    // 1. Catalog items
    $catalog = [];
    if (isset($raw['catalog']) && is_array($raw['catalog'])) {
        foreach ($raw['catalog'] as $idx => $item) {
            if (!is_array($item)) {
                continue;
            }
            $title = trim((string)($item['title'] ?? ''));
            if ($title === '') {
                continue;
            }
            $catalog[] = [
                'id' => trim((string)($item['id'] ?? ('item-' . ($idx + 1)))) ?: ('item-' . ($idx + 1)),
                'featured' => !empty($item['featured']),
                'title' => $title,
                'image' => trim((string)($item['image'] ?? '')),
                'description' => trim((string)($item['description'] ?? '')),
                'tags' => amanmart_sanitize_string_list($item['tags'] ?? [])
            ];
        }
    } else {
        $catalog = $defaults['catalog'];
    }

    // 2. Promo slides
    $promoSlides = [];
    if (isset($raw['promo_slides']) && is_array($raw['promo_slides'])) {
        foreach ($raw['promo_slides'] as $idx => $slide) {
            if (!is_array($slide)) {
                continue;
            }
            $title = amanmart_sanitize_headline((string)($slide['title'] ?? ''));
            if ($title === '') {
                continue;
            }
            $promoSlides[] = [
                'id' => trim((string)($slide['id'] ?? ('slide-' . ($idx + 1)))) ?: ('slide-' . ($idx + 1)),
                'title' => $title,
                'subtitle' => trim((string)($slide['subtitle'] ?? '')),
                'image' => trim((string)($slide['image'] ?? '')),
                'badge' => trim((string)($slide['badge'] ?? 'Promo Amanmart')) ?: 'Promo Amanmart',
                'cta_text' => trim((string)($slide['cta_text'] ?? 'Lihat Promo!')) ?: 'Lihat Promo!',
                'cta_link' => trim((string)($slide['cta_link'] ?? 'promo-kategori.php')) ?: 'promo-kategori.php',
                'products' => amanmart_sanitize_string_list($slide['products'] ?? [])
            ];
        }
    } else {
        $promoSlides = $defaults['promo_slides'];
    }

    // 3. Countdown
    $rawCd = isset($raw['countdown']) && is_array($raw['countdown']) ? $raw['countdown'] : [];
    $defCd = $defaults['countdown'];
    $countdown = [
        'title' => trim((string)($rawCd['title'] ?? $defCd['title'])) ?: $defCd['title'],
        'subtitle' => trim((string)($rawCd['subtitle'] ?? $defCd['subtitle'])) ?: $defCd['subtitle'],
        'cta_text' => trim((string)($rawCd['cta_text'] ?? $defCd['cta_text'])) ?: $defCd['cta_text'],
        'cta_link' => trim((string)($rawCd['cta_link'] ?? $defCd['cta_link'])) ?: $defCd['cta_link'],
        'days' => max(0, min(99, (int)($rawCd['days'] ?? $defCd['days']))),
        'hours' => max(0, min(23, (int)($rawCd['hours'] ?? $defCd['hours']))),
        'minutes' => max(0, min(59, (int)($rawCd['minutes'] ?? $defCd['minutes']))),
        'end_datetime' => trim((string)($rawCd['end_datetime'] ?? ''))
    ];

    // 4. Kategori Unggulan
    $allowedThemes = ['theme-green', 'theme-emerald', 'theme-orange', 'theme-teal'];
    $categories = [];
    if (isset($raw['categories']) && is_array($raw['categories'])) {
        foreach ($raw['categories'] as $idx => $cat) {
            if (!is_array($cat)) {
                continue;
            }
            $name = trim((string)($cat['name'] ?? ''));
            if ($name === '') {
                continue;
            }
            $rawKey = strtolower(trim((string)($cat['key'] ?? $name)));
            $safeKey = preg_replace('/[^a-z0-9_-]/', '-', $rawKey);
            $safeKey = trim((string)$safeKey, '-');
            if ($safeKey === '') {
                $safeKey = 'cat-' . ($idx + 1);
            }
            $theme = (string)($cat['theme'] ?? 'theme-green');
            if (!in_array($theme, $allowedThemes, true)) {
                $theme = 'theme-green';
            }
            $subtitle = trim((string)($cat['subtitle'] ?? ''));
            $modalTitle = trim((string)($cat['modal_title'] ?? ''));
            if ($modalTitle === '') {
                $modalTitle = $subtitle !== '' ? ($name . ' — ' . $subtitle) : $name;
            }
            $categories[] = [
                'id' => trim((string)($cat['id'] ?? ('cat-' . $safeKey))) ?: ('cat-' . $safeKey),
                'key' => $safeKey,
                'name' => $name,
                'subtitle' => $subtitle,
                'theme' => $theme,
                'badge' => trim((string)($cat['badge'] ?? ('Kategori ' . $name))) ?: ('Kategori ' . $name),
                'modal_title' => $modalTitle,
                'image' => trim((string)($cat['image'] ?? '')),
                'description' => trim((string)($cat['description'] ?? '')),
                'products' => amanmart_sanitize_string_list($cat['products'] ?? [])
            ];
        }
    } else {
        $categories = $defaults['categories'];
    }

    return [
        'catalog' => $catalog,
        'promo_slides' => $promoSlides,
        'countdown' => $countdown,
        'categories' => $categories
    ];
}

/**
 * Muat data konten dari JSON store dengan fallback aman.
 */
function amanmart_load_content(): array
{
    if (!is_file(AMANMART_CONTENT_FILE)) {
        return amanmart_default_content();
    }

    $rawJson = @file_get_contents(AMANMART_CONTENT_FILE);
    if (!is_string($rawJson) || trim($rawJson) === '') {
        return amanmart_default_content();
    }

    $decoded = json_decode($rawJson, true);
    if (json_last_error() !== JSON_ERROR_NONE || !is_array($decoded)) {
        return amanmart_default_content();
    }

    return amanmart_normalize_content($decoded);
}

/**
 * Simpan data konten secara atomik ke data/site_content.json.
 */
function amanmart_save_content(array $data): array
{
    $normalized = amanmart_normalize_content($data);

    if (!is_dir(AMANMART_DATA_DIR)) {
        if (!@mkdir(AMANMART_DATA_DIR, 0755, true) && !is_dir(AMANMART_DATA_DIR)) {
            return ['success' => false, 'message' => 'Gagal membuat folder penyimpanan data.'];
        }
    }

    $encoded = json_encode($normalized, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if ($encoded === false) {
        return ['success' => false, 'message' => 'Gagal mengenkode data ke format JSON.'];
    }

    $written = @file_put_contents(AMANMART_CONTENT_FILE, $encoded, LOCK_EX);
    if ($written === false) {
        return ['success' => false, 'message' => 'Gagal menulis ke file penyimpanan data/site_content.json.'];
    }

    return [
        'success' => true,
        'message' => 'Perubahan berhasil disimpan.',
        'data' => $normalized
    ];
}
