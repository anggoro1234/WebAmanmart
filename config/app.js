/**
 * Amanmart - Section 2: Explore Katalog Kami
 * - Infinite Loop Centered Carousel (Pointer Swipe + Mouse Drag + Touch + Arrows + Dots)
 * - Exact Mathematical Centering + Active Card Scale Up
 * - Client-Side Local Admin Panel with Auto-Compressed Image Upload & Quick Image Updater
 */
(() => {
    'use strict';

    const STORAGE_KEY = 'amanmart_catalog_items_v2';
    const WA_NUMBER = '628122535888';

    // SVG Fallback jika gambar gagal dimuat atau offline
    const FALLBACK_SVG =
        'data:image/svg+xml;charset=UTF-8,' +
        encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
            <defs>
                <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#E8F4EC"/>
                    <stop offset="100%" stop-color="#D7EADF"/>
                </linearGradient>
            </defs>
            <rect width="600" height="400" fill="url(#g)"/>
            <circle cx="300" cy="170" r="54" fill="#268941" opacity="0.16"/>
            <path d="M282 170c0-10 8-18 18-18s18 8 18 18-8 18-18 18-18-8-18-18zm-16 32h68a8 8 0 0 1 8 8v12H258v-12a8 8 0 0 1 8-8z" fill="#268941" opacity="0.6"/>
            <text x="50%" y="68%" dominant-baseline="middle" text-anchor="middle"
                  font-family="'Nunito Sans', sans-serif" font-size="20" font-weight="700" fill="#0C3839">
                Amanmart Produk
            </text>
            <text x="50%" y="77%" dominant-baseline="middle" text-anchor="middle"
                  font-family="'Nunito Sans', sans-serif" font-size="13" font-weight="500" fill="#52636D">
                Gambar Tidak Tersedia
            </text>
        </svg>`);

    // Data Default Mock Sesuai Reference Image
    const DEFAULT_CATALOG_ITEMS = [
        {
            id: 'item-1',
            featured: false,
            title: 'Kategori Makanan Ringan & Instan',
            image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=800&q=80',
            description:
                'Pilihan aneka camilan renyah favorit keluarga, keripik kentang & singkong, biskuit manis, wafer lezat, dan aneka mie instan komplit untuk melengkapi momen santai Anda.',
            tags: ['Keripik Kentang', 'Mie Instan', 'Biskuit & Wafer', 'Camilan Tradisional']
        },
        {
            id: 'item-2',
            featured: true,
            title: 'Bahan Makanan & Produk Segar',
            image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
            description:
                'Sayuran hijau panen harian, buah-buahan segar lokal & impor, daging ayam segar higienis, telur ayam pilihan, serta beras dan bumbu dapur lengkap dengan mutu terjaga setiap hari.',
            tags: ['Sayur Segar Harian', 'Buah Segar Pilihan', 'Beras Premium', 'Minyak & Bumbu Dapur', 'Telur Ayam Segar']
        },
        {
            id: 'item-3',
            featured: false,
            title: 'Kebutuhan Rumah Tangga & Harian',
            image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=800&q=80',
            description:
                'Peralatan kebersihan rumah tangga, deterjen pakaian harum, cairan pencuci piring, pembersih lantai, sabun mandi, sampo, dan tisu dapur berkualitas dengan harga hemat.',
            tags: ['Deterjen & Pewangi', 'Sabun & Perawatan Tubuh', 'Pembersih Lantai', 'Tisu Wajah & Dapur']
        },
        {
            id: 'item-4',
            featured: false,
            title: 'Susu, Kopi & Minuman Keluarga',
            image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
            description:
                'Susu UHT full cream dan aneka rasa bergizi, kopi bubuk pilihan, teh celup wangi, madu murni, serta sereal sarapan sehat untuk keluarga tercinta.',
            tags: ['Susu UHT Keluarga', 'Kopi Pilihan', 'Teh Celup Aromatik', 'Air Mineral Galon']
        }
    ];

    // State Aplikasi & Carousel
    let catalogItems = loadCatalogItems();
    let currentUploadBase64 = '';
    let quickUploadBase64 = '';
    let activeQuickCardId = null;

    // State Infinite Carousel
    let copiesCount = 1;
    let midStartIndex = 0;
    let virtualIndex = 0;
    let currentTranslateX = 0;
    let isTransitioning = false;
    let wrapTimer = null;

    // ==========================================
    // 1. DATA STORAGE & ERROR HANDLING
    // ==========================================
    function loadCatalogItems() {
        // Prioritaskan data server dari Dashboard Admin (/admin)
        if (
            window.__AMANMART_CONTENT__ &&
            Array.isArray(window.__AMANMART_CONTENT__.catalog)
        ) {
            const serverCatalog = window.__AMANMART_CONTENT__.catalog.filter(
                (it) => it && typeof it === 'object' && it.id
            );
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(serverCatalog));
            } catch (e) {}
            return JSON.parse(JSON.stringify(serverCatalog));
        }

        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                saveCatalogItems(DEFAULT_CATALOG_ITEMS);
                return JSON.parse(JSON.stringify(DEFAULT_CATALOG_ITEMS));
            }
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed) || parsed.length === 0) {
                return JSON.parse(JSON.stringify(DEFAULT_CATALOG_ITEMS));
            }
            return parsed.filter((it) => it && typeof it === 'object' && it.id);
        } catch (err) {
            console.warn('[Amanmart] Gagal membaca localStorage, menggunakan data default:', err);
            return JSON.parse(JSON.stringify(DEFAULT_CATALOG_ITEMS));
        }
    }

    function syncCatalogToServer(items) {
        if (!isSuperUser()) return;
        fetch('api/content.php?action=save_content', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ catalog: items })
        }).catch(() => {});
    }

    function saveCatalogItems(items) {
        syncCatalogToServer(items);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
            return true;
        } catch (err) {
            console.error('[Amanmart] Penyimpanan penuh:', err);
            showToast('Penyimpanan browser penuh. Coba hapus item lama atau gunakan URL gambar.', true);
            return false;
        }
    }

    function escapeHtml(text) {
        if (typeof text !== 'string') return '';
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function applySafeImageFallback(imgEl) {
        if (!imgEl) return;
        imgEl.dataset.fallbackApplied = '';
        imgEl.addEventListener('error', () => {
            if (imgEl.dataset.fallbackApplied === '1') return;
            imgEl.dataset.fallbackApplied = '1';
            imgEl.src = FALLBACK_SVG;
        });
    }

    function showToast(message, isError = false) {
        const container = document.getElementById('catalogToastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `catalog-toast-msg${isError ? ' error' : ''}`;
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(8px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 320);
        }, 2800);
    }

    /**
     * Kompres otomatis gambar unggahan lokal via Canvas agar ukuran aman untuk localStorage
     */
    function processImageFile(file) {
        return new Promise((resolve, reject) => {
            if (!file || !file.type.startsWith('image/')) {
                reject(new Error('Berkas bukan format gambar yang valid.'));
                return;
            }

            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
            reader.onload = (evt) => {
                const rawDataUrl = evt.target.result;

                // Untuk SVG langsung gunakan dataUrl jika < 500KB
                if (file.type === 'image/svg+xml') {
                    if (file.size <= 500 * 1024) {
                        resolve(rawDataUrl);
                    } else {
                        reject(new Error('Ukuran SVG terlalu besar (maks. 500KB).'));
                    }
                    return;
                }

                const img = new Image();
                img.onerror = () => {
                    // Fallback jika browser gagal decode via Image
                    if (file.size <= 1.2 * 1024 * 1024) {
                        resolve(rawDataUrl);
                    } else {
                        reject(new Error('Gambar tidak didukung atau ukuran terlalu besar.'));
                    }
                };
                img.onload = () => {
                    try {
                        const maxDim = 800;
                        let width = img.naturalWidth || img.width;
                        let height = img.naturalHeight || img.height;

                        if (width > maxDim || height > maxDim) {
                            if (width >= height) {
                                height = Math.round((height * maxDim) / width);
                                width = maxDim;
                            } else {
                                width = Math.round((width * maxDim) / height);
                                height = maxDim;
                            }
                        }

                        const canvas = document.createElement('canvas');
                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext('2d');
                        if (!ctx) {
                            resolve(rawDataUrl);
                            return;
                        }

                        // Latar putih untuk PNG transparan saat diubah ke JPEG
                        ctx.fillStyle = '#FFFFFF';
                        ctx.fillRect(0, 0, width, height);
                        ctx.drawImage(img, 0, 0, width, height);

                        const compressed = canvas.toDataURL('image/jpeg', 0.82);
                        resolve(compressed);
                    } catch (err) {
                        if (file.size <= 1.2 * 1024 * 1024) {
                            resolve(rawDataUrl);
                        } else {
                            reject(new Error('Gagal memproses ukuran gambar.'));
                        }
                    }
                };
                img.src = rawDataUrl;
            };
            reader.readAsDataURL(file);
        });
    }

    // ==========================================
    // 2. RENDER INFINITE CAROUSEL & CENTERING
    // ==========================================
    function renderCatalog(preserveRealIndex = null) {
        const track = document.getElementById('catalogTrack');
        const dotsWrap = document.getElementById('catalogDots');
        const prevBtn = document.getElementById('catalogPrevBtn');
        const nextBtn = document.getElementById('catalogNextBtn');
        if (!track) return;

        clearTimeout(wrapTimer);
        isTransitioning = false;
        track.innerHTML = '';

        const total = catalogItems.length;

        if (total === 0) {
            track.style.transform = 'translate3d(0, 0, 0)';
            track.innerHTML = `
                <div class="catalog-empty-state">
                    <p>Belum ada produk di katalog. Buka <strong>Admin Katalog</strong> untuk menambahkan item baru.</p>
                </div>`;
            if (dotsWrap) dotsWrap.innerHTML = '';
            if (prevBtn) prevBtn.disabled = true;
            if (nextBtn) nextBtn.disabled = true;
            renderAdminList();
            return;
        }

        // Tentukan jumlah duplikasi untuk infinite loop mulus
        copiesCount = total === 1 ? 1 : (total === 2 ? 5 : 3);
        midStartIndex = Math.floor(copiesCount / 2) * total;

        const renderList = [];
        for (let c = 0; c < copiesCount; c++) {
            catalogItems.forEach((item, realIdx) => {
                renderList.push({ item, realIdx });
            });
        }

        // PERF: Bangun seluruh kartu katalog dalam DocumentFragment (1x reflow) & gunakan lazy/async image
        const frag = document.createDocumentFragment();
        renderList.forEach(({ item, realIdx }, vIdx) => {
            const card = document.createElement('article');
            card.className = 'catalog-card';
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', `Lihat detail ${item.title || 'Produk'}`);
            card.dataset.id = item.id;
            card.dataset.realIndex = String(realIdx);
            card.dataset.virtualIndex = String(vIdx);

            const safeImage = item.image && item.image.trim() !== '' ? item.image.trim() : FALLBACK_SVG;
            const safeTitle = escapeHtml(item.title || 'Produk Amanmart');

            card.innerHTML = `
                <div class="card-img-box">
                    <img src="${escapeHtml(safeImage)}" alt="${safeTitle}" draggable="false" loading="lazy" decoding="async">
                </div>
                <div class="card-desc-box">
                    <h3 class="card-item-title">${safeTitle}</h3>
                    <div class="card-pill-action">
                        <button type="button" class="catalog-pill-btn" aria-label="Lihat detail ${safeTitle}">
                            Selengkapnya <span aria-hidden="true">&rsaquo;</span>
                        </button>
                    </div>
                </div>
            `;

            // Cegah browser native ghost-image drag agar swipe mulus
            card.addEventListener('dragstart', (e) => e.preventDefault());

            const imgEl = card.querySelector('img');
            applySafeImageFallback(imgEl);

            // Klik kartu: jika kartu samping -> geser ke tengah; jika aktif -> buka detail
            card.addEventListener('click', (e) => {
                if (track.dataset.justDragged === 'true') return;

                if (e.target.closest('.catalog-pill-btn')) {
                    openDetailModal(item);
                    return;
                }

                const clickedVIdx = Number(card.dataset.virtualIndex);
                if (clickedVIdx !== virtualIndex) {
                    goToVirtualIndex(clickedVIdx, true);
                } else {
                    openDetailModal(item);
                }
            });

            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openDetailModal(item);
                }
            });

            frag.appendChild(card);
        });
        track.appendChild(frag);

        // Aktifkan tombol panah jika item >= 2
        if (prevBtn) prevBtn.disabled = total < 2;
        if (nextBtn) nextBtn.disabled = total < 2;

        // Render dots
        renderPaginationDots();

        // Tentukan kartu awal yang berada tepat di tengah
        let targetRealIdx = 0;
        if (preserveRealIndex !== null && preserveRealIndex >= 0 && preserveRealIndex < total) {
            targetRealIdx = preserveRealIndex;
        } else {
            const featuredIdx = catalogItems.findIndex((it) => it.featured);
            targetRealIdx = featuredIdx !== -1 ? featuredIdx : (total > 1 ? 1 : 0);
        }

        virtualIndex = midStartIndex + targetRealIdx;

        // Tunggu 1 frame agar layout flex terukur sempurna lalu posisikan tepat di tengah tanpa transisi awal
        requestAnimationFrame(() => {
            track.classList.add('no-card-transition');
            updateCarouselPosition(false);
            void track.offsetWidth;
            requestAnimationFrame(() => {
                track.classList.remove('no-card-transition');
            });
        });

        renderAdminList();
    }

    function renderPaginationDots() {
        const dotsWrap = document.getElementById('catalogDots');
        if (!dotsWrap) return;

        dotsWrap.innerHTML = '';
        if (catalogItems.length <= 1) return;

        catalogItems.forEach((item, idx) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'catalog-dot-item';
            dot.setAttribute('aria-label', `Slide ${idx + 1}: ${item.title}`);

            dot.addEventListener('click', () => {
                goToVirtualIndex(midStartIndex + idx, true);
            });

            dotsWrap.appendChild(dot);
        });
    }

    function getRealIndex(vIdx) {
        const total = catalogItems.length;
        if (total === 0) return 0;
        return ((vIdx % total) + total) % total;
    }

    function calculateTranslateForIndex(vIdx) {
        const viewport = document.getElementById('catalogViewport');
        const track = document.getElementById('catalogTrack');
        if (!viewport || !track) return 0;

        const cards = track.children;
        const targetCard = cards[vIdx];
        if (!targetCard) return 0;

        const vpCenter = viewport.clientWidth / 2;
        const vpPadLeft = parseFloat(getComputedStyle(viewport).paddingLeft) || 0;
        const cardCenterInVp = vpPadLeft + targetCard.offsetLeft + targetCard.offsetWidth / 2;

        return Math.round(vpCenter - cardCenterInVp);
    }

    function updateCarouselPosition(animate = true) {
        const track = document.getElementById('catalogTrack');
        const dotsWrap = document.getElementById('catalogDots');
        if (!track || catalogItems.length === 0) return;

        const cards = Array.from(track.children);
        if (virtualIndex < 0 || virtualIndex >= cards.length) {
            virtualIndex = midStartIndex;
        }

        // Terapkan kelas aktif pada kartu tengah
        cards.forEach((card, idx) => {
            card.classList.toggle('is-active', idx === virtualIndex);
        });

        // Sinkronisasi dot indikator
        const realIdx = getRealIndex(virtualIndex);
        if (dotsWrap && dotsWrap.children.length > 0) {
            Array.from(dotsWrap.children).forEach((dot, idx) => {
                dot.classList.toggle('active', idx === realIdx);
            });
        }

        currentTranslateX = calculateTranslateForIndex(virtualIndex);

        if (animate) {
            track.style.transition = 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)';
        } else {
            track.style.transition = 'none';
        }

        track.style.transform = `translate3d(${currentTranslateX}px, 0, 0)`;
    }

    function goToVirtualIndex(nextVIdx, animate = true) {
        const total = catalogItems.length;
        if (total < 2) {
            updateCarouselPosition(false);
            return;
        }

        const track = document.getElementById('catalogTrack');
        if (!track) return;

        clearTimeout(wrapTimer);

        // Batasi agar tidak melampaui batas array klon jika di-klik sangat cepat
        const maxVIdx = track.children.length - 1;
        if (nextVIdx < 0 || nextVIdx > maxVIdx) {
            const real = getRealIndex(virtualIndex);
            track.classList.add('no-card-transition');
            virtualIndex = midStartIndex + real;
            updateCarouselPosition(false);
            void track.offsetWidth;
            track.classList.remove('no-card-transition');
            virtualIndex = midStartIndex + real + (nextVIdx < 0 ? -1 : 1);
        } else {
            virtualIndex = nextVIdx;
        }

        isTransitioning = animate;
        updateCarouselPosition(animate);

        if (animate) {
            wrapTimer = setTimeout(() => {
                handleSeamlessWrap();
            }, 450);
        } else {
            handleSeamlessWrap();
        }
    }

    function handleSeamlessWrap() {
        clearTimeout(wrapTimer);
        isTransitioning = false;

        const total = catalogItems.length;
        if (total < 2) return;

        const track = document.getElementById('catalogTrack');
        if (!track) return;

        const minMid = midStartIndex;
        const maxMid = midStartIndex + total - 1;

        if (virtualIndex < minMid || virtualIndex > maxMid) {
            const realIdx = getRealIndex(virtualIndex);
            // Matikan transisi kartu sementara agar snap-back tidak memicu animasi ulang (anti-getar)
            track.classList.add('no-card-transition');
            virtualIndex = midStartIndex + realIdx;
            updateCarouselPosition(false);
            void track.offsetWidth;
            requestAnimationFrame(() => {
                track.classList.remove('no-card-transition');
            });
        }
    }

    // ==========================================
    // 3. POINTER SWIPE / DRAG & ARROW CONTROLS
    // ==========================================
    function setupCarouselControls() {
        const viewport = document.getElementById('catalogViewport');
        const track = document.getElementById('catalogTrack');
        const prevBtn = document.getElementById('catalogPrevBtn');
        const nextBtn = document.getElementById('catalogNextBtn');
        const mainCtaBtn = document.getElementById('catalogMainCtaBtn');

        if (!viewport || !track) return;

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (catalogItems.length < 2) return;
                goToVirtualIndex(virtualIndex - 1, true);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (catalogItems.length < 2) return;
                goToVirtualIndex(virtualIndex + 1, true);
            });
        }

        if (mainCtaBtn) {
            mainCtaBtn.addEventListener('click', () => {
                const realIdx = getRealIndex(virtualIndex);
                const activeItem = catalogItems[realIdx] || catalogItems[0];
                if (activeItem) {
                    openDetailModal(activeItem);
                } else {
                    showToast('Belum ada item di katalog.', true);
                }
            });
        }

        // Transition end untuk wrap-around instan
        track.addEventListener('transitionend', (e) => {
            if (e.target === track && e.propertyName === 'transform') {
                handleSeamlessWrap();
            }
        });

        // Unified Pointer Events (Mouse Drag + Touch Swipe + Pen)
        let isDragging = false;
        let startX = 0;
        let startY = 0;
        let deltaX = 0;
        let startTime = 0;
        let isHorizontalSwipe = null;
        let dragRafId = null;

        // PERF: Pasang listener global pointermove/up/cancel hanya selama drag aktif agar nol overhead saat idle
        const detachDragListeners = () => {
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', finishDrag);
            window.removeEventListener('pointercancel', finishDrag);
        };

        const onPointerMove = (e) => {
            if (!isDragging) return;

            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            if (isHorizontalSwipe === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
                isHorizontalSwipe = Math.abs(dx) >= Math.abs(dy);
            }

            if (isHorizontalSwipe === false) {
                isDragging = false;
                detachDragListeners();
                cancelAnimationFrame(dragRafId);
                track.classList.remove('is-dragging');
                updateCarouselPosition(true);
                return;
            }

            deltaX = dx;
            if (Math.abs(deltaX) > 6) {
                track.dataset.justDragged = 'true';
            }

            cancelAnimationFrame(dragRafId);
            dragRafId = requestAnimationFrame(() => {
                if (!isDragging) return;
                const nextX = Math.round(currentTranslateX + deltaX);
                track.style.transform = `translate3d(${nextX}px, 0, 0)`;
            });
        };

        const finishDrag = () => {
            if (!isDragging) return;
            isDragging = false;
            detachDragListeners();
            cancelAnimationFrame(dragRafId);
            track.classList.remove('is-dragging');

            const elapsed = Date.now() - startTime;
            const velocity = Math.abs(deltaX) / Math.max(1, elapsed);
            const threshold = 42;

            if (Math.abs(deltaX) >= threshold || (velocity > 0.35 && Math.abs(deltaX) > 18)) {
                const direction = deltaX < 0 ? 1 : -1;
                goToVirtualIndex(virtualIndex + direction, true);
            } else {
                updateCarouselPosition(true);
            }

            setTimeout(() => {
                track.dataset.justDragged = 'false';
            }, 80);
        };

        viewport.addEventListener('pointerdown', (e) => {
            if (catalogItems.length < 2) return;
            if (e.pointerType === 'mouse' && e.button !== 0) return;

            handleSeamlessWrap();
            cancelAnimationFrame(dragRafId);

            isDragging = true;
            isHorizontalSwipe = null;
            startX = e.clientX;
            startY = e.clientY;
            deltaX = 0;
            startTime = Date.now();
            track.dataset.justDragged = 'false';
            track.classList.add('is-dragging');
            track.style.transition = 'none';

            window.addEventListener('pointermove', onPointerMove, { passive: true });
            window.addEventListener('pointerup', finishDrag);
            window.addEventListener('pointercancel', finishDrag);
        });

        // Re-center saat ukuran jendela berubah (passive listener)
        let resizeTimer = null;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                updateCarouselPosition(false);
            }, 80);
        }, { passive: true });
    }

    // ==========================================
    // 4. DETAIL MODAL (CARD VIEWER)
    // ==========================================
    function openDetailModal(item) {
        const modal = document.getElementById('catalogDetailModal');
        if (!modal || !item) return;

        const img = document.getElementById('detailModalImage');
        const title = document.getElementById('detailModalTitle');
        const desc = document.getElementById('detailModalDesc');
        const chips = document.getElementById('detailModalChips');
        const waLink = document.getElementById('detailModalWaLink');

        const safeImg = item.image && item.image.trim() !== '' ? item.image.trim() : FALLBACK_SVG;
        if (img) {
            img.dataset.fallbackApplied = '';
            img.src = safeImg;
            img.onerror = () => {
                if (img.dataset.fallbackApplied === '1') return;
                img.dataset.fallbackApplied = '1';
                img.src = FALLBACK_SVG;
            };
        }

        if (title) title.textContent = item.title || 'Detail Produk';
        if (desc) desc.textContent = item.description || 'Pilihan produk segar dan kebutuhan harian terbaik dari Amanmart.';

        if (chips) {
            chips.innerHTML = '';
            const tagList = Array.isArray(item.tags) && item.tags.length > 0
                ? item.tags
                : ['Produk Amanmart Pilihan'];

            tagList.forEach((tag) => {
                const span = document.createElement('span');
                span.className = 'modal-chip';
                span.textContent = tag;
                chips.appendChild(span);
            });
        }

        if (waLink) {
            const waMsg = encodeURIComponent(`Halo Amanmart, saya tertarik dengan informasi kategori: "${item.title}". Apakah stok produk terkait tersedia hari ini?`);
            waLink.href = `https://wa.me/${WA_NUMBER}?text=${waMsg}`;
        }

        modal.hidden = false;
        document.body.classList.add('catalog-modal-open');
    }

    function closeAllModals() {
        const detailModal = document.getElementById('catalogDetailModal');
        const adminModal = document.getElementById('catalogAdminModal');
        const quickImgModal = document.getElementById('catalogQuickImageModal');
        const loginModal = document.getElementById('catalogLoginModal');

        if (detailModal) detailModal.hidden = true;
        if (adminModal) adminModal.hidden = true;
        if (quickImgModal) quickImgModal.hidden = true;
        if (loginModal) loginModal.hidden = true;

        document.body.classList.remove('catalog-modal-open');
    }

    // ==========================================
    // 5. SUPER USER AUTH & HIDDEN ADMIN ACCESS
    // ==========================================
    function isSuperUser() {
        return document.body && document.body.dataset.superuser === 'true';
    }

    function setSuperUserState(active) {
        if (document.body) {
            document.body.dataset.superuser = active ? 'true' : 'false';
        }
        const floatingBar = document.getElementById('superUserFloatingBar');
        if (floatingBar) {
            floatingBar.hidden = !active;
        }
    }

    function openLoginModal() {
        closeAllModals();
        const loginModal = document.getElementById('catalogLoginModal');
        if (!loginModal) return;

        loginModal.hidden = false;
        document.body.classList.add('catalog-modal-open');

        const userInput = document.getElementById('suUsername');
        if (userInput) {
            setTimeout(() => userInput.focus(), 60);
        }
    }

    function openAdminModal() {
        if (!isSuperUser()) {
            openLoginModal();
            return;
        }
        closeAllModals();
        const adminModal = document.getElementById('catalogAdminModal');
        if (!adminModal) return;

        adminModal.hidden = false;
        document.body.classList.add('catalog-modal-open');
        renderAdminList();
    }

    function setupSuperUserAccess() {
        // Akses pengelolaan konten dipusatkan pada dashboard khusus /admin agar tampilan publik bersih.
    }

    // ==========================================
    // 6. LOCAL ADMIN PANEL & DYNAMIC IMAGE UPDATER
    // ==========================================
    function setupAdminPanel() {
        const adminModal = document.getElementById('catalogAdminModal');
        const openAdminBtn = document.getElementById('openAdminPanelBtn');
        const closeAdminBtn = document.getElementById('closeAdminModalBtn');
        const closeDetailBtn = document.getElementById('closeDetailModalBtn');
        const form = document.getElementById('catalogAdminForm');
        const resetBtn = document.getElementById('adminResetBtn');
        const restoreDefaultBtn = document.getElementById('adminRestoreDefaultBtn');

        // Form Image Inputs & Live Preview
        const formUrlInput = document.getElementById('adminFormImageUrl');
        const formFileInput = document.getElementById('adminFormImageFile');
        const formPreviewImg = document.getElementById('formLivePreviewImg');

        // Quick Image Updater Modal Elements
        const closeQuickBtn = document.getElementById('closeQuickImgModalBtn');
        const cancelQuickBtn = document.getElementById('quickImgCancelBtn');
        const saveQuickBtn = document.getElementById('quickImgSaveBtn');
        const quickFileInput = document.getElementById('quickImgFileInput');
        const quickUrlInput = document.getElementById('quickImgUrlInput');
        const quickPreview = document.getElementById('quickImgPreview');

        if (formPreviewImg) {
            formPreviewImg.src = FALLBACK_SVG;
            applySafeImageFallback(formPreviewImg);
        }

        if (openAdminBtn && adminModal) {
            openAdminBtn.addEventListener('click', () => {
                openAdminModal();
            });
        }

        if (closeAdminBtn) closeAdminBtn.addEventListener('click', closeAllModals);
        if (closeDetailBtn) closeDetailBtn.addEventListener('click', closeAllModals);
        if (closeQuickBtn) closeQuickBtn.addEventListener('click', closeAllModals);
        if (cancelQuickBtn) cancelQuickBtn.addEventListener('click', closeAllModals);

        document.querySelectorAll('.catalog-modal-backdrop').forEach((backdrop) => {
            backdrop.addEventListener('click', (e) => {
                if (e.target === backdrop) closeAllModals();
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeAllModals();
        });

        // Live Preview pada Form Utama saat mengetik URL/path
        if (formUrlInput && formPreviewImg) {
            formUrlInput.addEventListener('input', () => {
                const url = formUrlInput.value.trim();
                if (url) {
                    formPreviewImg.dataset.fallbackApplied = '';
                    formPreviewImg.src = url;
                    currentUploadBase64 = '';
                } else if (!currentUploadBase64) {
                    formPreviewImg.src = FALLBACK_SVG;
                }
            });
        }

        // File upload pada Form Utama (dengan auto-compress)
        if (formFileInput) {
            formFileInput.addEventListener('change', async (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;

                try {
                    const compressed = await processImageFile(file);
                    currentUploadBase64 = compressed;
                    if (formPreviewImg) {
                        formPreviewImg.dataset.fallbackApplied = '';
                        formPreviewImg.src = compressed;
                    }
                    if (formUrlInput) {
                        formUrlInput.value = '';
                        formUrlInput.placeholder = '(Menggunakan foto lokal terunggah)';
                    }
                    showToast('Foto berhasil dimuat dan siap disimpan.');
                } catch (err) {
                    formFileInput.value = '';
                    showToast(err.message || 'Gagal memproses gambar.', true);
                }
            });
        }

        // Live Preview pada Quick Image Updater Modal
        if (quickUrlInput && quickPreview) {
            quickUrlInput.addEventListener('input', () => {
                const url = quickUrlInput.value.trim();
                if (url) {
                    quickPreview.dataset.fallbackApplied = '';
                    quickPreview.src = url;
                    quickUploadBase64 = '';
                }
            });
        }

        if (quickFileInput && quickPreview) {
            quickFileInput.addEventListener('change', async (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;

                try {
                    const compressed = await processImageFile(file);
                    quickUploadBase64 = compressed;
                    quickPreview.dataset.fallbackApplied = '';
                    quickPreview.src = compressed;
                    if (quickUrlInput) quickUrlInput.value = '';
                    showToast('Foto siap diterapkan.');
                } catch (err) {
                    quickFileInput.value = '';
                    showToast(err.message || 'Gagal memproses gambar.', true);
                }
            });
        }

        // Simpan Perubahan Gambar Cepat (Quick Image Modal)
        if (saveQuickBtn) {
            saveQuickBtn.addEventListener('click', () => {
                if (!isSuperUser()) {
                    openLoginModal();
                    return;
                }
                if (!activeQuickCardId) return;

                const targetIdx = catalogItems.findIndex((it) => it.id === activeQuickCardId);
                if (targetIdx === -1) {
                    showToast('Kartu tidak ditemukan.', true);
                    return;
                }

                const newImg = quickUploadBase64 || (quickUrlInput ? quickUrlInput.value.trim() : '');

                if (!newImg) {
                    showToast('Silakan pilih berkas foto atau masukkan URL/path gambar.', true);
                    return;
                }

                catalogItems[targetIdx].image = newImg;
                if (saveCatalogItems(catalogItems)) {
                    renderCatalog(targetIdx);
                    closeAllModals();
                    showToast(`Gambar untuk "${catalogItems[targetIdx].title}" berhasil diperbarui!`);
                }
            });
        }

        // Submit Form Utama (Tambah atau Edit)
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                if (!isSuperUser()) {
                    openLoginModal();
                    return;
                }

                const id = document.getElementById('adminFormItemId').value.trim();
                const title = document.getElementById('adminFormTitle').value.trim();
                const featured = document.getElementById('adminFormFeatured').value === 'true';
                const urlImage = formUrlInput ? formUrlInput.value.trim() : '';
                const description = document.getElementById('adminFormDesc').value.trim();
                const tagsRaw = document.getElementById('adminFormTags').value.trim();

                if (!title || !description) {
                    showToast('Judul dan deskripsi wajib diisi.', true);
                    return;
                }

                let finalImage = currentUploadBase64 || urlImage;
                const tags = tagsRaw
                    ? tagsRaw.split(',').map((t) => t.trim()).filter(Boolean)
                    : [];

                let focusRealIdx = getRealIndex(virtualIndex);

                if (id) {
                    const index = catalogItems.findIndex((it) => it.id === id);
                    if (index !== -1) {
                        if (!finalImage) {
                            finalImage = catalogItems[index].image || FALLBACK_SVG;
                        }
                        catalogItems[index] = {
                            ...catalogItems[index],
                            title,
                            featured,
                            image: finalImage,
                            description,
                            tags
                        };
                        focusRealIdx = index;
                        showToast('Kartu dan gambar berhasil diperbarui.');
                    }
                } else {
                    const newItem = {
                        id: 'item-' + Date.now(),
                        title,
                        featured,
                        image: finalImage || FALLBACK_SVG,
                        description,
                        tags
                    };
                    catalogItems.push(newItem);
                    focusRealIdx = catalogItems.length - 1;
                    showToast('Kartu baru berhasil ditambahkan.');
                }

                if (saveCatalogItems(catalogItems)) {
                    resetAdminForm();
                    renderCatalog(focusRealIdx);
                }
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', resetAdminForm);
        }

        if (restoreDefaultBtn) {
            restoreDefaultBtn.addEventListener('click', () => {
                if (!isSuperUser()) {
                    openLoginModal();
                    return;
                }
                if (confirm('Kembalikan semua kartu katalog dan gambar ke konfigurasi awal?')) {
                    catalogItems = JSON.parse(JSON.stringify(DEFAULT_CATALOG_ITEMS));
                    saveCatalogItems(catalogItems);
                    resetAdminForm();
                    renderCatalog();
                    showToast('Data katalog telah dipulihkan ke default.');
                }
            });
        }
    }

    function resetAdminForm() {
        const form = document.getElementById('catalogAdminForm');
        if (form) form.reset();

        const idField = document.getElementById('adminFormItemId');
        if (idField) idField.value = '';

        const urlInput = document.getElementById('adminFormImageUrl');
        if (urlInput) urlInput.placeholder = 'https://... atau assets/images/foto.png';

        const submitBtn = document.getElementById('adminSubmitBtn');
        if (submitBtn) submitBtn.textContent = 'Simpan Kartu';

        const formPreviewImg = document.getElementById('formLivePreviewImg');
        if (formPreviewImg) {
            formPreviewImg.dataset.fallbackApplied = '';
            formPreviewImg.src = FALLBACK_SVG;
        }

        currentUploadBase64 = '';
    }

    // ==========================================
    // 7. RENDER DAFTAR KARTU PADA ADMIN PANEL
    // ==========================================
    function renderAdminList() {
        const listWrap = document.getElementById('adminActiveItemsList');
        if (!listWrap) return;

        listWrap.innerHTML = '';
        if (catalogItems.length === 0) {
            listWrap.innerHTML = '<p class="admin-empty-text">Tidak ada item aktif.</p>';
            return;
        }

        catalogItems.forEach((item) => {
            const row = document.createElement('div');
            row.className = 'admin-card-row';

            const safeThumb = item.image && item.image.trim() !== '' ? item.image.trim() : FALLBACK_SVG;

            row.innerHTML = `
                <div class="admin-card-thumb">
                    <img src="${escapeHtml(safeThumb)}" alt="Thumb">
                </div>
                <div class="admin-card-row-info">
                    <strong>${escapeHtml(item.title)}</strong>
                    <span class="admin-card-row-meta">
                        ${item.featured ? '<span class="badge-featured">Kartu Utama</span> • ' : ''}
                        ${(item.tags || []).length} item contoh
                    </span>
                </div>
                <div class="admin-card-row-actions">
                    <button type="button" class="btn-action change-img" title="Ganti Gambar Kartu Ini">🖼️ Ganti Gambar</button>
                    <button type="button" class="btn-action edit" title="Edit Lengkap">Edit</button>
                    <button type="button" class="btn-action delete" title="Hapus">Hapus</button>
                </div>
            `;

            const thumbImg = row.querySelector('.admin-card-thumb img');
            applySafeImageFallback(thumbImg);

            // Tombol Ganti Gambar Cepat
            row.querySelector('.change-img').addEventListener('click', () => {
                openQuickImageModal(item);
            });

            // Tombol Edit Lengkap
            row.querySelector('.edit').addEventListener('click', () => {
                if (!isSuperUser()) {
                    openLoginModal();
                    return;
                }
                document.getElementById('adminFormItemId').value = item.id;
                document.getElementById('adminFormTitle').value = item.title;
                document.getElementById('adminFormFeatured').value = String(Boolean(item.featured));
                document.getElementById('adminFormImageUrl').value = item.image && !item.image.startsWith('data:') ? item.image : '';
                document.getElementById('adminFormDesc').value = item.description || '';
                document.getElementById('adminFormTags').value = (item.tags || []).join(', ');
                document.getElementById('adminSubmitBtn').textContent = 'Perbarui Kartu';

                const formPreviewImg = document.getElementById('formLivePreviewImg');
                if (formPreviewImg) {
                    formPreviewImg.dataset.fallbackApplied = '';
                    formPreviewImg.src = item.image || FALLBACK_SVG;
                }

                currentUploadBase64 = '';
                const form = document.getElementById('catalogAdminForm');
                if (form) form.scrollIntoView({ behavior: 'smooth' });
            });

            // Tombol Hapus
            row.querySelector('.delete').addEventListener('click', () => {
                if (!isSuperUser()) {
                    openLoginModal();
                    return;
                }
                if (confirm(`Hapus kartu "${item.title}" dari katalog?`)) {
                    catalogItems = catalogItems.filter((it) => it.id !== item.id);
                    saveCatalogItems(catalogItems);
                    renderCatalog();
                    showToast('Kartu berhasil dihapus.');
                }
            });

            listWrap.appendChild(row);
        });
    }

    function openQuickImageModal(item) {
        if (!isSuperUser()) {
            openLoginModal();
            return;
        }
        const modal = document.getElementById('catalogQuickImageModal');
        if (!modal || !item) return;

        activeQuickCardId = item.id;
        quickUploadBase64 = '';

        const titleEl = document.getElementById('quickImgModalTitle');
        const previewEl = document.getElementById('quickImgPreview');
        const urlInput = document.getElementById('quickImgUrlInput');
        const fileInput = document.getElementById('quickImgFileInput');

        if (titleEl) titleEl.textContent = `Ganti Gambar: ${item.title}`;
        if (urlInput) urlInput.value = item.image && !item.image.startsWith('data:') ? item.image : '';
        if (fileInput) fileInput.value = '';

        const safeImg = item.image && item.image.trim() !== '' ? item.image.trim() : FALLBACK_SVG;
        if (previewEl) {
            previewEl.dataset.fallbackApplied = '';
            previewEl.src = safeImg;
            previewEl.onerror = () => {
                if (previewEl.dataset.fallbackApplied === '1') return;
                previewEl.dataset.fallbackApplied = '1';
                previewEl.src = FALLBACK_SVG;
            };
        }

        modal.hidden = false;
        document.body.classList.add('catalog-modal-open');
    }

    // ==========================================
    // 8. INISIALISASI SAAT DOM READY
    // ==========================================
    document.addEventListener('DOMContentLoaded', () => {
        renderCatalog();
        setupCarouselControls();
        setupAdminPanel();
        setupSuperUserAccess();
    });
})();

