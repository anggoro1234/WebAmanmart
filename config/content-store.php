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
        ],
        'promo_pages' => [
            'semua' => [
                'key'           => 'semua',
                'label'         => 'Semua Promo',
                'badge'         => 'PROMO BULAN BELANJA',
                'headline'      => 'BULAN BELANJA!',
                'subheadline'   => 'Diskon hingga 50% untuk kebutuhan harian keluarga',
                'periode'       => 'Berlaku hingga 1-30',
                'discount_text' => '50%',
                'cta_heading'   => 'AMBIL PROMO NYA!!!',
                'cta_text'      => 'DAPATKAN DISKONYA!!',
                'target_link'   => 'katalog-promo.php?kategori=semua',
                'flyer_img'     => 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=85',
                'flyer_mode'    => 'card',
                'banner_img'    => 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=900&q=85',
                'banner_mode'   => 'overlay',
                'items'         => [
                    ['name' => 'Minyak Goreng 2L', 'price' => 'Rp 32.500', 'disc' => '-30%'],
                    ['name' => 'Beras Premium 5kg', 'price' => 'Rp 64.900', 'disc' => '-25%'],
                    ['name' => 'Mie Instan Paket 5', 'price' => 'Rp 13.500', 'disc' => '-20%'],
                    ['name' => 'Buah & Sayur Segar', 'price' => 'Mulai Rp 8.000', 'disc' => 'UP TO 50%'],
                ]
            ],
            'food' => [
                'key'           => 'food',
                'label'         => 'Food',
                'badge'         => 'PROMO KATEGORI FOOD',
                'headline'      => 'HEMAT SEMBAKO & FOOD!',
                'subheadline'   => 'Stok bahan pokok & bumbu dapur lebih hemat sebulan penuh',
                'periode'       => 'Berlaku hingga 1-30',
                'discount_text' => '50%',
                'cta_heading'   => 'AMBIL PROMO NYA!!!',
                'cta_text'      => 'DAPATKAN DISKONYA!!',
                'target_link'   => 'katalog-promo.php?kategori=food',
                'flyer_img'     => 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=85',
                'flyer_mode'    => 'card',
                'banner_img'    => 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=85',
                'banner_mode'   => 'overlay',
                'items'         => [
                    ['name' => 'Beras Pulen 5kg', 'price' => 'Rp 64.900', 'disc' => '-20%'],
                    ['name' => 'Minyak Goreng Pouch', 'price' => 'Rp 32.500', 'disc' => '-30%'],
                    ['name' => 'Gula Pasir 1kg', 'price' => 'Rp 16.500', 'disc' => '-15%'],
                    ['name' => 'Sarden & Makanan Kaleng', 'price' => 'Rp 9.900', 'disc' => '-25%'],
                ]
            ],
            'fresh' => [
                'key'           => 'fresh',
                'label'         => 'Fresh',
                'badge'         => 'PROMO KATEGORI FRESH',
                'headline'      => 'PANEN SEGAR SETIAP HARI!',
                'subheadline'   => 'Sayuran hijau, buah segar & protein pilihan langsung dari supplier',
                'periode'       => 'Berlaku hingga 1-30',
                'discount_text' => '50%',
                'cta_heading'   => 'AMBIL PROMO NYA!!!',
                'cta_text'      => 'DAPATKAN DISKONYA!!',
                'target_link'   => 'katalog-promo.php?kategori=fresh',
                'flyer_img'     => 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=85',
                'flyer_mode'    => 'card',
                'banner_img'    => 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85',
                'banner_mode'   => 'overlay',
                'items'         => [
                    ['name' => 'Apel Fuji & Jeruk', 'price' => 'Rp 24.000/kg', 'disc' => '-30%'],
                    ['name' => 'Paket Sayur Sop & Tumis', 'price' => 'Rp 11.500', 'disc' => '-25%'],
                    ['name' => 'Telur Ayam Negeri 1kg', 'price' => 'Rp 26.800', 'disc' => '-15%'],
                    ['name' => 'Dada Ayam Fillet 500g', 'price' => 'Rp 23.500', 'disc' => '-20%'],
                ]
            ],
            'snack' => [
                'key'           => 'snack',
                'label'         => 'Snack',
                'badge'         => 'PROMO KATEGORI SNACK',
                'headline'      => 'PESTA CAMILAN SERU!',
                'subheadline'   => 'Beli 2 lebih hemat untuk keripik, biskuit & minuman favorit',
                'periode'       => 'Berlaku hingga 1-30',
                'discount_text' => '50%',
                'cta_heading'   => 'AMBIL PROMO NYA!!!',
                'cta_text'      => 'DAPATKAN DISKONYA!!',
                'target_link'   => 'katalog-promo.php?kategori=snack',
                'flyer_img'     => 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=900&q=85',
                'flyer_mode'    => 'card',
                'banner_img'    => 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=900&q=85',
                'banner_mode'   => 'overlay',
                'items'         => [
                    ['name' => 'Keripik Kentang Family', 'price' => 'Rp 14.900', 'disc' => '-35%'],
                    ['name' => 'Biskuit Cokelat Kaleng', 'price' => 'Rp 28.000', 'disc' => '-25%'],
                    ['name' => 'Wafer & Kue Kering', 'price' => 'Rp 10.500', 'disc' => '-20%'],
                    ['name' => 'Minuman Teh & Jus 1L', 'price' => 'Rp 9.500', 'disc' => '-30%'],
                ]
            ],
            'household' => [
                'key'           => 'household',
                'label'         => 'Household',
                'badge'         => 'PROMO HOUSEHOLD',
                'headline'      => 'RUMAH BERSIH HEMAT!',
                'subheadline'   => 'Diskon perlengkapan cuci, pembersih lantai & kebutuhan harian',
                'periode'       => 'Berlaku hingga 1-30',
                'discount_text' => '50%',
                'cta_heading'   => 'AMBIL PROMO NYA!!!',
                'cta_text'      => 'DAPATKAN DISKONYA!!',
                'target_link'   => 'katalog-promo.php?kategori=household',
                'flyer_img'     => 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=900&q=85',
                'flyer_mode'    => 'card',
                'banner_img'    => 'https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=900&q=85',
                'banner_mode'   => 'overlay',
                'items'         => [
                    ['name' => 'Deterjen Cair 1.6L', 'price' => 'Rp 29.900', 'disc' => '-35%'],
                    ['name' => 'Sabun Cuci Piring 750ml', 'price' => 'Rp 12.500', 'disc' => '-25%'],
                    ['name' => 'Tisu Wajah Paket 3', 'price' => 'Rp 19.900', 'disc' => '-30%'],
                    ['name' => 'Pembersih Lantai Karbol', 'price' => 'Rp 14.200', 'disc' => '-20%'],
                ]
            ]
        ],
        'articles' => [
            [
                'id'            => 'art-hero',
                'featured'      => true,
                'category'      => 'Produk Halal',
                'badge'         => 'SOROTAN UTAMA',
                'read_time'     => '5 Menit Membaca',
                'date'          => '10 Desember 2026',
                'title'         => 'Standar Segar & Halal Amanmart: Bagaimana Kurasi Harian Menjaga Kualitas Meja Makan Keluarga',
                'excerpt'       => 'Menelusuri perjalanan bahan pangan segar dari petani lokal dan pemasok bersertifikat halal hingga tiba di rak Amanmart setiap pagi dengan harga tetap bersahabat.',
                'author'        => 'Rian Hardiansyah',
                'author_role'   => 'Redaksi Amanmart',
                'author_avatar' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
                'image'         => 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=85',
                'body'          => [
                    'Menjaga kualitas kebutuhan pokok keluarga dimulai jauh sebelum pintu gerai dibuka pukul 07.00 WIB. Tim kurasi Amanmart memeriksa langsung kesegaran sayur hijau, buah musiman, telur, dan bahan pokok yang datang dari jaringan petani serta pemasok terpercaya.',
                    'Setiap produk pangan kemasan maupun segar melalui pengecekan label halal, tanggal kedaluwarsa, dan standar penyimpanan higienis agar konsumen bisa berbelanja dengan tenang tanpa rasa ragu.',
                    'Dengan rantai pasok yang ringkas dan kemitraan langsung bersama produsen lokal, Amanmart mampu menghadirkan bahan makanan segar bermutu tinggi dengan harga yang tetap ramah untuk anggaran bulanan keluarga.'
                ]
            ],
            [
                'id'            => 'art-1',
                'featured'      => false,
                'category'      => 'Tips Belanja',
                'badge'         => 'TIPS BELANJA HEMAT',
                'read_time'     => '4 min read',
                'date'          => '9 Des 2026',
                'title'         => '7 Strategi Cerdas Mengatur Belanja Bulanan Keluarga Agar Hemat Hingga 25%',
                'excerpt'       => 'Panduan praktis menyusun daftar belanja kebutuhan pokok, memanfaatkan jadwal promo pekanan, dan menyimpan bahan segar agar tahan lebih lama.',
                'author'        => 'Siti Rahma',
                'author_role'   => 'Editor Gaya Hidup',
                'author_avatar' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80',
                'image'         => 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=800&q=80',
                'body'          => [
                    'Mengatur anggaran belanja rumah tangga tidak harus mengorbankan kualitas nutrisi keluarga. Langkah pertama yang paling efektif adalah memisahkan daftar kebutuhan pokok bulanan dan bahan segar mingguan sebelum berangkat ke gerai.',
                    'Manfaatkan kalender promo pekanan Amanmart untuk menyetok komoditas tahan lama seperti beras, minyak goreng, deterjen, dan perlengkapan mandi saat potongan harga mencapai puncaknya.',
                    'Simpan sayuran hijau dalam wadah kedap udara beralas tisu dapur agar kesegarannya bertahan hingga satu minggu penuh dan mengurangi limbah makanan di rumah.'
                ]
            ],
            [
                'id'            => 'art-2',
                'featured'      => false,
                'category'      => 'Resep & Nutrisi',
                'badge'         => 'RESEP & NUTRISI',
                'read_time'     => '5 min read',
                'date'          => '8 Des 2026',
                'title'         => 'Ide Bekal Sehat 15 Menit dari Bahan Segar Pilihan untuk Anak dan Pekerja',
                'excerpt'       => 'Kombinasi sayuran renyah, protein halal, dan buah potong segar yang praktis disiapkan pagi hari tanpa ribet namun tetap kaya gizi.',
                'author'        => 'Dimas Pratama',
                'author_role'   => 'Kontributor Kuliner',
                'author_avatar' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
                'image'         => 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
                'body'          => [
                    'Menyiapkan bekal sehat di pagi yang sibuk menjadi jauh lebih mudah dengan teknik meal-prep sederhana di akhir pekan. Cuci dan potong brokoli, wortel, serta dada ayam fillet lalu simpan dalam porsi siap masak.',
                    'Cukup tumis ringan dengan bumbu dapur alami selama sepuluh menit, lalu lengkapi dengan potongan apel Fuji atau jeruk segar untuk asupan vitamin harian yang seimbang.',
                    'Semua bahan segar tersebut tersedia setiap pagi di rak Fresh Market Amanmart sehingga Anda tidak perlu lagi berpindah-pindah tempat belanja.'
                ]
            ],
            [
                'id'            => 'art-3',
                'featured'      => false,
                'category'      => 'UMKM Lokal',
                'badge'         => 'UMKM & KOMUNITAS',
                'read_time'     => '5 min read',
                'date'          => '7 Des 2026',
                'title'         => 'Mengangkat Produk UMKM Halal Lokal: Dari Dapur Rumahan ke Rak Retail Modern',
                'excerpt'       => 'Kisah inspiratif para pelaku usaha camilan tradisional dan bumbu lokal yang tumbuh bersama ekosistem kemitraan Amanmart.',
                'author'        => 'Amanda Putri',
                'author_role'   => 'Analis UMKM',
                'author_avatar' => 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=100&q=80',
                'image'         => 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=800&q=80',
                'body'          => [
                    'Produk camilan rumahan, keripik singkong renyah, hingga sambal khas daerah memiliki cita rasa autentik yang sangat digemari keluarga Indonesia. Tantangan terbesarnya kerap terletak pada kemasan dan akses distribusi.',
                    'Melalui program kurasi UMKM lokal Amanmart, para perajin pangan dibantu untuk memenuhi standar kemasan higienis dan sertifikasi halal sehingga mampu bersaing sejajar dengan merek nasional.',
                    'Setiap pembelian produk UMKM di Amanmart turut menggerakkan roda perekonomian warga sekitar secara berkelanjutan.'
                ]
            ],
            [
                'id'            => 'art-4',
                'featured'      => false,
                'category'      => 'Gaya Hidup',
                'badge'         => 'RUMAH BERSIH',
                'read_time'     => '4 min read',
                'date'          => '6 Des 2026',
                'title'         => 'Cara Memilih Produk Kebersihan Rumah yang Aman untuk Kulit Sensitif dan Anak',
                'excerpt'       => 'Kenali kandungan lembut pada deterjen cair, sabun cuci piring, dan pembersih lantai agar rumah tetap harum, bersih, dan ramah keluarga.',
                'author'        => 'Nadia Kusuma',
                'author_role'   => 'Redaktur Keluarga',
                'author_avatar' => 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=100&q=80',
                'image'         => 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=800&q=80',
                'body'          => [
                    'Kebersihan rumah tangga berperan besar dalam menjaga kesehatan seluruh anggota keluarga, terutama balita yang aktif bermain di lantai. Memilih cairan pembersih dengan formula lembut membantu mencegah iritasi kulit.',
                    'Perhatikan takaran penggunaan yang tertera di kemasan agar residu sabun tidak menumpuk pada pakaian maupun peralatan makan sehari-hari.'
                ]
            ],
            [
                'id'            => 'art-5',
                'featured'      => false,
                'category'      => 'Produk Halal',
                'badge'         => 'EDUKASI HALAL',
                'read_time'     => '4 min read',
                'date'          => '5 Des 2026',
                'title'         => 'Panduan Cepat Membaca Label Halal dan Informasi Nilai Gizi Sebelum Membeli',
                'excerpt'       => 'Langkah sederhana memeriksa logo sertifikasi halal resmi, komposisi bahan, dan batas aman gula-garam pada kemasan makanan keluarga.',
                'author'        => 'Fajar Nugroho',
                'author_role'   => 'Tim Edukasi Produk',
                'author_avatar' => 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=100&q=80',
                'image'         => 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
                'body'          => [
                    'Membiasakan diri meluangkan lima detik untuk mengecek bagian belakang kemasan produk memberikan manfaat besar bagi kesehatan dan ketenangan hati saat berbelanja.',
                    'Pastikan logo halal resmi tercantum jelas, cek tanggal baik digunakan sebelum, serta perhatikan takaran saji pada tabel informasi nilai gizi.'
                ]
            ]
        ],
        'reels' => [
            [
                'id'            => 'reel-1',
                'url'           => 'https://assets.mixkit.co/videos/preview/mixkit-woman-shopping-in-a-supermarket-43528-large.mp4',
                'type'          => 'video',
                'ig_kind'       => '',
                'shortcode'     => '',
                'embed_url'     => '',
                'instagram_url' => 'https://www.instagram.com/amanmart.official?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==',
                'tag'           => 'Segar Harian',
                'caption'       => 'Kebutuhan pokok & produk segar pilihan tersedia setiap pagi di gerai Amanmart.',
                'likes'         => 184
            ],
            [
                'id'            => 'reel-2',
                'url'           => 'https://assets.mixkit.co/videos/preview/mixkit-fresh-organic-vegetables-on-a-market-stall-42874-large.mp4',
                'type'          => 'video',
                'ig_kind'       => '',
                'shortcode'     => '',
                'embed_url'     => '',
                'instagram_url' => 'https://www.instagram.com/amanmart.official?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==',
                'tag'           => 'Sayur & Buah',
                'caption'       => 'Sayuran hijau segar, buah pilihan, dan produk UMKM lokal berkualitas halal.',
                'likes'         => 142
            ],
            [
                'id'            => 'reel-3',
                'url'           => 'https://assets.mixkit.co/videos/preview/mixkit-mother-and-daughter-shopping-for-groceries-43534-large.mp4',
                'type'          => 'video',
                'ig_kind'       => '',
                'shortcode'     => '',
                'embed_url'     => '',
                'instagram_url' => 'https://www.instagram.com/amanmart.official?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==',
                'tag'           => 'Belanja Keluarga',
                'caption'       => 'Belanja akhir pekan bersama keluarga jadi lebih nyaman, bersih, dan hemat.',
                'likes'         => 216
            ],
            [
                'id'            => 'reel-4',
                'url'           => 'https://assets.mixkit.co/videos/preview/mixkit-hands-holding-a-basket-with-fresh-bread-and-vegetables-42882-large.mp4',
                'type'          => 'video',
                'ig_kind'       => '',
                'shortcode'     => '',
                'embed_url'     => '',
                'instagram_url' => 'https://www.instagram.com/amanmart.official?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==',
                'tag'           => 'Roti & Dapur',
                'caption'       => 'Roti hangat, bahan masakan lengkap, dan perlengkapan rumah tangga di setiap rak.',
                'likes'         => 165
            ],
            [
                'id'            => 'reel-5',
                'url'           => 'https://assets.mixkit.co/videos/preview/mixkit-pouring-fresh-orange-juice-into-a-glass-42869-large.mp4',
                'type'          => 'video',
                'ig_kind'       => '',
                'shortcode'     => '',
                'embed_url'     => '',
                'instagram_url' => 'https://www.instagram.com/amanmart.official?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==',
                'tag'           => 'Minuman Segar',
                'caption'       => 'Awali pagi lebih segar dengan minuman dingin, susu, dan promo sarapan pilihan.',
                'likes'         => 129
            ]
        ]
    ];
}

/**
 * Deteksi & parsing otomatis URL Instagram Reels/Post, video MP4, atau foto.
 */
function amanmart_parse_reel_url(string $rawUrl): array
{
    $url = trim($rawUrl);
    $profileFallback = 'https://www.instagram.com/amanmart.official?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==';

    // 1. URL Post / Reel / TV Instagram (resmi embed)
    if (preg_match('#(?:https?://)?(?:www\.)?instagram\.com/(?:[^/\s]+/)?(reel|reels|p|tv)/([A-Za-z0-9_-]+)#i', $url, $m)) {
        $kind = strtolower($m[1]) === 'reels' ? 'reel' : strtolower($m[1]);
        $code = $m[2];
        $canonical = 'https://www.instagram.com/' . $kind . '/' . $code . '/';
        return [
            'url'           => $canonical,
            'type'          => 'embed',
            'ig_kind'       => $kind,
            'shortcode'     => $code,
            'embed_url'     => $canonical . 'embed/',
            'instagram_url' => $canonical
        ];
    }

    // 2. URL Foto langsung (.jpg, .png, .webp, .gif, .avif, atau assets/images/)
    $cleanPath = strtolower((string)preg_replace('/[?#].*$/', '', $url));
    if (preg_match('/\.(jpe?g|png|webp|gif|avif)$/', $cleanPath) || strpos($cleanPath, 'assets/images/') === 0) {
        return [
            'url'           => $url,
            'type'          => 'image',
            'ig_kind'       => '',
            'shortcode'     => '',
            'embed_url'     => '',
            'instagram_url' => $profileFallback
        ];
    }

    // 3. Default: Video langsung (.mp4 / .webm / stream)
    return [
        'url'           => $url,
        'type'          => 'video',
        'ig_kind'       => '',
        'shortcode'     => '',
        'embed_url'     => '',
        'instagram_url' => $profileFallback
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

    // 5. Halaman Promo Kategori (promo-kategori.php — Mailer Kiri & Banner Mailer Kanan)
    $defaultPromoPages = $defaults['promo_pages'];
    $promoPages = [];
    if (isset($raw['promo_pages']) && is_array($raw['promo_pages'])) {
        foreach ($raw['promo_pages'] as $rawSlug => $page) {
            if (!is_array($page)) {
                continue;
            }
            $slugSource = strtolower(trim((string)($page['key'] ?? $rawSlug)));
            $slug = trim((string)preg_replace('/[^a-z0-9_-]/', '-', $slugSource), '-');
            if ($slug === '') {
                continue;
            }
            $fallback = $defaultPromoPages[$slug] ?? $defaultPromoPages['semua'];

            $flyerMode = (string)($page['flyer_mode'] ?? $fallback['flyer_mode']);
            if (!in_array($flyerMode, ['card', 'poster'], true)) {
                $flyerMode = 'card';
            }

            $bannerMode = (string)($page['banner_mode'] ?? $fallback['banner_mode']);
            if (!in_array($bannerMode, ['overlay', 'poster'], true)) {
                $bannerMode = 'overlay';
            }

            $cleanItems = [];
            if (isset($page['items']) && is_array($page['items'])) {
                foreach ($page['items'] as $it) {
                    if (!is_array($it)) {
                        continue;
                    }
                    $itName = trim((string)($it['name'] ?? ''));
                    if ($itName === '') {
                        continue;
                    }
                    $cleanItems[] = [
                        'name'  => $itName,
                        'price' => trim((string)($it['price'] ?? '')) ?: 'Promo Spesial',
                        'disc'  => trim((string)($it['disc'] ?? '')) ?: 'PROMO'
                    ];
                }
            } else {
                $cleanItems = $fallback['items'];
            }

            $promoPages[$slug] = [
                'key'           => $slug,
                'label'         => trim((string)($page['label'] ?? ($fallback['label'] ?? ucfirst($slug)))) ?: ucfirst($slug),
                'badge'         => trim((string)($page['badge'] ?? $fallback['badge'])) ?: $fallback['badge'],
                'headline'      => trim((string)($page['headline'] ?? $fallback['headline'])) ?: $fallback['headline'],
                'subheadline'   => trim((string)($page['subheadline'] ?? $fallback['subheadline'])),
                'periode'       => trim((string)($page['periode'] ?? $fallback['periode'])) ?: 'Berlaku hingga 1-30',
                'discount_text' => trim((string)($page['discount_text'] ?? ($fallback['discount_text'] ?? '50%'))) ?: '50%',
                'cta_heading'   => trim((string)($page['cta_heading'] ?? ($fallback['cta_heading'] ?? 'AMBIL PROMO NYA!!!'))) ?: 'AMBIL PROMO NYA!!!',
                'cta_text'      => trim((string)($page['cta_text'] ?? $fallback['cta_text'])) ?: 'DAPATKAN DISKONYA!!',
                'target_link'   => trim((string)($page['target_link'] ?? $fallback['target_link'])) ?: ('katalog-promo.php?kategori=' . $slug),
                'flyer_img'     => trim((string)($page['flyer_img'] ?? $fallback['flyer_img'])),
                'flyer_mode'    => $flyerMode,
                'banner_img'    => trim((string)($page['banner_img'] ?? $fallback['banner_img'])),
                'banner_mode'   => $bannerMode,
                'items'         => $cleanItems
            ];
        }
    }
    if (empty($promoPages)) {
        $promoPages = $defaultPromoPages;
    }

    // 6. News & Artikel (Section #article pada index.php)
    $articles = [];
    if (isset($raw['articles']) && is_array($raw['articles'])) {
        foreach ($raw['articles'] as $idx => $art) {
            if (!is_array($art)) {
                continue;
            }
            $title = trim((string)($art['title'] ?? ''));
            if ($title === '') {
                continue;
            }
            $rawBody = $art['body'] ?? [];
            if (is_string($rawBody)) {
                $bodyParas = array_values(array_filter(array_map('trim', preg_split('/\r?\n\s*\r?\n|\r?\n/', $rawBody))));
            } else {
                $bodyParas = amanmart_sanitize_string_list($rawBody);
            }
            $excerpt = trim((string)($art['excerpt'] ?? ''));
            if (empty($bodyParas) && $excerpt !== '') {
                $bodyParas = [$excerpt];
            }
            $category = trim((string)($art['category'] ?? 'Tips Belanja')) ?: 'Tips Belanja';
            $articles[] = [
                'id'            => trim((string)($art['id'] ?? ('art-' . ($idx + 1)))) ?: ('art-' . ($idx + 1)),
                'featured'      => !empty($art['featured']),
                'category'      => $category,
                'badge'         => trim((string)($art['badge'] ?? strtoupper($category))) ?: strtoupper($category),
                'read_time'     => trim((string)($art['read_time'] ?? '4 min read')) ?: '4 min read',
                'date'          => trim((string)($art['date'] ?? date('j M Y'))) ?: date('j M Y'),
                'title'         => $title,
                'excerpt'       => $excerpt,
                'author'        => trim((string)($art['author'] ?? 'Redaksi Amanmart')) ?: 'Redaksi Amanmart',
                'author_role'   => trim((string)($art['author_role'] ?? 'Tim Redaksi')) ?: 'Tim Redaksi',
                'author_avatar' => trim((string)($art['author_avatar'] ?? '')),
                'image'         => trim((string)($art['image'] ?? '')),
                'body'          => $bodyParas
            ];
        }
    } else {
        $articles = $defaults['articles'];
    }

    // 7. Instagram Reels Showcase (Section #amanmart-reels pada index.php)
    $reels = [];
    if (isset($raw['reels']) && is_array($raw['reels'])) {
        foreach ($raw['reels'] as $idx => $item) {
            if (!is_array($item)) {
                continue;
            }
            $rawUrl = trim((string)($item['url'] ?? ($item['videoUrl'] ?? ($item['instagram_url'] ?? ''))));
            if ($rawUrl === '') {
                continue;
            }
            $parsed = amanmart_parse_reel_url($rawUrl);
            $customIgUrl = trim((string)($item['instagram_url'] ?? ''));
            $finalIgUrl = $parsed['type'] === 'embed'
                ? $parsed['instagram_url']
                : ($customIgUrl !== '' ? $customIgUrl : $parsed['instagram_url']);

            $defaultTag = $parsed['type'] === 'embed'
                ? ($parsed['ig_kind'] === 'p' ? 'Instagram Post' : 'Instagram Reel')
                : ($parsed['type'] === 'image' ? 'Foto Amanmart' : 'Reels Amanmart');
            $defaultCaption = $parsed['type'] === 'embed'
                ? 'Postingan resmi @amanmart.official di Instagram.'
                : 'Inspirasi belanja halal & segar harian di Amanmart.';

            $tag = trim((string)($item['tag'] ?? ''));
            $caption = trim((string)($item['caption'] ?? ''));
            $likes = isset($item['likes']) && is_numeric($item['likes'])
                ? max(0, (int)$item['likes'])
                : (120 + (($idx * 19) % 140));

            $reels[] = [
                'id'            => trim((string)($item['id'] ?? ('reel-' . ($idx + 1)))) ?: ('reel-' . ($idx + 1)),
                'url'           => $parsed['url'],
                'type'          => $parsed['type'],
                'ig_kind'       => $parsed['ig_kind'],
                'shortcode'     => $parsed['shortcode'],
                'embed_url'     => $parsed['embed_url'],
                'instagram_url' => $finalIgUrl,
                'tag'           => $tag !== '' ? $tag : $defaultTag,
                'caption'       => $caption !== '' ? $caption : $defaultCaption,
                'likes'         => $likes
            ];
        }
    } else {
        $reels = $defaults['reels'];
    }

    return [
        'catalog' => $catalog,
        'promo_slides' => $promoSlides,
        'countdown' => $countdown,
        'categories' => $categories,
        'promo_pages' => $promoPages,
        'articles' => $articles,
        'reels' => $reels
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