(() => {
    'use strict';

    const FALLBACK_IMG =
        "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
            <rect width="600" height="400" fill="#E8F5E9"/>
            <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
                  font-family="sans-serif" font-size="22" font-weight="700" fill="#24933F">
                Amanmart
            </text>
        </svg>`);

    // Data Slide Banner Utama
    const HERO_SLIDES = [
        {
            title: 'BELANJA HEMAT<br>DI AMANMART!',
            subtitle: 'Diskon harian untuk kebutuhan pokok & produk segar pilihan.',
            image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=750&q=80',
            badge: 'Promo Utama',
            products: ['Beras Premium 5kg', 'Minyak Goreng 2L', 'Sayur Segar', 'Paket Sembako']
        },
        {
            title: 'FRESH MARKET<br>PANEN SETIAP PAGI!',
            subtitle: 'Sayuran hijau, buah lokal & impor langsung segar setiap hari.',
            image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=750&q=80',
            badge: 'Fresh Promo',
            products: ['Apel Fuji', 'Jeruk Sunkist', 'Brokoli Segar', 'Wortel Organik']
        },
        {
            title: 'PESTA SNACK &<br>MINUMAN SERU!',
            subtitle: 'Beli 2 lebih hemat untuk berbagai keripik & camilan favorit.',
            image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=750&q=80',
            badge: 'Snack Fair',
            products: ['Keripik Kentang', 'Biskuit Cokelat', 'Mie Instan', 'Minuman Dingin']
        },
        {
            title: 'BERSIH HEMAT<br>KEBUTUHAN RUMAH!',
            subtitle: 'Potongan spesial deterjen, sabun cair & perlengkapan rumah tangga.',
            image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=750&q=80',
            badge: 'Household Deal',
            products: ['Deterjen Cair', 'Sabun Mandi', 'Tisu Dapur', 'Pembersih Lantai']
        }
    ];

    // Data Detail Kategori Unggulan
    const CATEGORY_DATA = {
        food: {
            title: 'Food — Makanan & Bahan Pokok',
            badge: 'Kategori Food',
            image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=750&q=80',
            description: 'Ketersediaan lengkap beras pilihan, minyak goreng, gula pasir, tepung, mie instan, bumbu dapur, hingga makanan siap masak untuk stok harian keluarga Anda.',
            products: ['Beras Pulen 5kg', 'Minyak Goreng', 'Mie Instan Aneka Rasa', 'Bumbu Dapur & Saus', 'Sarden & Makanan Kaleng']
        },
        fresh: {
            title: 'Fresh — Bahan Segar Pilihan',
            badge: 'Kategori Fresh',
            image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=750&q=80',
            description: 'Produk segar yang dikurasi setiap pagi: sayuran hijau, buah-buahan segar, telur ayam omega, daging ayam segar, serta produk olahan dingin.',
            products: ['Sayur Mayur Segar', 'Buah Potong & Utuh', 'Telur Ayam Negeri', 'Daging Ayam Segar', 'Susu & Yogurt']
        },
        snack: {
            title: 'Snack — Camilan & Makanan Ringan',
            badge: 'Kategori Snack',
            image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=750&q=80',
            description: 'Beragam pilihan keripik kentang, biskuit renyah, wafer, cokelat, kacang-kacangan, dan minuman ringan penyegar suasana.',
            products: ['Keripik Kentang & Singkong', 'Biskuit & Wafer', 'Cokelat & Permen', 'Kacang Panggang', 'Minuman Kemasan']
        },
        household: {
            title: 'Household — Kebutuhan Rumah Tangga',
            badge: 'Kategori Household',
            image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=750&q=80',
            description: 'Solusi lengkap kebersihan rumah dan perawatan diri mulai dari deterjen pakaian, pewangi, sabun cuci piring, tisu, hingga perlengkapan mandi.',
            products: ['Deterjen & Softener', 'Sabun Cuci Piring', 'Pembersih Lantai & Kaca', 'Tisu Wajah & Toilet', 'Sabun & Sampo']
        }
    };

    let currentSlide = 0;
    let slideInterval = null;

    function getSlidesSource() {
        if (
            window.__AMANMART_CONTENT__ &&
            Array.isArray(window.__AMANMART_CONTENT__.promo_slides) &&
            window.__AMANMART_CONTENT__.promo_slides.length > 0
        ) {
            return window.__AMANMART_CONTENT__.promo_slides;
        }
        return HERO_SLIDES;
    }

    function getCategoryMap() {
        const map = {};
        if (
            window.__AMANMART_CONTENT__ &&
            Array.isArray(window.__AMANMART_CONTENT__.categories) &&
            window.__AMANMART_CONTENT__.categories.length > 0
        ) {
            window.__AMANMART_CONTENT__.categories.forEach((cat) => {
                if (!cat || !cat.key) return;
                map[cat.key] = {
                    title: cat.modal_title || (cat.subtitle ? `${cat.name} — ${cat.subtitle}` : cat.name),
                    badge: cat.badge || `Kategori ${cat.name}`,
                    image: cat.image || FALLBACK_IMG,
                    description: cat.description || '',
                    products: Array.isArray(cat.products) ? cat.products : []
                };
            });
            return map;
        }
        return CATEGORY_DATA;
    }

    function formatHeadlineHtml(rawTitle) {
        if (typeof rawTitle !== 'string') return '';
        return rawTitle
            .split(/<br\s*\/?>/i)
            .map((part) => part
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;'))
            .join('<br>');
    }

    // 1. Hero Banner Slider
    function initHeroSlider() {
        const slides = getSlidesSource();
        const titleEl = document.getElementById('promoTitle');
        const subEl = document.getElementById('promoSubtitle');
        const imgEl = document.getElementById('promoImg');
        const dots = document.querySelectorAll('.b-dot');
        const heroBtn = document.getElementById('heroPromoBtn');

        if (!titleEl || !imgEl || slides.length === 0) return;

        const handleImgErr = () => {
            if (imgEl.dataset.fallbackApplied === '1') return;
            imgEl.dataset.fallbackApplied = '1';
            imgEl.src = FALLBACK_IMG;
        };
        imgEl.addEventListener('error', handleImgErr);
        if (imgEl.complete && imgEl.naturalWidth === 0) handleImgErr();

        function goToSlide(idx) {
            const slide = slides[idx];
            if (!slide) return;
            currentSlide = idx;

            titleEl.innerHTML = formatHeadlineHtml(slide.title || '');
            if (subEl) subEl.textContent = slide.subtitle || '';
            imgEl.dataset.fallbackApplied = '';
            imgEl.src = slide.image || FALLBACK_IMG;
            if (heroBtn) {
                if (slide.cta_text) heroBtn.textContent = slide.cta_text;
                if (slide.cta_link) heroBtn.setAttribute('href', slide.cta_link);
            }

            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === idx);
            });
        }

        dots.forEach((dot) => {
            dot.addEventListener('click', () => {
                const idx = Number(dot.dataset.slide || 0);
                goToSlide(idx);
                restartAutoSlide();
            });
        });

        // PERF: Jeda auto-slide promo saat banner berada di luar viewport atau tab tersembunyi
        const bannerEl = document.getElementById('promoBanner');
        let isBannerVisible = !('IntersectionObserver' in window);

        function stopAutoSlide() {
            if (slideInterval) {
                clearInterval(slideInterval);
                slideInterval = null;
            }
        }

        function restartAutoSlide() {
            stopAutoSlide();
            if (slides.length <= 1 || !isBannerVisible || document.hidden) return;
            slideInterval = setInterval(() => {
                const next = (currentSlide + 1) % slides.length;
                goToSlide(next);
            }, 5000);
        }

        if (bannerEl && 'IntersectionObserver' in window) {
            const promoObs = new IntersectionObserver(
                (entries) => {
                    isBannerVisible = entries.some((entry) => entry.isIntersecting);
                    if (isBannerVisible && !document.hidden) restartAutoSlide();
                    else stopAutoSlide();
                },
                { threshold: 0.05 }
            );
            promoObs.observe(bannerEl);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopAutoSlide();
            else if (isBannerVisible) restartAutoSlide();
        });

        restartAutoSlide();
    }

    // 2. Real-Time Countdown Timer (Hemat CPU: hitung dari target timestamp + jeda saat offscreen)
    function initCountdown() {
        const daysEl = document.getElementById('cdDays');
        const hoursEl = document.getElementById('cdHours');
        const minsEl = document.getElementById('cdMinutes');
        const timerWrap = document.getElementById('countdownTimer');

        if (!daysEl || !hoursEl || !minsEl) return;

        const cdCfg = (window.__AMANMART_CONTENT__ && window.__AMANMART_CONTENT__.countdown) || {};
        let totalSeconds = (1 * 86400) + (15 * 3600) + (30 * 60);

        if (cdCfg.end_datetime && String(cdCfg.end_datetime).trim() !== '') {
            const targetMs = Date.parse(cdCfg.end_datetime);
            if (!Number.isNaN(targetMs)) {
                totalSeconds = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
            }
        } else if (
            typeof cdCfg.days === 'number' ||
            typeof cdCfg.hours === 'number' ||
            typeof cdCfg.minutes === 'number'
        ) {
            const d = Math.max(0, Number(cdCfg.days || 0));
            const h = Math.max(0, Number(cdCfg.hours || 0));
            const m = Math.max(0, Number(cdCfg.minutes || 0));
            totalSeconds = (d * 86400) + (h * 3600) + (m * 60);
        }

        const endTimestampMs = Date.now() + totalSeconds * 1000;
        let lastKey = '';
        let cdInterval = null;
        let isCdVisible = !('IntersectionObserver' in window);

        function renderClock() {
            const rem = Math.max(0, Math.floor((endTimestampMs - Date.now()) / 1000));
            const d = Math.floor(rem / 86400);
            const h = Math.floor((rem % 86400) / 3600);
            const m = Math.floor((rem % 3600) / 60);
            const key = `${d}:${h}:${m}`;
            // PERF: Tulis ke DOM hanya saat nilai hari/jam/menit benar-benar berubah
            if (key !== lastKey) {
                lastKey = key;
                daysEl.textContent = String(d);
                hoursEl.textContent = String(h).padStart(2, '0');
                minsEl.textContent = String(m).padStart(2, '0');
            }
            if (rem <= 0 && cdInterval !== null) {
                clearInterval(cdInterval);
                cdInterval = null;
            }
        }

        const syncClock = () => {
            if (isCdVisible && !document.hidden) {
                renderClock();
                if (cdInterval === null && endTimestampMs > Date.now()) {
                    cdInterval = setInterval(renderClock, 1000);
                }
            } else if (cdInterval !== null) {
                clearInterval(cdInterval);
                cdInterval = null;
            }
        };

        renderClock();
        if (timerWrap && 'IntersectionObserver' in window) {
            const cdObs = new IntersectionObserver(
                (entries) => {
                    isCdVisible = entries.some((entry) => entry.isIntersecting);
                    syncClock();
                },
                { threshold: 0.01 }
            );
            cdObs.observe(timerWrap);
        } else {
            syncClock();
        }
        document.addEventListener('visibilitychange', syncClock);
    }

    // 3. Interaksi Kartu Kategori & Modal
    function initCategoryCards() {
        const categoryMap = getCategoryMap();
        document.querySelectorAll('.cat-card').forEach((card) => {
            const img = card.querySelector('img');
            if (img) {
                const handleCatImgErr = () => {
                    if (img.dataset.fallbackApplied === '1') return;
                    img.dataset.fallbackApplied = '1';
                    img.src = FALLBACK_IMG;
                };
                img.addEventListener('error', handleCatImgErr);
                if (img.complete && img.naturalWidth === 0) handleCatImgErr();
            }

            const openHandler = () => {
                if (card.dataset.skipNextClick === '1') {
                    card.dataset.skipNextClick = '';
                    return;
                }
                const key = card.dataset.category;
                const data = categoryMap[key];
                if (data) openModal(data);
            };

            card.addEventListener('click', openHandler);
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openHandler();
                }
            });
        });
    }

    function openModal(item) {
        const modal = document.getElementById('infoModal');
        if (!modal || !item) return;

        const modalImg = document.getElementById('modalImg');
        const modalBadge = document.getElementById('modalBadge');
        const modalTitle = document.getElementById('modalTitle');
        const modalDesc = document.getElementById('modalDesc');
        const modalProducts = document.getElementById('modalProducts');
        const modalWaLink = document.getElementById('modalWaLink');

        if (modalImg) {
            modalImg.dataset.fallbackApplied = '';
            modalImg.src = item.image || FALLBACK_IMG;
            modalImg.onerror = () => {
                if (modalImg.dataset.fallbackApplied === '1') return;
                modalImg.dataset.fallbackApplied = '1';
                modalImg.src = FALLBACK_IMG;
            };
        }

        if (modalBadge) modalBadge.textContent = item.badge || 'Amanmart';
        if (modalTitle) modalTitle.textContent = item.title || '';
        if (modalDesc) modalDesc.textContent = item.description || '';

        if (modalProducts) {
            modalProducts.innerHTML = '';
            (item.products || []).forEach((prod) => {
                const tag = document.createElement('span');
                tag.textContent = prod;
                modalProducts.appendChild(tag);
            });
        }

        if (modalWaLink) {
            const waNumber = document.body.dataset.wa || '628122535888';
            const message = encodeURIComponent(`Halo Amanmart, saya ingin info lebih lanjut mengenai "${item.title}".`);
            modalWaLink.href = `https://wa.me/${waNumber}?text=${message}`;
        }

        modal.hidden = false;
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        const modal = document.getElementById('infoModal');
        if (modal) modal.hidden = true;
        document.body.style.overflow = '';
    }

    function initModalEvents() {
        const modal = document.getElementById('infoModal');
        const closeBtn = document.getElementById('closeModalBtn');

        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeModal();
            });
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeModal();
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initHeroSlider();
        initCountdown();
        initCategoryCards();
        initModalEvents();
    });
})();

(() => {
    'use strict';

    const FALLBACK_SVG =
        "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
            <rect width="600" height="400" fill="#E6F4EA"/>
            <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
                  font-family="sans-serif" font-size="22" font-weight="700" fill="#24933F">
                Promo Amanmart
            </text>
        </svg>`);

    // 1. Real-time Countdown Timer (Tersinkronisasi dengan Admin Studio / Countdown Beranda)
    function initPromoCountdown() {
        const daysEl = document.getElementById('timerDays');
        const hoursEl = document.getElementById('timerHours');
        const minsEl = document.getElementById('timerMinutes');

        if (!daysEl || !hoursEl || !minsEl) return;

        const cd = (window.__AMANMART_CONTENT__ && window.__AMANMART_CONTENT__.countdown) || null;
        let remainingSeconds = (9 * 86400) + (14 * 3600) + (45 * 60);

        if (cd && typeof cd === 'object') {
            const endStr = typeof cd.end_datetime === 'string' ? cd.end_datetime.trim() : '';
            const targetTs = endStr ? new Date(endStr).getTime() : NaN;
            if (endStr && !Number.isNaN(targetTs)) {
                remainingSeconds = Math.max(0, Math.floor((targetTs - Date.now()) / 1000));
            } else {
                const d = Math.max(0, Number(cd.days) || 0);
                const h = Math.max(0, Number(cd.hours) || 0);
                const m = Math.max(0, Number(cd.minutes) || 0);
                remainingSeconds = (d * 86400) + (h * 3600) + (m * 60);
            }
        }

        // PERF: Hitung dari timestamp akhir & jeda timer saat tab/elemen tidak terlihat
        const endTimestampMs = Date.now() + remainingSeconds * 1000;
        let lastKey = '';
        let promoCdTimer = null;
        let isTimerVisible = !('IntersectionObserver' in window);

        function updateDisplay() {
            const rem = Math.max(0, Math.floor((endTimestampMs - Date.now()) / 1000));
            const d = Math.floor(rem / 86400);
            const h = Math.floor((rem % 86400) / 3600);
            const m = Math.floor((rem % 3600) / 60);
            const key = `${d}:${h}:${m}`;
            if (key !== lastKey) {
                lastKey = key;
                daysEl.textContent = String(d).padStart(2, '0');
                hoursEl.textContent = String(h).padStart(2, '0');
                minsEl.textContent = String(m).padStart(2, '0');
            }
            if (rem <= 0 && promoCdTimer !== null) {
                clearInterval(promoCdTimer);
                promoCdTimer = null;
            }
        }

        const syncPromoClock = () => {
            if (isTimerVisible && !document.hidden) {
                updateDisplay();
                if (promoCdTimer === null && endTimestampMs > Date.now()) {
                    promoCdTimer = setInterval(updateDisplay, 1000);
                }
            } else if (promoCdTimer !== null) {
                clearInterval(promoCdTimer);
                promoCdTimer = null;
            }
        };

        updateDisplay();
        const wrap = daysEl.closest('.countdown-wrapper') || daysEl;
        if ('IntersectionObserver' in window) {
            const obs = new IntersectionObserver(
                (entries) => {
                    isTimerVisible = entries.some((entry) => entry.isIntersecting);
                    syncPromoClock();
                },
                { threshold: 0.01 }
            );
            obs.observe(wrap);
        } else {
            syncPromoClock();
        }
        document.addEventListener('visibilitychange', syncPromoClock);
    }

    // 2. Lightbox Zoom Poster Flyer (Mendukung Mailer Kiri & Mailer Kotak Kanan)
    function initFlyerLightbox() {
        const flyerCard = document.getElementById('flyerCard');
        const bannerCard = document.getElementById('headlineBannerCard');
        const flyerImg = document.getElementById('flyerPosterImg');
        const bannerImg = document.getElementById('headlineBannerImg');
        const lightbox = document.getElementById('flyerLightbox');
        const lightboxImg = document.getElementById('lightboxImg');
        const lightboxContent = document.getElementById('lightboxContent');
        const lightboxList = document.getElementById('lightboxList');
        const closeBtn = document.getElementById('closeLightboxBtn');

        if (!lightbox) return;

        const openLightbox = (imgSrc, posterOnly = false) => {
            if (lightboxImg && imgSrc) {
                lightboxImg.src = imgSrc;
            }
            if (lightboxContent && lightboxList) {
                lightboxContent.classList.toggle('is-poster-only', posterOnly);
                lightboxList.hidden = posterOnly;
            }
            lightbox.hidden = false;
            document.body.style.overflow = 'hidden';
        };

        const closeLightbox = () => {
            lightbox.hidden = true;
            document.body.style.overflow = '';
        };

        if (flyerCard) {
            const isFullLeft = flyerCard.classList.contains('is-full-mailer');
            flyerCard.addEventListener('click', () => {
                openLightbox(flyerImg ? flyerImg.src : '', isFullLeft);
            });
            flyerCard.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openLightbox(flyerImg ? flyerImg.src : '', isFullLeft);
                }
            });
        }

        if (bannerCard && bannerCard.classList.contains('is-full-mailer')) {
            bannerCard.addEventListener('click', () => {
                openLightbox(bannerImg ? bannerImg.src : '', true);
            });
            bannerCard.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openLightbox(bannerImg ? bannerImg.src : '', true);
                }
            });
        }

        if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeLightbox();
        });
    }

    // 3. Fallback Error Handling untuk Semua Gambar
    function initImageSafety() {
        document.querySelectorAll('img').forEach((img) => {
            img.addEventListener('error', () => {
                if (img.src !== FALLBACK_SVG) {
                    img.src = FALLBACK_SVG;
                }
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initPromoCountdown();
        initFlyerLightbox();
        initImageSafety();
    });
})();

/**
 * Amanmart Section 4: News & Artikel Editorial Engine + Pop-Down Semicircle Arch
 * Terintegrasi langsung dengan Dashboard Admin (/admin -> News & Artikel)
 */
(() => {
    'use strict';

    const BOOKMARK_KEY = 'amanmart_saved_articles_v1';
    const FALLBACK_IMG =
        'data:image/svg+xml;charset=UTF-8,' +
        encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#E6F4EA"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="800" fill="#24933F">Amanmart Artikel</text></svg>');
    const FALLBACK_AVATAR =
        'data:image/svg+xml;charset=UTF-8,' +
        encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#24933F"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">A</text></svg>');

    function escapeHtml(str) {
        if (typeof str !== 'string') return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function toneClassForCategory(cat) {
        const lower = (cat || '').toLowerCase();
        if (lower.includes('tips') || lower.includes('promo')) return 'tone-orange';
        if (lower.includes('resep') || lower.includes('nutrisi') || lower.includes('gaya')) return 'tone-amber';
        if (lower.includes('umkm') || lower.includes('komunitas')) return 'tone-teal';
        return '';
    }

    function showArticleToast(msg) {
        const container = document.getElementById('catalogToastContainer');
        if (!container) return;
        const el = document.createElement('div');
        el.className = 'catalog-toast';
        el.textContent = msg;
        container.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transition = 'opacity 0.25s ease';
            setTimeout(() => el.remove(), 260);
        }, 2400);
    }

    function loadSavedBookmarks() {
        try {
            const raw = localStorage.getItem(BOOKMARK_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function persistBookmarks(ids) {
        try {
            localStorage.setItem(BOOKMARK_KEY, JSON.stringify(ids));
        } catch (e) {}
    }

    function initArticleArchPop() {
        const archEl = document.getElementById('amArticleArchPop');
        const sectionEl = document.getElementById('article');
        if (!archEl || !sectionEl) return;

        let rafId = null;
        const evaluate = () => {
            rafId = null;
            const rect = sectionEl.getBoundingClientRect();
            const vh = window.innerHeight || document.documentElement.clientHeight;
            // Muncul pop kebawah tepat sebelum masuk section #article, dan hilang saat pindah ke section lain
            const approachingOrInside = rect.top <= vh * 0.9 && rect.bottom >= 220;
            archEl.classList.toggle('is-visible', approachingOrInside);
        };

        const schedule = () => {
            if (rafId === null) {
                rafId = window.requestAnimationFrame(evaluate);
            }
        };

        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule, { passive: true });
        evaluate();
    }

    function initArticlesSection() {
        const sectionEl = document.getElementById('article');
        if (!sectionEl) return;

        const rawArticles =
            window.__AMANMART_CONTENT__ && Array.isArray(window.__AMANMART_CONTENT__.articles)
                ? window.__AMANMART_CONTENT__.articles
                : [];

        const articles = rawArticles.filter((a) => a && typeof a === 'object' && a.title);

        let selectedCategory = 'Semua';
        let searchQuery = '';
        let showAll = false;
        let largeFont = false;
        let bookmarkedIds = loadSavedBookmarks();

        const pillsWrap = document.getElementById('amArtCategoryPills');
        const heroWrap = document.getElementById('amArtHeroWrap');
        const gridEl = document.getElementById('amArtGrid');
        const emptyEl = document.getElementById('amArtEmptyState');
        const searchInput = document.getElementById('amArtSearchInput');
        const bookmarkBadge = document.getElementById('amArtBookmarkBadge');
        const toggleLabel = document.getElementById('amArtToggleLabel');
        const toggleArrow = document.getElementById('amArtToggleArrow');

        function getHeroArticle() {
            return articles.find((a) => a.featured) || articles[0] || null;
        }

        function getCardArticles(hero) {
            if (!hero) return [];
            return articles.filter((a) => a.id !== hero.id);
        }

        function getCategories() {
            const set = new Set(['Semua']);
            articles.forEach((a) => {
                if (a.category) set.add(a.category);
            });
            return Array.from(set);
        }

        function updateBookmarkBadge() {
            const validIds = bookmarkedIds.filter((id) => articles.some((a) => a.id === id));
            bookmarkedIds = validIds;
            if (!bookmarkBadge) return;
            bookmarkBadge.textContent = String(validIds.length);
            bookmarkBadge.hidden = validIds.length === 0;
        }

        function toggleBookmark(id, ev) {
            if (ev) ev.stopPropagation();
            const idx = bookmarkedIds.indexOf(id);
            if (idx > -1) {
                bookmarkedIds.splice(idx, 1);
                showArticleToast('Artikel dihapus dari daftar tersimpan.');
            } else {
                bookmarkedIds.push(id);
                showArticleToast('Artikel disimpan ke daftar bacaan.');
            }
            persistBookmarks(bookmarkedIds);
            renderAllArticles();
            renderDrawer();
        }

        function shareArticle(title) {
            const shareText = `${title} — Amanmart News & Artikel`;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(`${shareText} (${window.location.href})`).then(
                    () => showArticleToast('Tautan artikel berhasil disalin!'),
                    () => showArticleToast('Artikel siap dibagikan.')
                );
            } else {
                showArticleToast('Artikel siap dibagikan.');
            }
        }

        function renderPills() {
            if (!pillsWrap) return;
            pillsWrap.innerHTML = '';
            // PERF: Gunakan DocumentFragment agar penyisipan tombol kategori hanya 1x reflow
            const frag = document.createDocumentFragment();
            getCategories().forEach((cat) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `am-art-pill${selectedCategory === cat ? ' active' : ''}`;
                btn.textContent = cat;
                btn.addEventListener('click', () => {
                    selectedCategory = cat;
                    renderPills();
                    renderAllArticles();
                });
                frag.appendChild(btn);
            });
            pillsWrap.appendChild(frag);
        }

        function matchesFilters(art) {
            const q = searchQuery.trim().toLowerCase();
            const catOk = selectedCategory === 'Semua' || (art.category || '') === selectedCategory;
            const queryOk =
                !q ||
                (art.title || '').toLowerCase().includes(q) ||
                (art.excerpt || '').toLowerCase().includes(q) ||
                (art.author || '').toLowerCase().includes(q) ||
                (art.badge || '').toLowerCase().includes(q) ||
                (art.category || '').toLowerCase().includes(q);
            return catOk && queryOk;
        }

        function renderAllArticles() {
            const hero = getHeroArticle();
            const cards = getCardArticles(hero);

            // Hero Highlight
            if (heroWrap) {
                if (hero && matchesFilters(hero)) {
                    heroWrap.hidden = false;
                    const isSaved = bookmarkedIds.includes(hero.id);
                    heroWrap.innerHTML = `
                        <article class="am-art-hero-card">
                            <div class="am-art-hero-media" data-open-art="${escapeHtml(hero.id)}">
                                <img src="${escapeHtml(hero.image || FALLBACK_IMG)}" alt="${escapeHtml(hero.title)}" loading="lazy" decoding="async">
                            </div>
                            <div>
                                <div class="am-art-hero-meta">
                                    <span class="am-art-hero-pill">${escapeHtml(hero.badge || 'SOROTAN UTAMA')}</span>
                                    <span>${escapeHtml(hero.read_time || '5 Menit Membaca')}</span>
                                    <span>&bull;</span>
                                    <span>${escapeHtml(hero.date || '')}</span>
                                </div>
                                <h3 class="am-art-hero-title" data-open-art="${escapeHtml(hero.id)}">${escapeHtml(hero.title)}</h3>
                                <p class="am-art-hero-excerpt">${escapeHtml(hero.excerpt || '')}</p>
                                <div class="am-art-hero-foot">
                                    <div class="am-art-author">
                                        <img src="${escapeHtml(hero.author_avatar || FALLBACK_AVATAR)}" alt="${escapeHtml(hero.author || 'Redaksi')}" loading="lazy" decoding="async">
                                        <div>
                                            <strong>Oleh ${escapeHtml(hero.author || 'Redaksi Amanmart')}</strong>
                                            <span> &bull; ${escapeHtml(hero.author_role || 'Redaksi')}</span>
                                        </div>
                                    </div>
                                    <div class="am-art-hero-actions">
                                        <button type="button" class="am-art-btn-primary" data-open-art="${escapeHtml(hero.id)}">
                                            Baca Selengkapnya &rarr;
                                        </button>
                                        <button type="button" class="am-art-icon-circle${isSaved ? ' is-saved' : ''}" data-save-art="${escapeHtml(hero.id)}" aria-label="Simpan artikel">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.1"><path stroke-linecap="round" stroke-linejoin="round" d="M6 4h12a1 1 0 011 1v15l-7-4-7 4V5a1 1 0 011-1z"/></svg>
                                        </button>
                                        <button type="button" class="am-art-icon-circle" data-share-art="${escapeHtml(hero.title)}" aria-label="Bagikan artikel">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" stroke-linecap="round"></path></svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </article>
                    `;
                    heroWrap.querySelectorAll('img').forEach((im) => {
                        im.onerror = () => {
                            im.onerror = null;
                            im.src = im.closest('.am-art-author') ? FALLBACK_AVATAR : FALLBACK_IMG;
                        };
                    });
                    heroWrap.querySelectorAll('[data-open-art]').forEach((el) => {
                        el.addEventListener('click', () => openReaderModal(hero.id));
                    });
                    heroWrap.querySelector('[data-save-art]')?.addEventListener('click', (e) => toggleBookmark(hero.id, e));
                    heroWrap.querySelector('[data-share-art]')?.addEventListener('click', () => shareArticle(hero.title));
                } else {
                    heroWrap.hidden = true;
                    heroWrap.innerHTML = '';
                }
            }

            // Grid Cards
            const filtered = cards.filter(matchesFilters);
            const isDefaultCompact = selectedCategory === 'Semua' && !searchQuery.trim() && !showAll;
            const visible = isDefaultCompact ? filtered.slice(0, 3) : filtered;

            if (toggleLabel && toggleArrow) {
                if (selectedCategory !== 'Semua' || searchQuery.trim()) {
                    toggleLabel.textContent = `${filtered.length} Artikel Ditemukan`;
                    toggleArrow.textContent = '';
                } else {
                    toggleLabel.textContent = showAll ? 'Tampilkan Ringkas' : 'Lihat Semua Artikel';
                    toggleArrow.innerHTML = showAll ? '&uarr;' : '&rarr;';
                }
            }

            if (gridEl) {
                gridEl.innerHTML = '';
                // PERF: Batch DOM insert dengan DocumentFragment + lazy/async untuk semua foto & avatar artikel
                const gridFrag = document.createDocumentFragment();
                visible.forEach((art) => {
                    const isSaved = bookmarkedIds.includes(art.id);
                    const tone = toneClassForCategory(art.category);
                    const card = document.createElement('article');
                    card.className = 'am-art-card';
                    card.innerHTML = `
                        <div>
                            <div class="am-art-card-media" data-open-art="${escapeHtml(art.id)}">
                                <img src="${escapeHtml(art.image || FALLBACK_IMG)}" alt="${escapeHtml(art.title)}" loading="lazy" decoding="async">
                                <button type="button" class="am-art-card-save${isSaved ? ' is-saved' : ''}" data-save-art="${escapeHtml(art.id)}" aria-label="Simpan artikel">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.1"><path stroke-linecap="round" stroke-linejoin="round" d="M6 4h12a1 1 0 011 1v15l-7-4-7 4V5a1 1 0 011-1z"/></svg>
                                </button>
                            </div>
                            <div class="am-art-card-body">
                                <div class="am-art-card-meta">
                                    <span class="am-art-cat-chip ${tone}">${escapeHtml(art.badge || art.category || 'ARTIKEL')}</span>
                                    <span class="am-art-read-time">&bull; ${escapeHtml(art.read_time || '4 min read')}</span>
                                </div>
                                <h4 class="am-art-card-title" data-open-art="${escapeHtml(art.id)}">${escapeHtml(art.title)}</h4>
                                <p class="am-art-card-excerpt">${escapeHtml(art.excerpt || '')}</p>
                            </div>
                        </div>
                        <div class="am-art-card-foot">
                            <div class="am-art-card-author">
                                <img src="${escapeHtml(art.author_avatar || FALLBACK_AVATAR)}" alt="${escapeHtml(art.author || 'Redaksi')}" loading="lazy" decoding="async">
                                <span><strong>${escapeHtml(art.author || 'Redaksi')}</strong> &bull; ${escapeHtml(art.date || '')}</span>
                            </div>
                            <button type="button" class="am-art-read-btn" data-open-art="${escapeHtml(art.id)}">Baca &rarr;</button>
                        </div>
                    `;
                    card.querySelectorAll('img').forEach((im) => {
                        im.onerror = () => {
                            im.onerror = null;
                            im.src = im.closest('.am-art-card-author') ? FALLBACK_AVATAR : FALLBACK_IMG;
                        };
                    });
                    card.querySelectorAll('[data-open-art]').forEach((el) => {
                        el.addEventListener('click', () => openReaderModal(art.id));
                    });
                    card.querySelector('[data-save-art]')?.addEventListener('click', (e) => toggleBookmark(art.id, e));
                    gridFrag.appendChild(card);
                });
                gridEl.appendChild(gridFrag);
            }

            if (emptyEl) {
                emptyEl.hidden = !(visible.length === 0 && (!heroWrap || heroWrap.hidden));
            }

            updateBookmarkBadge();
        }

        // Reader Modal
        const readerModal = document.getElementById('amArticleModal');
        const scrollBox = document.getElementById('amModalScrollBox');
        const progressBar = document.getElementById('amReadingProgressBar');
        let activeReaderId = null;

        function openReaderModal(id) {
            const art = articles.find((a) => a.id === id);
            if (!art || !readerModal) return;
            activeReaderId = id;

            const setTxt = (elId, val) => {
                const el = document.getElementById(elId);
                if (el) el.textContent = val;
            };
            setTxt('amModalTopCategory', art.badge || art.category || 'ARTIKEL');
            setTxt('amModalArticleTitle', art.title || '');
            setTxt('amModalAuthorName', `${art.author || 'Redaksi Amanmart'} — ${art.author_role || 'Tim Redaksi'}`);
            setTxt('amModalMetaInfo', `${art.date || ''} • ${art.read_time || ''}`);

            const av = document.getElementById('amModalAuthorAvatar');
            if (av) {
                av.src = art.author_avatar || FALLBACK_AVATAR;
                av.onerror = () => { av.onerror = null; av.src = FALLBACK_AVATAR; };
            }
            const cov = document.getElementById('amModalArticleImage');
            if (cov) {
                cov.src = art.image || FALLBACK_IMG;
                cov.onerror = () => { cov.onerror = null; cov.src = FALLBACK_IMG; };
            }

            const bodyEl = document.getElementById('amModalArticleContent');
            if (bodyEl) {
                const paras = Array.isArray(art.body) && art.body.length > 0 ? art.body : [art.excerpt || ''];
                bodyEl.innerHTML = paras.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
                bodyEl.classList.toggle('is-large', largeFont);
            }

            const saveBtn = document.getElementById('amModalBookmarkBtn');
            const syncSaveBtn = () => {
                if (!saveBtn) return;
                const saved = bookmarkedIds.includes(id);
                saveBtn.textContent = saved ? '✓ Tersimpan' : 'Simpan';
                saveBtn.classList.toggle('active', saved);
            };
            syncSaveBtn();
            if (saveBtn) {
                saveBtn.onclick = () => {
                    toggleBookmark(id);
                    syncSaveBtn();
                };
            }

            const shareBtn = document.getElementById('amModalShareBtn');
            if (shareBtn) shareBtn.onclick = () => shareArticle(art.title || 'Artikel Amanmart');

            readerModal.hidden = false;
            if (scrollBox) scrollBox.scrollTop = 0;
            // PERF: Gunakan GPU scaleX alih-alih mutasi style.width
            if (progressBar) progressBar.style.transform = 'scaleX(0)';
            document.body.style.overflow = 'hidden';
        }

        function closeReaderModal() {
            if (!readerModal) return;
            readerModal.hidden = true;
            activeReaderId = null;
            document.body.style.overflow = '';
        }

        let readerScrollRaf = null;
        scrollBox?.addEventListener('scroll', () => {
            if (!progressBar || readerScrollRaf !== null) return;
            readerScrollRaf = window.requestAnimationFrame(() => {
                readerScrollRaf = null;
                const max = scrollBox.scrollHeight - scrollBox.clientHeight;
                const ratio = max > 0 ? Math.min(1, Math.max(0, scrollBox.scrollTop / max)) : 1;
                progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
            });
        }, { passive: true });

        const modalBodyContentEl = document.getElementById('amModalArticleContent');
        const readerFontBtnEl = document.getElementById('amReaderFontBtn');
        readerFontBtnEl?.addEventListener('click', () => {
            largeFont = !largeFont;
            modalBodyContentEl?.classList.toggle('is-large', largeFont);
            readerFontBtnEl.classList.toggle('active', largeFont);
        });

        document.getElementById('amModalCloseBtn')?.addEventListener('click', closeReaderModal);
        readerModal?.addEventListener('click', (e) => {
            if (e.target === readerModal) closeReaderModal();
        });

        // Bookmarks Drawer
        const drawer = document.getElementById('amBookmarkDrawer');
        const drawerList = document.getElementById('amBookmarkList');

        function renderDrawer() {
            if (!drawerList) return;
            if (bookmarkedIds.length === 0) {
                drawerList.innerHTML = '<div style="text-align:center;padding:42px 16px;color:#5F7673;font-size:0.86rem;">Belum ada artikel tersimpan.<br>Klik ikon marka buku pada artikel untuk membacanya nanti.</div>';
                return;
            }
            drawerList.innerHTML = '';
            const drawerFrag = document.createDocumentFragment();
            bookmarkedIds.forEach((id) => {
                const art = articles.find((a) => a.id === id);
                if (!art) return;
                const row = document.createElement('div');
                row.className = 'am-art-saved-item';
                row.innerHTML = `
                    <img src="${escapeHtml(art.image || FALLBACK_IMG)}" alt="${escapeHtml(art.title)}" loading="lazy" decoding="async">
                    <div class="am-art-saved-info">
                        <span class="am-art-cat-chip">${escapeHtml(art.badge || art.category || 'ARTIKEL')}</span>
                        <h4>${escapeHtml(art.title)}</h4>
                        <div class="am-art-saved-foot">
                            <span>${escapeHtml(art.read_time || '')}</span>
                            <button type="button" class="am-art-saved-remove">Hapus</button>
                        </div>
                    </div>
                `;
                const im = row.querySelector('img');
                if (im) im.onerror = () => { im.onerror = null; im.src = FALLBACK_IMG; };
                row.querySelector('h4')?.addEventListener('click', () => {
                    if (drawer) drawer.hidden = true;
                    openReaderModal(art.id);
                });
                row.querySelector('.am-art-saved-remove')?.addEventListener('click', () => toggleBookmark(art.id));
                drawerFrag.appendChild(row);
            });
            drawerList.appendChild(drawerFrag);
        }

        document.getElementById('amArtBookmarkBtn')?.addEventListener('click', () => {
            renderDrawer();
            if (drawer) drawer.hidden = false;
        });
        document.getElementById('amCloseDrawerBtn')?.addEventListener('click', () => {
            if (drawer) drawer.hidden = true;
        });
        drawer?.addEventListener('click', (e) => {
            if (e.target === drawer) drawer.hidden = true;
        });

        // Search (debounced 120ms agar ketikan cepat tidak me-render ulang grid di tiap tombol)
        let searchDebounceTimer = null;
        searchInput?.addEventListener('input', () => {
            searchQuery = searchInput.value;
            if (searchDebounceTimer) window.clearTimeout(searchDebounceTimer);
            searchDebounceTimer = window.setTimeout(renderAllArticles, 120);
        });

        document.getElementById('amArtToggleAllBtn')?.addEventListener('click', () => {
            if (selectedCategory !== 'Semua' || searchQuery.trim()) {
                selectedCategory = 'Semua';
                searchQuery = '';
                if (searchInput) searchInput.value = '';
                showAll = false;
                renderPills();
            } else {
                showAll = !showAll;
            }
            renderAllArticles();
        });

        document.getElementById('amArtResetFilterBtn')?.addEventListener('click', () => {
            selectedCategory = 'Semua';
            searchQuery = '';
            showAll = false;
            if (searchInput) searchInput.value = '';
            renderPills();
            renderAllArticles();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (readerModal && !readerModal.hidden) closeReaderModal();
                if (drawer && !drawer.hidden) drawer.hidden = true;
            }
        });

        renderPills();
        renderAllArticles();
        initArticleArchPop();
    }

    document.addEventListener('DOMContentLoaded', initArticlesSection);
})();

/**
 * Amanmart Section About Us (Setelah Beranda Awal #amanmart-hero)
 * - Interactive Tab Switcher (Profil Kami, Visi & Misi, Jaminan Halal)
 * - 3D Tilt Parallax & Glare pada Banner_Amanmart.png
 * - Animated Number Counter via IntersectionObserver
 * - Ambient Floating Particles Canvas
 */
(() => {
    'use strict';

    function initAmanmartAboutSection() {
        const section = document.getElementById('about');
        if (!section) return;

        // 1. Interactive Tab Switcher
        const tabButtons = section.querySelectorAll('.am-about-tab');
        const tabContent = document.getElementById('amAboutTabContent');
        const initialProfilHtml = tabContent ? tabContent.innerHTML : '';

        const tabData = {
            profil: initialProfilHtml || `
                <p>
                    <strong>Amanmart</strong> hadir sebagai jaringan ritel modern terpercaya yang berkomitmen menyediakan kebutuhan sehari-hari keluarga Indonesia dengan jaminan kehalalan produk, kualitas terbaik, dan harga yang tetap bersahabat di kantong.
                </p>
            `,
            visimisi: `
                <ul>
                    <li>Menjadi pelopor ritel halal modern yang paling mudah dijangkau masyarakat luas.</li>
                    <li>Menghadirkan pengalaman belanja bersih, ramah, dan transparan di setiap gerai.</li>
                    <li>Memberdayakan produk UMKM lokal halal agar tumbuh bersama ekosistem ritel nasional.</li>
                </ul>
            `,
            keunggulan: `
                <ul>
                    <li><strong>Kurasi Ketat:</strong> Seluruh produk melewati verifikasi sertifikasi halal resmi.</li>
                    <li><strong>Harga Hemat Harian:</strong> Promo rutin dan harga kompetitif untuk belanja bulanan.</li>
                    <li><strong>Pelayanan Ramah:</strong> Staf terlatih dengan senyum tulus siap membantu kebutuhan Anda.</li>
                </ul>
            `
        };

        tabButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const key = btn.dataset.amAboutTab;
                if (!tabData[key] || !tabContent) return;

                tabButtons.forEach((b) => {
                    b.classList.remove('active');
                    b.setAttribute('aria-selected', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');

                tabContent.style.opacity = '0';
                tabContent.style.transform = 'translateY(8px)';

                setTimeout(() => {
                    tabContent.innerHTML = tabData[key];
                    tabContent.style.opacity = '1';
                    tabContent.style.transform = 'translateY(0)';
                }, 170);
            });
        });

        // 2. 3D Tilt Parallax & Glare pada Banner_Amanmart.png
        const tiltContainer = document.getElementById('amAboutTiltContainer');
        const tiltCard = document.getElementById('amAboutTiltCard');
        const glare = document.getElementById('amAboutGlare');

        if (tiltContainer && tiltCard && glare) {
            let tiltRaf = null;
            let pendingX = 0;
            let pendingY = 0;
            let cachedTiltRect = null;

            // PERF: Cache bounding rect tiltCard saat masuk/resize agar mousemove tidak memicu forced reflow
            const refreshTiltRect = () => { cachedTiltRect = tiltCard.getBoundingClientRect(); };
            const invalidateTiltRect = () => { cachedTiltRect = null; };
            tiltCard.addEventListener('mouseenter', refreshTiltRect, { passive: true });
            tiltCard.addEventListener('touchstart', refreshTiltRect, { passive: true });
            window.addEventListener('scroll', invalidateTiltRect, { passive: true });
            window.addEventListener('resize', invalidateTiltRect, { passive: true });

            const applyTilt = () => {
                tiltRaf = null;
                const rect = cachedTiltRect || (cachedTiltRect = tiltCard.getBoundingClientRect());
                if (!rect.width || !rect.height) return;
                const x = pendingX - rect.left;
                const y = pendingY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = ((y - centerY) / centerY) * -8;
                const rotateY = ((x - centerX) / centerX) * 8;

                tiltCard.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.018)`;
                glare.style.opacity = '1';
                glare.style.background = `radial-gradient(circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(255,255,255,0.28), transparent 65%)`;
            };

            const scheduleTilt = (clientX, clientY) => {
                pendingX = clientX;
                pendingY = clientY;
                if (tiltRaf === null) {
                    tiltRaf = window.requestAnimationFrame(applyTilt);
                }
            };

            const resetTilt = () => {
                if (tiltRaf !== null) {
                    window.cancelAnimationFrame(tiltRaf);
                    tiltRaf = null;
                }
                cachedTiltRect = null;
                tiltCard.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
                glare.style.opacity = '0';
            };

            tiltCard.addEventListener('mousemove', (e) => scheduleTilt(e.clientX, e.clientY), { passive: true });
            tiltCard.addEventListener('touchmove', (e) => {
                if (e.touches && e.touches.length > 0) {
                    scheduleTilt(e.touches[0].clientX, e.touches[0].clientY);
                }
            }, { passive: true });
            tiltCard.addEventListener('mouseleave', resetTilt);
            tiltCard.addEventListener('touchend', resetTilt);
        }

        // 3. Animated Number Counter (Scroll-Triggered)
        const counters = section.querySelectorAll('.am-about-stat-num');
        const duration = 1500;

        const runCounter = (el) => {
            const target = Number(el.getAttribute('data-target') || 0);
            const suffix = el.getAttribute('data-suffix') || '';
            const startTime = performance.now();

            const tick = (now) => {
                const progress = Math.min((now - startTime) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 4);
                const current = Math.floor(eased * target);
                el.textContent = current.toLocaleString('id-ID') + suffix;
                if (progress < 1) {
                    window.requestAnimationFrame(tick);
                } else {
                    el.textContent = target.toLocaleString('id-ID') + suffix;
                }
            };
            window.requestAnimationFrame(tick);
        };

        if ('IntersectionObserver' in window) {
            const counterObserver = new IntersectionObserver(
                (entries, obs) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            runCounter(entry.target);
                            obs.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.3 }
            );
            counters.forEach((c) => counterObserver.observe(c));
        } else {
            counters.forEach(runCounter);
        }

        // 4. Ambient Floating Particles Canvas (Auto-stop total saat di luar viewport / tab tersembunyi)
        const canvas = document.getElementById('amAboutParticles');
        const ctx = canvas ? canvas.getContext('2d') : null;
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (canvas && ctx && !prefersReduced) {
            let particles = [];
            let isSectionVisible = false;
            let rafId = null;
            let resizeTimer = null;
            let lastTime = 0;

            const resize = () => {
                canvas.width = section.offsetWidth;
                canvas.height = section.offsetHeight;
            };
            resize();
            window.addEventListener('resize', () => {
                if (resizeTimer) window.clearTimeout(resizeTimer);
                resizeTimer = window.setTimeout(resize, 160);
            }, { passive: true });

            const count = window.innerWidth <= 640 ? 12 : 22;
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    r: Math.random() * 2.4 + 0.9,
                    dx: (Math.random() - 0.5) * 0.42,
                    dy: (Math.random() - 0.5) * 0.42,
                    alpha: Math.random() * 0.48 + 0.14
                });
            }

            const animate = (now) => {
                rafId = null;
                if (!isSectionVisible || document.hidden) return;
                rafId = window.requestAnimationFrame(animate);
                if (lastTime && (now - lastTime) < 31) return;
                lastTime = now;

                ctx.clearRect(0, 0, canvas.width, canvas.height);
                for (let i = 0; i < particles.length; i++) {
                    const p = particles[i];
                    p.x += p.dx;
                    p.y += p.dy;
                    if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
                    if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(36, 147, 63, ${(p.alpha * 0.45).toFixed(2)})`;
                    ctx.fill();
                }
            };

            const startLoop = () => {
                if (rafId !== null || !isSectionVisible || document.hidden) return;
                lastTime = 0;
                rafId = window.requestAnimationFrame(animate);
            };

            const stopLoop = () => {
                if (rafId !== null) {
                    window.cancelAnimationFrame(rafId);
                    rafId = null;
                }
            };

            const syncAboutActive = () => {
                const active = isSectionVisible && !document.hidden;
                // PERF: Jeda CSS ambient glow, pulse dot & floating caption bersamaan dengan canvas partikel
                section.classList.toggle('is-offscreen', !active);
                if (active) startLoop();
                else stopLoop();
            };

            if ('IntersectionObserver' in window) {
                const visObs = new IntersectionObserver(
                    (entries) => {
                        isSectionVisible = entries.some((e) => e.isIntersecting);
                        syncAboutActive();
                    },
                    { threshold: 0.01 }
                );
                visObs.observe(section);
            } else {
                isSectionVisible = true;
                syncAboutActive();
            }

            document.addEventListener('visibilitychange', syncAboutActive);
        } else if ('IntersectionObserver' in window) {
            const aboutCssObs = new IntersectionObserver(
                (entries) => {
                    const visible = entries.some((e) => e.isIntersecting);
                    section.classList.toggle('is-offscreen', !visible);
                },
                { threshold: 0.01 }
            );
            aboutCssObs.observe(section);
        }

        // 5. Interactive Toast on Jelajahi Gerai CTA
        const exploreBtn = document.getElementById('amAboutExploreBtn');
        exploreBtn?.addEventListener('click', () => {
            const toastWrap = document.getElementById('catalogToastContainer');
            if (!toastWrap) return;
            const toast = document.createElement('div');
            toast.className = 'catalog-toast';
            toast.textContent = 'Selamat datang di Amanmart — Pilihan Aman Belanja Halal & Terjangkau!';
            toastWrap.appendChild(toast);
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transition = 'opacity 0.25s ease';
                setTimeout(() => toast.remove(), 260);
            }, 3000);
        });
    }

    document.addEventListener('DOMContentLoaded', initAmanmartAboutSection);
})();

/* ==========================================================================
   OUR LOCATION AMANMART — INTERACTIVE ENGINE (#our-location)
   - Live Jakarta (WIB) Clock & Open/Close Status (auto-paused saat offscreen)
   - Branch Switcher (Kranggan & Kalimalang) + One-Click Copy + Micro-Toast
   - Interactive Emerald SVG Architectural Blueprint & Landmark Drawer
   - rAF-throttled Spotlight & Magnetic CTAs (tanpa layout thrashing)
   ========================================================================== */
(() => {
    'use strict';

    function initAmanmartLocationSection() {
        const section = document.getElementById('our-location');
        if (!section) return;

        const BRANCHES = {
            kranggan: {
                id: 'kranggan',
                tabId: 'am-tab-kranggan',
                code: 'CABANG 01 • KOTA BEKASI',
                region: 'JAWA BARAT 17432',
                name: 'Aman Mart Kranggan',
                address: 'MW2C+6X8, Jl. Raya Kranggan, RT.004/RW.009, Jatiraden, Kec. Jatisampurna, Kota Bekasi, Jawa Barat 17432',
                lat: -6.3494,
                lng: 106.9224,
                coordsText: '-6.3494, 106.9224',
                hudCoords: '6.3494° S, 106.9224° E',
                hoursLabel: 'Setiap Hari, 08.00 – 20.00 WIB',
                openHour: 8,
                closeHour: 20,
                phone: '0852-1127-8834',
                phoneHref: 'tel:+6285211278834',
                gmapsUrl: 'https://maps.app.goo.gl/U1KNhAm1qC7rZhLj6',
                wazeUrl: 'https://waze.com/ul?ll=-6.3494,106.9224&navigate=yes',
                roads: [
                    { d: 'M 40 275 Q 190 240 325 180 T 605 92', label: 'JL. RAYA KRANGGAN', lx: 382, ly: 138, rot: -23, primary: true },
                    { d: 'M 75 62 Q 160 120 225 225 T 290 340', label: 'KORIDOR JORR', lx: 120, ly: 112, rot: 46, primary: false },
                    { d: 'M 325 180 Q 430 225 570 285', label: 'ARAH CIBUBUR / TRANSYOGI', lx: 468, ly: 256, rot: 22, primary: false }
                ],
                landmarks: [
                    {
                        id: 'store',
                        kind: 'GERAI UTAMA',
                        name: 'Aman Mart Kranggan & Parkir Gerai',
                        shortName: 'AMAN MART',
                        dist: 'On-Site',
                        time: 'Titik Tujuan • Parkir Depan Gerai',
                        note: 'Tepat di tepi Jl. Raya Kranggan dengan area parkir langsung di depan gerai (On-Site Storefront Parking).',
                        x: 325,
                        y: 180,
                        isStore: true
                    },
                    {
                        id: 'toll',
                        kind: 'AKSES TOL',
                        name: 'Gerbang Tol JORR Jatiwarna',
                        shortName: 'TOL JORR JATIWARNA',
                        dist: '~3.8 km',
                        time: '± 10–14 menit berkendara',
                        note: 'Keluar Tol JORR Jatiwarna, ikuti arah Jl. Raya Hankam lalu belok ke koridor Jl. Raya Kranggan.',
                        x: 132,
                        y: 102,
                        isStore: false
                    },
                    {
                        id: 'junction',
                        kind: 'SIMPANG ARTERI',
                        name: 'Simpang Kranggan–Cibubur / Transyogi',
                        shortName: 'SIMPANG TRANSYOGI',
                        dist: '~2.1 km',
                        time: '± 6–9 menit berkendara',
                        note: 'Akses cepat dari arah Alternatif Cibubur / Transyogi menuju Jl. Raya Kranggan.',
                        x: 506,
                        y: 258,
                        isStore: false
                    }
                ]
            },
            kalimalang: {
                id: 'kalimalang',
                tabId: 'am-tab-kalimalang',
                code: 'CABANG 02 • JAKARTA TIMUR',
                region: 'DKI JAKARTA 13450',
                name: 'Aman Mart Kalimalang',
                address: 'HNI PLAZA, Jl. Raya Kalimalang, RT.3/RW.10, Pd. Klp., Kec. Duren Sawit, Kota Jakarta Timur, DKI Jakarta 13450',
                lat: -6.2471,
                lng: 106.9328,
                coordsText: '-6.2471, 106.9328',
                hudCoords: '6.2471° S, 106.9328° E',
                hoursLabel: 'Setiap Hari, 07.00 – 21.00 WIB',
                openHour: 7,
                closeHour: 21,
                phone: null,
                phoneHref: null,
                gmapsUrl: 'https://maps.app.goo.gl/FGjjqsGiutUNbMf49',
                wazeUrl: 'https://waze.com/ul?ll=-6.2471,106.9328&navigate=yes',
                roads: [
                    { d: 'M 35 190 L 605 168', label: 'JL. RAYA KALIMALANG', lx: 435, ly: 158, rot: -2, primary: true },
                    { d: 'M 35 212 L 605 192', label: 'SALURAN KALIMALANG / TOL BECAKAYU', lx: 156, ly: 230, rot: -2, primary: false },
                    { d: 'M 455 45 Q 462 150 478 328', label: 'JL. PONDOK KELAPA RAYA', lx: 486, ly: 96, rot: 85, primary: false }
                ],
                landmarks: [
                    {
                        id: 'store',
                        kind: 'GERAI UTAMA',
                        name: 'Aman Mart Kalimalang (HNI Plaza)',
                        shortName: 'HNI PLAZA',
                        dist: 'On-Site',
                        time: 'Titik Tujuan • Parkir Terpadu',
                        note: 'Berada di kompleks HNI Plaza, Jl. Raya Kalimalang dengan fasilitas parkir terpadu (HNI Plaza Integrated Parking).',
                        x: 310,
                        y: 178,
                        isStore: true
                    },
                    {
                        id: 'toll',
                        kind: 'AKSES TOL',
                        name: 'Exit Tol Becakayu Pondok Kelapa',
                        shortName: 'EXIT BECAKAYU',
                        dist: '~1.2 km',
                        time: '± 4–6 menit berkendara',
                        note: 'Keluar ramp Tol Becakayu Pondok Kelapa lalu lurus menyusuri koridor Jl. Raya Kalimalang.',
                        x: 150,
                        y: 204,
                        isStore: false
                    },
                    {
                        id: 'junction',
                        kind: 'SIMPANG ARTERI',
                        name: 'Simpang Pondok Kelapa Raya',
                        shortName: 'SIMPANG PD. KELAPA',
                        dist: '~1.5 km',
                        time: '± 5–7 menit berkendara',
                        note: 'Titik temu utama Jl. Pondok Kelapa Raya dengan koridor Kalimalang dari arah Duren Sawit & Bekasi.',
                        x: 465,
                        y: 173,
                        isStore: false
                    }
                ]
            }
        };

        let activeBranchKey = 'kranggan';
        let activeLandmarkId = 'store';
        let toastTimer = null;

        const elClock = document.getElementById('am-loc-clock');
        const elStatusBadge = document.getElementById('am-loc-status-badge');
        const elStatusText = document.getElementById('am-loc-status-text');
        const elPanel = document.getElementById('am-loc-panel');
        const elTabs = section.querySelectorAll('.am-loc-tab');

        const elBranchCode = document.getElementById('am-loc-branch-code');
        const elBranchRegion = document.getElementById('am-loc-branch-region');
        const elBranchName = document.getElementById('am-loc-branch-name');
        const elAddress = document.getElementById('am-loc-address');
        const elCoords = document.getElementById('am-loc-coords');
        const elHours = document.getElementById('am-loc-hours');
        const elPhoneRow = document.getElementById('am-loc-phone-row');
        const elPhoneLink = document.getElementById('am-loc-phone-link');
        const elLandmarksList = document.getElementById('am-loc-landmarks-list');
        const elGmapsBtn = document.getElementById('am-loc-gmaps-btn');
        const elWazeBtn = document.getElementById('am-loc-waze-btn');

        const elBlueprint = document.getElementById('am-loc-blueprint');
        const elHudCoord = document.getElementById('am-loc-hud-coord');
        const elSvg = document.getElementById('am-loc-svg');
        const elDrawerKind = document.getElementById('am-loc-drawer-kind');
        const elDrawerTime = document.getElementById('am-loc-drawer-time');
        const elDrawerTitle = document.getElementById('am-loc-drawer-title');
        const elDrawerNote = document.getElementById('am-loc-drawer-note');
        const elDrawerDist = document.getElementById('am-loc-drawer-dist');

        const elToast = document.getElementById('am-loc-toast');
        const elToastText = document.getElementById('am-loc-toast-text');
        const btnCopyAddress = document.getElementById('am-loc-copy-address');
        const btnCopyCoords = document.getElementById('am-loc-copy-coords');
        const btnCopyPhone = document.getElementById('am-loc-copy-phone');

        if (!elPanel || !elSvg || !elLandmarksList) return;

        const pad2 = (n) => (n < 10 ? '0' + n : String(n));

        function getJakartaTimeParts() {
            const now = new Date();
            try {
                const fmt = new Intl.DateTimeFormat('en-GB', {
                    timeZone: 'Asia/Jakarta',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false
                });
                const parts = fmt.formatToParts(now);
                const map = {};
                for (let i = 0; i < parts.length; i++) {
                    map[parts[i].type] = parts[i].value;
                }
                let h = parseInt(map.hour, 10);
                if (h === 24) h = 0;
                const m = parseInt(map.minute, 10);
                const s = parseInt(map.second, 10);
                return { h, m, s, formatted: `${pad2(h)}:${map.minute}:${map.second} WIB` };
            } catch (e) {
                const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
                const jkt = new Date(utcMs + 7 * 3600000);
                const hh = jkt.getHours();
                const mm = jkt.getMinutes();
                const ss = jkt.getSeconds();
                return { h: hh, m: mm, s: ss, formatted: `${pad2(hh)}:${pad2(mm)}:${pad2(ss)} WIB` };
            }
        }

        function updateClockAndStatus() {
            const t = getJakartaTimeParts();
            if (elClock) elClock.textContent = t.formatted;

            const branch = BRANCHES[activeBranchKey];
            const mins = t.h * 60 + t.m;
            const isOpen = mins >= branch.openHour * 60 && mins < branch.closeHour * 60;

            if (elStatusBadge) elStatusBadge.setAttribute('data-open', isOpen ? 'true' : 'false');
            if (elStatusText) {
                elStatusText.textContent = isOpen
                    ? `Buka Sekarang • Tutup ${pad2(branch.closeHour)}.00 WIB`
                    : `Tutup • Buka ${pad2(branch.openHour)}.00 WIB`;
            }
        }

        function showToast(message) {
            if (!elToast || !elToastText) return;
            elToastText.textContent = message;
            elToast.setAttribute('data-visible', 'true');
            if (toastTimer) window.clearTimeout(toastTimer);
            toastTimer = window.setTimeout(() => {
                elToast.setAttribute('data-visible', 'false');
            }, 2400);
        }

        function fallbackCopy(text, cb) {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try {
                document.execCommand('copy');
                cb();
            } catch (e) {}
            document.body.removeChild(ta);
        }

        function copyText(text, btn, label) {
            if (!text || !btn) return;
            const markCopied = () => {
                btn.setAttribute('data-copied', 'true');
                showToast(`${label} berhasil disalin`);
                window.setTimeout(() => {
                    btn.setAttribute('data-copied', 'false');
                }, 1600);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(markCopied).catch(() => fallbackCopy(text, markCopied));
            } else {
                fallbackCopy(text, markCopied);
            }
        }

        function createSvgEl(tag, attrs) {
            const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
            Object.keys(attrs).forEach((key) => el.setAttribute(key, attrs[key]));
            return el;
        }

        function updateDrawer(branch, landmarkId) {
            const found = branch.landmarks.find((l) => l.id === landmarkId) || branch.landmarks[0];
            if (elDrawerKind) elDrawerKind.textContent = found.kind;
            if (elDrawerTime) elDrawerTime.textContent = found.time;
            if (elDrawerTitle) elDrawerTitle.textContent = found.name;
            if (elDrawerNote) elDrawerNote.textContent = found.note;
            if (elDrawerDist) elDrawerDist.textContent = found.dist;
        }

        function selectLandmark(landmarkId) {
            activeLandmarkId = landmarkId;
            const branch = BRANCHES[activeBranchKey];

            elLandmarksList.querySelectorAll('.am-loc-landmark-btn').forEach((btn) => {
                btn.setAttribute('aria-pressed', btn.getAttribute('data-landmark-id') === landmarkId ? 'true' : 'false');
            });

            elSvg.querySelectorAll('.am-loc-svg-pin').forEach((pin) => {
                const match = pin.getAttribute('data-pin-id') === landmarkId;
                pin.setAttribute('data-active', match ? 'true' : 'false');
                const ring = pin.querySelector('.am-pin-ring');
                const dot = pin.querySelector('.am-pin-dot');
                const isStore = pin.getAttribute('data-is-store') === 'true';
                if (ring && !isStore) {
                    ring.setAttribute('stroke', match ? '#4ADE80' : '#ECFDF5');
                }
                if (dot) {
                    dot.setAttribute('fill', match ? '#4ADE80' : '#ECFDF5');
                }
            });

            updateDrawer(branch, landmarkId);
        }

        function renderBlueprint(branch) {
            while (elSvg.firstChild) elSvg.removeChild(elSvg.firstChild);

            const storePin = branch.landmarks[0];

            // Radar concentric rings around store
            [62, 128, 200].forEach((radius, rIdx) => {
                elSvg.appendChild(createSvgEl('circle', {
                    cx: storePin.x,
                    cy: storePin.y,
                    r: radius,
                    fill: 'none',
                    stroke: 'rgba(167, 243, 208, 0.14)',
                    'stroke-width': '1',
                    'stroke-dasharray': rIdx === 1 ? '4 5' : 'none'
                }));
            });

            // Axis crosshairs
            elSvg.appendChild(createSvgEl('line', {
                x1: storePin.x, y1: 12, x2: storePin.x, y2: 348,
                stroke: 'rgba(167, 243, 208, 0.09)', 'stroke-width': '1'
            }));
            elSvg.appendChild(createSvgEl('line', {
                x1: 12, y1: storePin.y, x2: 628, y2: storePin.y,
                stroke: 'rgba(167, 243, 208, 0.09)', 'stroke-width': '1'
            }));

            // Road corridors
            branch.roads.forEach((road) => {
                elSvg.appendChild(createSvgEl('path', {
                    d: road.d,
                    fill: 'none',
                    stroke: road.primary ? 'rgba(236, 253, 245, 0.45)' : 'rgba(167, 243, 208, 0.2)',
                    'stroke-width': road.primary ? '4' : '2',
                    'stroke-linecap': 'round'
                }));

                const txt = createSvgEl('text', {
                    x: road.lx,
                    y: road.ly,
                    fill: road.primary ? 'rgba(236, 253, 245, 0.78)' : 'rgba(167, 199, 184, 0.72)',
                    'font-family': 'ui-monospace, SFMono-Regular, Menlo, monospace',
                    'font-size': '9.5',
                    'letter-spacing': '1.3',
                    transform: `rotate(${road.rot} ${road.lx} ${road.ly})`
                });
                txt.textContent = road.label;
                elSvg.appendChild(txt);
            });

            // Connector dashed lines from store to landmarks
            for (let c = 1; c < branch.landmarks.length; c++) {
                const lmLine = branch.landmarks[c];
                elSvg.appendChild(createSvgEl('line', {
                    x1: storePin.x,
                    y1: storePin.y,
                    x2: lmLine.x,
                    y2: lmLine.y,
                    stroke: 'rgba(74, 222, 128, 0.5)',
                    'stroke-width': '1.3',
                    'stroke-dasharray': '4 4'
                }));
            }

            // Interactive Pins
            branch.landmarks.forEach((lm) => {
                const isSelected = lm.id === activeLandmarkId;
                const g = createSvgEl('g', {
                    class: 'am-loc-svg-pin',
                    tabindex: '0',
                    role: 'button',
                    'aria-label': `${lm.name} (${lm.dist})`,
                    'data-pin-id': lm.id,
                    'data-is-store': lm.isStore ? 'true' : 'false',
                    'data-active': isSelected ? 'true' : 'false'
                });

                g.appendChild(createSvgEl('circle', {
                    class: 'am-pin-halo',
                    cx: lm.x,
                    cy: lm.y,
                    r: lm.isStore ? '24' : '19',
                    fill: 'rgba(74, 222, 128, 0.22)',
                    stroke: '#4ADE80',
                    'stroke-width': '1.2'
                }));

                g.appendChild(createSvgEl('circle', {
                    class: 'am-pin-ring',
                    cx: lm.x,
                    cy: lm.y,
                    r: lm.isStore ? '11' : '8',
                    fill: lm.isStore ? '#24933F' : '#072017',
                    stroke: lm.isStore ? '#ECFDF5' : (isSelected ? '#4ADE80' : '#ECFDF5'),
                    'stroke-width': lm.isStore ? '2.2' : '1.8'
                }));

                if (!lm.isStore) {
                    g.appendChild(createSvgEl('circle', {
                        class: 'am-pin-dot',
                        cx: lm.x,
                        cy: lm.y,
                        r: '2.5',
                        fill: isSelected ? '#4ADE80' : '#ECFDF5'
                    }));
                }

                const labelBgWidth = lm.shortName.length * 6.5 + 16;
                const labelY = lm.y - (lm.isStore ? 28 : 22);
                g.appendChild(createSvgEl('rect', {
                    x: lm.x - labelBgWidth / 2,
                    y: labelY - 11,
                    width: labelBgWidth,
                    height: 17,
                    rx: '4',
                    fill: lm.isStore ? '#24933F' : '#0B2D20',
                    stroke: lm.isStore ? '#4ADE80' : 'rgba(167, 243, 208, 0.32)',
                    'stroke-width': '1'
                }));

                const labelTxt = createSvgEl('text', {
                    x: lm.x,
                    y: labelY + 0.5,
                    'text-anchor': 'middle',
                    fill: '#ECFDF5',
                    'font-family': 'ui-monospace, SFMono-Regular, Menlo, monospace',
                    'font-size': '9.5',
                    'font-weight': '700',
                    'letter-spacing': '0.7'
                });
                labelTxt.textContent = lm.shortName;
                g.appendChild(labelTxt);

                g.addEventListener('click', () => selectLandmark(lm.id));
                g.addEventListener('mouseenter', () => selectLandmark(lm.id));
                g.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectLandmark(lm.id);
                    }
                });

                elSvg.appendChild(g);
            });
        }

        function renderLandmarksList(branch) {
            while (elLandmarksList.firstChild) elLandmarksList.removeChild(elLandmarksList.firstChild);

            branch.landmarks.forEach((lm) => {
                const li = document.createElement('li');
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'am-loc-landmark-btn';
                btn.setAttribute('data-landmark-id', lm.id);
                btn.setAttribute('aria-pressed', lm.id === activeLandmarkId ? 'true' : 'false');

                const nameSpan = document.createElement('span');
                nameSpan.className = 'am-loc-landmark-name';

                const bullet = document.createElement('span');
                bullet.className = 'am-loc-landmark-bullet';
                bullet.setAttribute('aria-hidden', 'true');

                const txt = document.createElement('span');
                txt.textContent = lm.name;

                nameSpan.appendChild(bullet);
                nameSpan.appendChild(txt);

                const distSpan = document.createElement('span');
                distSpan.className = 'am-loc-landmark-dist';
                distSpan.textContent = lm.dist;

                btn.appendChild(nameSpan);
                btn.appendChild(distSpan);
                btn.addEventListener('click', () => selectLandmark(lm.id));

                li.appendChild(btn);
                elLandmarksList.appendChild(li);
            });
        }

        function renderBranch(branchKey) {
            activeBranchKey = branchKey;
            activeLandmarkId = 'store';
            const branch = BRANCHES[branchKey];
            if (!branch) return;

            elTabs.forEach((tab) => {
                tab.setAttribute('aria-selected', tab.getAttribute('data-branch') === branchKey ? 'true' : 'false');
            });

            elPanel.setAttribute('aria-labelledby', branch.tabId);
            if (elBranchCode) elBranchCode.textContent = branch.code;
            if (elBranchRegion) elBranchRegion.textContent = branch.region;
            if (elBranchName) elBranchName.textContent = branch.name;
            if (elAddress) elAddress.textContent = branch.address;
            if (elCoords) elCoords.textContent = branch.coordsText;
            if (elHours) elHours.textContent = branch.hoursLabel;
            if (elHudCoord) elHudCoord.textContent = branch.hudCoords;
            if (elGmapsBtn) elGmapsBtn.href = branch.gmapsUrl;
            if (elWazeBtn) elWazeBtn.href = branch.wazeUrl;

            if (elPhoneRow && elPhoneLink) {
                if (branch.phone) {
                    elPhoneRow.style.display = '';
                    elPhoneLink.textContent = branch.phone;
                    elPhoneLink.href = branch.phoneHref;
                } else {
                    elPhoneRow.style.display = 'none';
                }
            }

            renderLandmarksList(branch);
            renderBlueprint(branch);
            updateDrawer(branch, activeLandmarkId);
            updateClockAndStatus();
        }

        elTabs.forEach((tab) => {
            tab.addEventListener('click', () => {
                const key = tab.getAttribute('data-branch');
                if (key && key !== activeBranchKey) renderBranch(key);
            });
        });

        btnCopyAddress?.addEventListener('click', () => {
            copyText(BRANCHES[activeBranchKey].address, btnCopyAddress, 'Alamat gerai');
        });
        btnCopyCoords?.addEventListener('click', () => {
            copyText(BRANCHES[activeBranchKey].coordsText, btnCopyCoords, 'Koordinat GPS');
        });
        btnCopyPhone?.addEventListener('click', () => {
            const phone = BRANCHES[activeBranchKey].phone;
            if (phone) copyText(phone, btnCopyPhone, 'Nomor telepon');
        });

        // rAF-throttled spotlight inside blueprint (desktop pointer only + cached rect)
        if (elBlueprint) {
            let spotRaf = null;
            let lastPtrX = 0;
            let lastPtrY = 0;
            let cachedBpRect = null;

            const invalidateBpRect = () => { cachedBpRect = null; };
            elBlueprint.addEventListener('pointerenter', () => {
                cachedBpRect = elBlueprint.getBoundingClientRect();
            }, { passive: true });
            window.addEventListener('scroll', invalidateBpRect, { passive: true });
            window.addEventListener('resize', invalidateBpRect, { passive: true });

            elBlueprint.addEventListener('pointermove', (e) => {
                if (e.pointerType !== 'mouse') return;
                lastPtrX = e.clientX;
                lastPtrY = e.clientY;
                if (spotRaf !== null) return;
                spotRaf = window.requestAnimationFrame(() => {
                    spotRaf = null;
                    const rect = cachedBpRect || (cachedBpRect = elBlueprint.getBoundingClientRect());
                    if (!rect.width || !rect.height) return;
                    const x = ((lastPtrX - rect.left) / rect.width) * 100;
                    const y = ((lastPtrY - rect.top) / rect.height) * 100;
                    elBlueprint.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
                    elBlueprint.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
                });
            }, { passive: true });

            elBlueprint.addEventListener('pointerleave', invalidateBpRect, { passive: true });
        }

        // Subtle rAF-throttled magnetic CTA (mouse only + cached rect)
        function attachMagnetic(el) {
            if (!el) return;
            let magRaf = null;
            let lastX = 0;
            let lastY = 0;
            let cachedBtnRect = null;

            el.addEventListener('pointerenter', () => {
                cachedBtnRect = el.getBoundingClientRect();
            }, { passive: true });
            el.addEventListener('pointermove', (e) => {
                if (e.pointerType !== 'mouse') return;
                lastX = e.clientX;
                lastY = e.clientY;
                if (magRaf !== null) return;
                magRaf = window.requestAnimationFrame(() => {
                    magRaf = null;
                    const rect = cachedBtnRect || (cachedBtnRect = el.getBoundingClientRect());
                    const dx = (lastX - (rect.left + rect.width / 2)) * 0.1;
                    const dy = (lastY - (rect.top + rect.height / 2)) * 0.14;
                    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
                });
            }, { passive: true });
            el.addEventListener('pointerleave', () => {
                if (magRaf !== null) {
                    window.cancelAnimationFrame(magRaf);
                    magRaf = null;
                }
                cachedBtnRect = null;
                el.style.transform = 'translate3d(0, 0, 0)';
            });
        }

        attachMagnetic(elGmapsBtn);
        attachMagnetic(elWazeBtn);

        // Initialize + hemat CPU: jalankan interval jam WIB & pulse dot hanya saat section terlihat & tab aktif
        renderBranch('kranggan');

        let clockTimer = null;
        let isLocVisible = false;

        const syncLocActive = () => {
            const active = isLocVisible && !document.hidden;
            section.classList.toggle('is-offscreen', !active);
            if (active) {
                if (clockTimer === null) {
                    updateClockAndStatus();
                    clockTimer = window.setInterval(updateClockAndStatus, 1000);
                }
            } else if (clockTimer !== null) {
                window.clearInterval(clockTimer);
                clockTimer = null;
            }
        };

        if ('IntersectionObserver' in window) {
            const locObs = new IntersectionObserver(
                (entries) => {
                    isLocVisible = entries.some((entry) => entry.isIntersecting);
                    syncLocActive();
                },
                { threshold: 0.01 }
            );
            locObs.observe(section);
        } else {
            isLocVisible = true;
            syncLocActive();
        }

        document.addEventListener('visibilitychange', syncLocActive);
    }

    document.addEventListener('DOMContentLoaded', initAmanmartLocationSection);
})();

/* ==========================================================================
   INSTAGRAM REELS SHOWCASE AMANMART (#amanmart-reels)
   - Terintegrasi langsung dengan data Admin (/admin -> window.__AMANMART_CONTENT__.reels)
   - Auto-deteksi URL Instagram (/reel/ & /p/ Embed), Video MP4, atau Foto
   - Tombol Like Instagram interaktif tepat di tengah setiap kotak hijau video
   - Hemat bandwidth & CPU: lazy-load video/embed saat mendekati layar, auto-pause
     video & animasi marquee saat keluar viewport atau tab tidak aktif
   ========================================================================== */
(() => {
    'use strict';

    const AMANMART_PROFILE_URL =
        'https://www.instagram.com/amanmart.official?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==';
    const REEL_LIKES_KEY = 'amanmart_reel_likes_v1';

    const DEFAULT_REELS_DATA = [
        {
            id: 'reel-1',
            url: 'https://assets.mixkit.co/videos/preview/mixkit-woman-shopping-in-a-supermarket-43528-large.mp4',
            type: 'video',
            instagram_url: AMANMART_PROFILE_URL,
            tag: 'Segar Harian',
            caption: 'Kebutuhan pokok & produk segar pilihan tersedia setiap pagi di gerai Amanmart.',
            likes: 184
        },
        {
            id: 'reel-2',
            url: 'https://assets.mixkit.co/videos/preview/mixkit-fresh-organic-vegetables-on-a-market-stall-42874-large.mp4',
            type: 'video',
            instagram_url: AMANMART_PROFILE_URL,
            tag: 'Sayur & Buah',
            caption: 'Sayuran hijau segar, buah pilihan, dan produk UMKM lokal berkualitas halal.',
            likes: 142
        },
        {
            id: 'reel-3',
            url: 'https://assets.mixkit.co/videos/preview/mixkit-mother-and-daughter-shopping-for-groceries-43534-large.mp4',
            type: 'video',
            instagram_url: AMANMART_PROFILE_URL,
            tag: 'Belanja Keluarga',
            caption: 'Belanja akhir pekan bersama keluarga jadi lebih nyaman, bersih, dan hemat.',
            likes: 216
        },
        {
            id: 'reel-4',
            url: 'https://assets.mixkit.co/videos/preview/mixkit-hands-holding-a-basket-with-fresh-bread-and-vegetables-42882-large.mp4',
            type: 'video',
            instagram_url: AMANMART_PROFILE_URL,
            tag: 'Roti & Dapur',
            caption: 'Roti hangat, bahan masakan lengkap, dan perlengkapan rumah tangga di setiap rak.',
            likes: 165
        },
        {
            id: 'reel-5',
            url: 'https://assets.mixkit.co/videos/preview/mixkit-pouring-fresh-orange-juice-into-a-glass-42869-large.mp4',
            type: 'video',
            instagram_url: AMANMART_PROFILE_URL,
            tag: 'Minuman Segar',
            caption: 'Awali pagi lebih segar dengan minuman dingin, susu, dan promo sarapan pilihan.',
            likes: 129
        }
    ];

    function parsePublicReelItem(raw, idx) {
        const rawUrl = String((raw && (raw.url || raw.videoUrl || raw.instagram_url)) || '').trim();
        const igMatch = rawUrl.match(/(?:https?:\/\/)?(?:www\.)?instagram\.com\/(?:[^/\s]+\/)?(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);

        let type = (raw && raw.type) || 'video';
        let igKind = (raw && raw.ig_kind) || '';
        let shortcode = (raw && raw.shortcode) || '';
        let embedUrl = (raw && raw.embed_url) || '';
        let instagramUrl = (raw && (raw.instagram_url || raw.instagramUrl)) || AMANMART_PROFILE_URL;

        if (igMatch) {
            igKind = igMatch[1].toLowerCase() === 'reels' ? 'reel' : igMatch[1].toLowerCase();
            shortcode = igMatch[2];
            const canonical = `https://www.instagram.com/${igKind}/${shortcode}/`;
            type = 'embed';
            embedUrl = `${canonical}embed/`;
            instagramUrl = canonical;
        } else {
            const cleanPath = rawUrl.replace(/[?#].*$/, '').toLowerCase();
            if (/\.(jpe?g|png|webp|gif|avif)$/.test(cleanPath) || cleanPath.startsWith('assets/images/')) {
                type = 'image';
            } else if (!embedUrl) {
                type = 'video';
            }
        }

        const baseLikes = raw && Number.isFinite(Number(raw.likes)) ? Math.max(0, Math.round(Number(raw.likes))) : (120 + (idx * 19));

        return {
            id: (raw && raw.id) ? String(raw.id) : `reel-${idx + 1}`,
            url: rawUrl,
            type,
            ig_kind: igKind,
            shortcode,
            embed_url: embedUrl,
            instagram_url: instagramUrl,
            tag: (raw && raw.tag) ? String(raw.tag) : (type === 'embed' ? (igKind === 'p' ? 'Instagram Post' : 'Instagram Reel') : 'Reels Amanmart'),
            caption: (raw && raw.caption) ? String(raw.caption) : 'Postingan resmi @amanmart.official di Instagram.',
            likes: baseLikes
        };
    }

    function loadLikedReels() {
        try {
            const parsed = JSON.parse(localStorage.getItem(REEL_LIKES_KEY) || '[]');
            return new Set(Array.isArray(parsed) ? parsed : []);
        } catch (e) {
            return new Set();
        }
    }

    function saveLikedReels(likedSet) {
        try {
            localStorage.setItem(REEL_LIKES_KEY, JSON.stringify(Array.from(likedSet)));
        } catch (e) {}
    }

    function renderInstagramStyledQR(container) {
        if (!container) return;
        const size = 29;
        let hash = 2166136261;
        for (let i = 0; i < AMANMART_PROFILE_URL.length; i++) {
            hash ^= AMANMART_PROFILE_URL.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }

        const pseudoRandom = (r, c) => {
            let n = (hash ^ (r * 374761393 + c * 668265263)) >>> 0;
            n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
            return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
        };

        const isFinderZone = (r, c) =>
            (r <= 7 && c <= 7) ||
            (r <= 7 && c >= size - 8) ||
            (r >= size - 8 && c <= 7);

        const mid = Math.floor(size / 2);
        const isCenterLogoZone = (r, c) => Math.abs(r - mid) <= 3 && Math.abs(c - mid) <= 3;

        let dotsSvg = '';
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (isFinderZone(r, c) || isCenterLogoZone(r, c)) continue;
                const isTiming = (r === 6 || c === 6) && (r + c) % 2 === 0;
                if (isTiming || pseudoRandom(r, c) > 0.48) {
                    dotsSvg += `<circle cx="${c + 0.5}" cy="${r + 0.5}" r="0.39" />`;
                }
            }
        }

        const finderEye = (x, y) => `
            <rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="1.6" fill="none" stroke="url(#amIgQrGrad)" stroke-width="1.05" />
            <circle cx="${x + 3.5}" cy="${y + 3.5}" r="1.45" fill="url(#amIgQrGrad)" />
        `;

        const centerOffset = size / 2;
        container.innerHTML = `
            <svg viewBox="0 0 ${size} ${size}" role="img" aria-label="QR Code Instagram @amanmart.official">
                <defs>
                    <linearGradient id="amIgQrGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#F58529" />
                        <stop offset="45%" stop-color="#DD2A7B" />
                        <stop offset="80%" stop-color="#8134AF" />
                        <stop offset="100%" stop-color="#515BD4" />
                    </linearGradient>
                </defs>
                <g fill="url(#amIgQrGrad)">${dotsSvg}</g>
                ${finderEye(0, 0)}
                ${finderEye(size - 7, 0)}
                ${finderEye(0, size - 7)}
                <g transform="translate(${centerOffset - 2.65}, ${centerOffset - 2.65})">
                    <rect x="0" y="0" width="5.3" height="5.3" rx="1.45" fill="none" stroke="url(#amIgQrGrad)" stroke-width="0.58" />
                    <circle cx="2.65" cy="2.65" r="1.25" fill="none" stroke="url(#amIgQrGrad)" stroke-width="0.56" />
                    <circle cx="4.05" cy="1.25" r="0.34" fill="url(#amIgQrGrad)" />
                </g>
            </svg>
        `;
    }

    function initAmanmartReelsSection() {
        const section = document.getElementById('amanmart-reels');
        const track = document.getElementById('amReelsTrack');
        const qrContainer = document.getElementById('amanmart-qr-container');
        if (!section || !track) return;

        renderInstagramStyledQR(qrContainer);

        // Ambil daftar Reels dari Panel Admin (window.__AMANMART_CONTENT__.reels) dengan fallback aman
        const rawAdminReels =
            window.__AMANMART_CONTENT__ && Array.isArray(window.__AMANMART_CONTENT__.reels)
                ? window.__AMANMART_CONTENT__.reels
                : [];
        const sourceList = rawAdminReels.length > 0 ? rawAdminReels : DEFAULT_REELS_DATA;
        const reelsItems = sourceList
            .map((raw, idx) => parsePublicReelItem(raw, idx))
            .filter((item) => item.url !== '');

        if (reelsItems.length === 0) return;

        const likedSet = loadLikedReels();

        const speakerMutedSVG = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <line x1="23" y1="9" x2="17" y2="15"></line>
                <line x1="17" y1="9" x2="23" y2="15"></line>
            </svg>
        `;

        const speakerUnmutedSVG = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            </svg>
        `;

        const igHeartSVG = `
            <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
        `;

        const videoElements = [];
        const audioButtons = [];
        const iframeElements = [];

        function syncLikeButtonsForId(reelId, baseLikes) {
            const isLiked = likedSet.has(reelId);
            const displayCount = baseLikes + (isLiked ? 1 : 0);
            section.querySelectorAll(`.am-reel-center-like[data-reel-id="${CSS.escape(reelId)}"]`).forEach((btn) => {
                btn.classList.toggle('is-liked', isLiked);
                btn.setAttribute('aria-pressed', isLiked ? 'true' : 'false');
                const countEl = btn.querySelector('.am-reel-like-count');
                if (countEl) countEl.textContent = displayCount.toLocaleString('id-ID');
            });
        }

        function createCenterLikeButton(item) {
            const isLiked = likedSet.has(item.id);
            const displayCount = item.likes + (isLiked ? 1 : 0);
            const likeBtn = document.createElement('button');
            likeBtn.type = 'button';
            likeBtn.className = `am-reel-center-like${isLiked ? ' is-liked' : ''}`;
            likeBtn.dataset.reelId = item.id;
            likeBtn.setAttribute('aria-pressed', isLiked ? 'true' : 'false');
            likeBtn.setAttribute('aria-label', `Sukai ${item.tag} di Instagram`);
            likeBtn.innerHTML = `
                <span class="am-reel-like-circle">${igHeartSVG}</span>
                <span class="am-reel-like-count">${displayCount.toLocaleString('id-ID')}</span>
            `;

            likeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (likedSet.has(item.id)) likedSet.delete(item.id);
                else likedSet.add(item.id);
                saveLikedReels(likedSet);
                syncLikeButtonsForId(item.id, item.likes);
            });

            return likeBtn;
        }

        function createReelCardElement(item, isClone = false) {
            const card = document.createElement('article');
            card.className = 'am-reel-card';
            card.setAttribute('role', 'listitem');
            if (isClone) card.setAttribute('aria-hidden', 'true');

            const inner = document.createElement('div');
            inner.className = 'am-reel-card-inner';

            if (item.type === 'embed' && item.embed_url) {
                card.classList.add('is-embed');
                const embedWrap = document.createElement('div');
                embedWrap.className = 'am-reel-embed-wrapper';

                const loader = document.createElement('div');
                loader.className = 'am-reel-embed-loader';
                loader.setAttribute('aria-hidden', 'true');
                loader.innerHTML = `
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                    <span>Memuat Reel...</span>
                `;

                const iframe = document.createElement('iframe');
                iframe.dataset.src = item.embed_url;
                iframe.loading = 'lazy';
                iframe.setAttribute('scrolling', 'no');
                iframe.setAttribute('frameborder', '0');
                iframe.setAttribute('allowtransparency', 'true');
                iframe.setAttribute('allowfullscreen', 'true');
                iframe.title = `${item.tag} — Amanmart Instagram`;
                iframe.addEventListener('load', () => {
                    embedWrap.classList.add('is-loaded');
                });
                iframeElements.push({ iframe, embedWrap });

                embedWrap.append(loader, iframe);
                inner.appendChild(embedWrap);

                const topBar = document.createElement('div');
                topBar.className = 'am-reel-top-bar';
                topBar.innerHTML = `
                    <span class="am-reel-live-badge"><span class="am-reel-pulse-dot"></span>${item.ig_kind === 'p' ? 'Post' : 'Reels'}</span>
                    <a class="am-reel-open-chip" href="${item.instagram_url}" target="_blank" rel="noopener noreferrer">Buka IG &#8599;</a>
                `;
                topBar.querySelector('.am-reel-open-chip')?.addEventListener('click', (e) => e.stopPropagation());
                inner.appendChild(topBar);
                inner.appendChild(createCenterLikeButton(item));
            } else if (item.type === 'image') {
                const img = document.createElement('img');
                img.className = 'am-reel-photo';
                img.src = item.url;
                img.alt = item.tag || 'Foto Instagram Amanmart';
                img.loading = 'lazy';
                img.decoding = 'async';
                img.addEventListener('error', () => { img.style.opacity = '0'; });

                const topBar = document.createElement('div');
                topBar.className = 'am-reel-top-bar';
                topBar.innerHTML = '<span class="am-reel-live-badge"><span class="am-reel-pulse-dot"></span>Post</span>';

                const overlay = document.createElement('div');
                overlay.className = 'am-reel-bottom-overlay';
                const tagEl = document.createElement('span');
                tagEl.className = 'am-reel-caption-tag';
                tagEl.textContent = item.tag;
                const captionEl = document.createElement('p');
                captionEl.className = 'am-reel-caption-text';
                captionEl.textContent = item.caption;
                const ctaHint = document.createElement('span');
                ctaHint.className = 'am-reel-cta-hint';
                ctaHint.textContent = 'Lihat di Instagram ↗';
                overlay.append(tagEl, captionEl, ctaHint);

                inner.append(img, topBar, createCenterLikeButton(item), overlay);
                card.addEventListener('click', () => {
                    window.open(item.instagram_url || AMANMART_PROFILE_URL, '_blank', 'noopener,noreferrer');
                });
            } else {
                const video = document.createElement('video');
                video.className = 'am-reel-video';
                video.dataset.src = item.url;
                video.muted = true;
                video.loop = true;
                video.playsInline = true;
                video.preload = 'none';
                video.setAttribute('muted', '');
                video.setAttribute('playsinline', '');

                video.addEventListener('error', () => {
                    video.style.opacity = '0';
                });

                videoElements.push(video);

                const topBar = document.createElement('div');
                topBar.className = 'am-reel-top-bar';

                const liveBadge = document.createElement('span');
                liveBadge.className = 'am-reel-live-badge';
                liveBadge.innerHTML = '<span class="am-reel-pulse-dot"></span>Reels';

                const audioBtn = document.createElement('button');
                audioBtn.type = 'button';
                audioBtn.className = 'am-reel-audio-btn';
                audioBtn.setAttribute('aria-label', 'Aktifkan atau matikan suara Reel');
                audioBtn.innerHTML = speakerMutedSVG;
                audioButtons.push(audioBtn);

                audioBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const willUnmute = video.muted;
                    // PERF: Iterasi array ter-cache alih-alih querySelectorAll DOM tiap klik tombol audio
                    videoElements.forEach((v) => { v.muted = true; });
                    audioButtons.forEach((b) => { b.innerHTML = speakerMutedSVG; });

                    if (willUnmute) {
                        if (!video.src && video.dataset.src) video.src = video.dataset.src;
                        video.muted = false;
                        video.play().catch(() => {});
                        audioBtn.innerHTML = speakerUnmutedSVG;
                    }
                });

                topBar.append(liveBadge, audioBtn);

                const overlay = document.createElement('div');
                overlay.className = 'am-reel-bottom-overlay';

                const tagEl = document.createElement('span');
                tagEl.className = 'am-reel-caption-tag';
                tagEl.textContent = item.tag;

                const captionEl = document.createElement('p');
                captionEl.className = 'am-reel-caption-text';
                captionEl.textContent = item.caption;

                const ctaHint = document.createElement('span');
                ctaHint.className = 'am-reel-cta-hint';
                ctaHint.textContent = 'Lihat di Instagram ↗';

                overlay.append(tagEl, captionEl, ctaHint);
                inner.append(video, topBar, createCenterLikeButton(item), overlay);

                card.addEventListener('click', () => {
                    window.open(item.instagram_url || AMANMART_PROFILE_URL, '_blank', 'noopener,noreferrer');
                });
            }

            card.appendChild(inner);
            return card;
        }

        // Pastikan cukup kartu agar marquee -50% selalu mulus meski admin baru memasukkan 1-2 URL
        const repeatCount = reelsItems.length < 4 ? Math.ceil(4 / reelsItems.length) : 1;
        const expandedSet = [];
        for (let r = 0; r < repeatCount; r++) {
            reelsItems.forEach((it) => expandedSet.push(it));
        }

        const frag = document.createDocumentFragment();
        expandedSet.forEach((item) => frag.appendChild(createReelCardElement(item, false)));
        expandedSet.forEach((item) => frag.appendChild(createReelCardElement(item, true)));
        track.innerHTML = '';
        track.appendChild(frag);

        let mediaHydrated = false;
        let isSectionVisible = false;

        const hydrateMedia = () => {
            if (mediaHydrated) return;
            mediaHydrated = true;
            videoElements.forEach((v) => {
                if (v.dataset.src && !v.src) {
                    v.preload = 'metadata';
                    v.src = v.dataset.src;
                }
            });
            // Muat iframe Instagram secara bertahap agar stabil & tidak membuat browser tersendat
            iframeElements.forEach((entry, idx) => {
                const { iframe, embedWrap } = entry;
                if (iframe && iframe.dataset.src && !iframe.src) {
                    window.setTimeout(() => {
                        iframe.src = iframe.dataset.src;
                        window.setTimeout(() => embedWrap.classList.add('is-loaded'), 2200);
                    }, idx * 140);
                }
            });
        };

        const syncPlayback = () => {
            const active = isSectionVisible && !document.hidden;
            section.classList.toggle('is-offscreen', !active);
            videoElements.forEach((v) => {
                if (active) {
                    if (v.src) {
                        const p = v.play();
                        if (p && typeof p.catch === 'function') p.catch(() => {});
                    }
                } else {
                    if (!v.paused) v.pause();
                }
            });
        };

        if ('IntersectionObserver' in window) {
            const preloadObs = new IntersectionObserver(
                (entries) => {
                    if (entries.some((e) => e.isIntersecting)) {
                        hydrateMedia();
                        preloadObs.disconnect();
                    }
                },
                { rootMargin: '320px 0px' }
            );
            preloadObs.observe(section);

            const playObs = new IntersectionObserver(
                (entries) => {
                    isSectionVisible = entries.some((e) => e.isIntersecting);
                    if (isSectionVisible) hydrateMedia();
                    syncPlayback();
                },
                { threshold: 0.02 }
            );
            playObs.observe(section);
        } else {
            hydrateMedia();
            isSectionVisible = true;
            syncPlayback();
        }

        document.addEventListener('visibilitychange', syncPlayback);
    }

    document.addEventListener('DOMContentLoaded', initAmanmartReelsSection);
})();

/* =====================================================================
   CREATIVE KINETIC MAGNETIC & SPOTLIGHT FOOTER ENGINE AMANMART
   Scoped & performance-guarded (rAF throttle + offscreen clock pause)
   ===================================================================== */
(function () {
    function initAmanmartFooter() {
        const footer = document.getElementById('amCreativeFooter');
        if (!footer) return;

        const spotlight = document.getElementById('amFooterSpotlight');
        const magBtn = document.getElementById('amFooterMagBtn');
        const wibClock = document.getElementById('amFooterWibClock');
        const toastEl = document.getElementById('amFooterToast');
        const toastText = document.getElementById('amFooterToastText');
        const copyPills = footer.querySelectorAll('.am-ft-copy-pill');

        const prefersReducedMotion =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const hasFinePointer =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(hover: hover) and (pointer: fine)').matches;

        let toastTimer = null;

        function showToast(message) {
            if (!toastEl || !toastText) return;
            toastText.textContent = message;
            toastEl.classList.add('show');
            if (toastTimer) window.clearTimeout(toastTimer);
            toastTimer = window.setTimeout(() => {
                toastEl.classList.remove('show');
            }, 2400);
        }

        // 1. Efek Spotlight mengikuti posisi kursor / sentuhan (rAF throttle + cached bounding rect)
        if (spotlight) {
            let spotRaf = null;
            let lastClientX = 0;
            let lastClientY = 0;
            let cachedFooterRect = null;

            const invalidateFooterRect = () => { cachedFooterRect = null; };
            footer.addEventListener('mouseenter', () => {
                cachedFooterRect = footer.getBoundingClientRect();
            }, { passive: true });
            footer.addEventListener('touchstart', () => {
                cachedFooterRect = footer.getBoundingClientRect();
            }, { passive: true });
            footer.addEventListener('mouseleave', invalidateFooterRect, { passive: true });
            window.addEventListener('scroll', invalidateFooterRect, { passive: true });
            window.addEventListener('resize', invalidateFooterRect, { passive: true });

            const scheduleSpotlight = (clientX, clientY) => {
                lastClientX = clientX;
                lastClientY = clientY;
                if (spotRaf !== null) return;
                spotRaf = window.requestAnimationFrame(() => {
                    spotRaf = null;
                    const rect = cachedFooterRect || (cachedFooterRect = footer.getBoundingClientRect());
                    const x = lastClientX - rect.left;
                    const y = lastClientY - rect.top;
                    spotlight.style.setProperty('--x', `${x.toFixed(1)}px`);
                    spotlight.style.setProperty('--y', `${y.toFixed(1)}px`);
                });
            };

            if (hasFinePointer) {
                footer.addEventListener('mousemove', (e) => {
                    scheduleSpotlight(e.clientX, e.clientY);
                }, { passive: true });
            }

            footer.addEventListener(
                'touchmove',
                (e) => {
                    if (e.touches && e.touches.length > 0) {
                        scheduleSpotlight(e.touches[0].clientX, e.touches[0].clientY);
                    }
                },
                { passive: true }
            );
        }

        // 2. Efek Tombol Magnetik ("Hubungi WhatsApp") dengan cached rect & GPU translate3d
        if (magBtn) {
            if (hasFinePointer && !prefersReducedMotion) {
                let magRaf = null;
                let magClientX = 0;
                let magClientY = 0;
                let cachedMagRect = null;

                magBtn.addEventListener('mouseenter', () => {
                    cachedMagRect = magBtn.getBoundingClientRect();
                }, { passive: true });

                magBtn.addEventListener('mousemove', (e) => {
                    magClientX = e.clientX;
                    magClientY = e.clientY;
                    if (magRaf !== null) return;
                    magRaf = window.requestAnimationFrame(() => {
                        magRaf = null;
                        const rect = cachedMagRect || (cachedMagRect = magBtn.getBoundingClientRect());
                        const relX = magClientX - rect.left - rect.width / 2;
                        const relY = magClientY - rect.top - rect.height / 2;
                        magBtn.style.transform = `translate3d(${(relX * 0.28).toFixed(2)}px, ${(relY * 0.28).toFixed(2)}px, 0)`;
                    });
                }, { passive: true });

                magBtn.addEventListener('mouseleave', () => {
                    if (magRaf !== null) {
                        window.cancelAnimationFrame(magRaf);
                        magRaf = null;
                    }
                    cachedMagRect = null;
                    magBtn.style.transform = 'translate3d(0px, 0px, 0)';
                });
            }

            magBtn.addEventListener('click', () => {
                showToast('Membuka WhatsApp resmi Amanmart...');
            });
        }

        // 3. Klik untuk Salin Kontak (dengan fallback aman)
        function fallbackCopy(text) {
            const tempInput = document.createElement('textarea');
            tempInput.value = text;
            tempInput.setAttribute('readonly', '');
            tempInput.style.position = 'fixed';
            tempInput.style.top = '-9999px';
            tempInput.style.opacity = '0';
            document.body.appendChild(tempInput);
            tempInput.select();
            try {
                document.execCommand('copy');
            } catch (_) {
                // Abaikan jika browser memblokir execCommand
            }
            document.body.removeChild(tempInput);
        }

        function copyTextSafely(text) {
            if (navigator.clipboard && window.isSecureContext) {
                return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
            }
            return Promise.resolve(fallbackCopy(text));
        }

        const pillTimers = new WeakMap();
        copyPills.forEach((pill) => {
            pill.addEventListener('click', () => {
                const value = pill.getAttribute('data-copy') || '';
                const label = pill.getAttribute('data-label') || 'Kontak';
                const badge = pill.querySelector('.am-ft-copy-badge');
                if (!value) return;

                copyTextSafely(value).then(() => {
                    pill.classList.add('is-copied');
                    if (badge) badge.textContent = 'Tersalin!';
                    showToast(`${label} (${value}) berhasil disalin`);

                    const prev = pillTimers.get(pill);
                    if (prev) window.clearTimeout(prev);
                    pillTimers.set(
                        pill,
                        window.setTimeout(() => {
                            pill.classList.remove('is-copied');
                            if (badge) badge.textContent = 'Salin';
                        }, 2000)
                    );
                });
            });
        });

        // 4. Jam Real-time WIB ("Indonesia • HH:MM:SS WIB") — aktif hanya saat footer terlihat
        if (wibClock) {
            let wibFormatter = null;
            try {
                wibFormatter = new Intl.DateTimeFormat('en-GB', {
                    timeZone: 'Asia/Jakarta',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false
                });
            } catch (_) {
                wibFormatter = null;
            }

            const updateClock = () => {
                const now = new Date();
                let timeStr;
                if (wibFormatter) {
                    timeStr = wibFormatter.format(now);
                } else {
                    const wibDate = new Date(now.getTime() + 7 * 3600 * 1000);
                    const hh = String(wibDate.getUTCHours()).padStart(2, '0');
                    const mm = String(wibDate.getUTCMinutes()).padStart(2, '0');
                    const ss = String(wibDate.getUTCSeconds()).padStart(2, '0');
                    timeStr = `${hh}:${mm}:${ss}`;
                }
                wibClock.textContent = `Indonesia • ${timeStr} WIB`;
            };

            let clockInterval = null;
            let isFooterVisible = false;

            const syncClockState = () => {
                const active = isFooterVisible && !document.hidden;
                footer.classList.toggle('is-offscreen', !active);
                if (active) {
                    updateClock();
                    if (clockInterval === null) {
                        clockInterval = window.setInterval(updateClock, 1000);
                    }
                } else if (clockInterval !== null) {
                    window.clearInterval(clockInterval);
                    clockInterval = null;
                }
            };

            // Isi waktu awal seketika agar tidak tampil "Memuat waktu..."
            updateClock();

            if ('IntersectionObserver' in window) {
                const footerObs = new IntersectionObserver(
                    (entries) => {
                        isFooterVisible = entries.some((entry) => entry.isIntersecting);
                        syncClockState();
                    },
                    { threshold: 0.01 }
                );
                footerObs.observe(footer);
            } else {
                isFooterVisible = true;
                syncClockState();
            }

            document.addEventListener('visibilitychange', syncClockState);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAmanmartFooter);
    } else {
        initAmanmartFooter();
    }
})();