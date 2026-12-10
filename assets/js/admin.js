/**
 * Amanmart Admin Dashboard Script (/admin)
 * Mengelola seluruh kartu pada:
 * 1. Explore Katalog Kami (catalog)
 * 2. Promo Utama & Countdown (promo_slides & countdown)
 * 3. Kategori Unggulan (categories)
 */
(() => {
    'use strict';

    const FALLBACK_SVG =
        'data:image/svg+xml;charset=UTF-8,' +
        encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
            <rect width="600" height="400" fill="#E8F4EC"/>
            <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
                  font-family="sans-serif" font-size="22" font-weight="700" fill="#24933F">
                Amanmart Gambar
            </text>
        </svg>`);

    let state = {
        catalog: [],
        promo_slides: [],
        countdown: {
            title: 'AMBIL PROMO NYA!!!',
            subtitle: 'DAPATKAN DISKONYA!!',
            cta_text: 'COBA SEKARANG',
            cta_link: 'promo-kategori.php',
            days: 1,
            hours: 15,
            minutes: 30,
            end_datetime: ''
        },
        categories: []
    };

    let currentTab = 'catalog';
    let isUploadingImage = false;

    // =========================================================
    // 1. UTILITAS & NOTIFIKASI
    // =========================================================
    function showToast(message, isError = false) {
        const wrap = document.getElementById('admToastContainer');
        if (!wrap) return;
        const el = document.createElement('div');
        el.className = `adm-toast${isError ? ' error' : ''}`;
        el.textContent = message;
        wrap.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transition = 'opacity 0.25s ease';
            setTimeout(() => el.remove(), 260);
        }, 2800);
    }

    function escapeHtml(val) {
        if (typeof val !== 'string') return '';
        return val
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function stripBreakTags(htmlStr) {
        if (typeof htmlStr !== 'string') return '';
        return htmlStr.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').trim();
    }

    function applySafeImg(imgEl, src) {
        if (!imgEl) return;
        imgEl.dataset.fallbackApplied = '';
        imgEl.src = src && src.trim() !== '' ? src.trim() : FALLBACK_SVG;
        imgEl.onerror = () => {
            if (imgEl.dataset.fallbackApplied === '1') return;
            imgEl.dataset.fallbackApplied = '1';
            imgEl.src = FALLBACK_SVG;
        };
    }

    async function apiPost(url, payload) {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        let data = null;
        try {
            data = await res.json();
        } catch (err) {
            throw new Error('Respon server tidak valid.');
        }
        if (res.status === 401) {
            showToast((data && data.message) || 'Sesi berakhir. Silakan login kembali.', true);
            setTimeout(() => window.location.reload(), 900);
            throw new Error('Unauthorized');
        }
        if (!res.ok || !data || !data.success) {
            throw new Error((data && data.message) || 'Terjadi kesalahan saat menyimpan.');
        }
        return data;
    }

    // =========================================================
    // 2. LOGIN SCREEN HANDLER
    // =========================================================
    function initLoginScreen() {
        const form = document.getElementById('admLoginForm');
        if (!form) return;

        const errBox = document.getElementById('admLoginError');
        const userEl = document.getElementById('admUsername');
        const passEl = document.getElementById('admPassword');
        const toggleBtn = document.getElementById('admTogglePass');
        const submitBtn = document.getElementById('admLoginBtn');

        if (toggleBtn && passEl) {
            toggleBtn.addEventListener('click', () => {
                const isPwd = passEl.type === 'password';
                passEl.type = isPwd ? 'text' : 'password';
                toggleBtn.textContent = isPwd ? 'Sembunyi' : 'Lihat';
            });
        }

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (errBox) errBox.hidden = true;

            const username = userEl ? userEl.value.trim() : '';
            const password = passEl ? passEl.value : '';

            if (!username || !password) {
                if (errBox) {
                    errBox.textContent = 'Username dan password wajib diisi.';
                    errBox.hidden = false;
                }
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Memverifikasi...';
            }

            try {
                const res = await fetch('api/content.php?action=admin_login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                const data = await res.json();
                if (res.ok && data && data.success) {
                    window.location.reload();
                } else {
                    if (errBox) {
                        errBox.textContent = (data && data.message) || 'Username atau password salah.';
                        errBox.hidden = false;
                    }
                }
            } catch (err) {
                if (errBox) {
                    errBox.textContent = 'Gagal terhubung ke server autentikasi.';
                    errBox.hidden = false;
                }
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Masuk ke Dashboard';
                }
            }
        });
    }

    // =========================================================
    // 3. DASHBOARD STATE SYNC & RENDERING
    // =========================================================
    async function saveSectionToServer(partialPayload, successMessage) {
        const res = await apiPost('api/content.php?action=save_content', partialPayload);
        if (res.data) {
            state = res.data;
        }
        renderAll();
        if (successMessage) {
            showToast(successMessage);
        }
    }

    function updateCounters() {
        const catCount = state.catalog.length;
        const promoCount = state.promo_slides.length;
        const catgCount = state.categories.length;

        const map = {
            navCountCatalog: catCount,
            statCatalog: catCount,
            navCountPromo: promoCount,
            statPromo: promoCount,
            navCountCategories: catgCount,
            statCategories: catgCount
        };
        Object.entries(map).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(val);
        });
    }

    function renderAll() {
        updateCounters();
        renderCatalogGrid();
        renderPromoGrid();
        renderCountdownForm();
        renderCategoriesGrid();
    }

    function switchTab(tabName) {
        currentTab = tabName;
        document.querySelectorAll('.adm-nav-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });
        document.querySelectorAll('.adm-tab-panel').forEach((panel) => {
            panel.hidden = panel.id !== `tab-${tabName}`;
        });
    }

    function moveItem(arr, index, direction) {
        const nextIndex = index + direction;
        if (nextIndex < 0 || nextIndex >= arr.length) return false;
        const temp = arr[index];
        arr[index] = arr[nextIndex];
        arr[nextIndex] = temp;
        return true;
    }

    // --- Render Tab 1: Explore Katalog Kami ---
    function renderCatalogGrid() {
        const grid = document.getElementById('gridCatalog');
        const searchEl = document.getElementById('searchCatalog');
        if (!grid) return;

        const query = searchEl ? searchEl.value.trim().toLowerCase() : '';
        grid.innerHTML = '';

        const list = state.catalog
            .map((item, idx) => ({ item, idx }))
            .filter(({ item }) => {
                if (!query) return true;
                return (
                    (item.title || '').toLowerCase().includes(query) ||
                    (item.description || '').toLowerCase().includes(query)
                );
            });

        if (list.length === 0) {
            grid.innerHTML = '<div class="adm-empty-state">Tidak ada kartu katalog yang cocok.</div>';
            return;
        }

        list.forEach(({ item, idx }) => {
            const card = document.createElement('article');
            card.className = 'adm-item-card';
            const tagCount = Array.isArray(item.tags) ? item.tags.length : 0;

            card.innerHTML = `
                <div class="adm-card-media">
                    <img alt="${escapeHtml(item.title || '')}">
                    <div class="adm-card-badges">
                        <span class="adm-badge">#${idx + 1}</span>
                        ${item.featured ? '<span class="adm-badge featured">Kartu Utama</span>' : ''}
                    </div>
                </div>
                <div class="adm-card-body">
                    <h3 class="adm-card-title">${escapeHtml(item.title || '')}</h3>
                    <p class="adm-card-desc">${escapeHtml(item.description || '')}</p>
                    <div class="adm-card-meta">${tagCount} item produk</div>
                </div>
                <div class="adm-card-actions">
                    <div class="adm-order-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="-1" ${idx === 0 ? 'disabled' : ''} title="Geser ke kiri/atas">&larr;</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="1" ${idx === state.catalog.length - 1 ? 'disabled' : ''} title="Geser ke kanan/bawah">&rarr;</button>
                    </div>
                    <div class="adm-crud-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-img" data-action="quick-img">Ganti Gambar</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-edit" data-action="edit">Edit</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-del" data-action="delete">Hapus</button>
                    </div>
                </div>
            `;

            applySafeImg(card.querySelector('.adm-card-media img'), item.image);

            card.querySelectorAll('[data-move]').forEach((btn) => {
                btn.addEventListener('click', async () => {
                    const dir = Number(btn.dataset.move);
                    const nextArr = [...state.catalog];
                    if (!moveItem(nextArr, idx, dir)) return;
                    try {
                        await saveSectionToServer({ catalog: nextArr }, 'Urutan kartu katalog diperbarui.');
                    } catch (err) {
                        showToast(err.message, true);
                    }
                });
            });

            card.querySelector('[data-action="quick-img"]').addEventListener('click', () => {
                openEditorModal('catalog', idx, true);
            });
            card.querySelector('[data-action="edit"]').addEventListener('click', () => {
                openEditorModal('catalog', idx, false);
            });
            card.querySelector('[data-action="delete"]').addEventListener('click', async () => {
                if (!confirm(`Hapus kartu "${item.title}" dari Explore Katalog Kami?`)) return;
                const nextArr = state.catalog.filter((_, i) => i !== idx);
                try {
                    await saveSectionToServer({ catalog: nextArr }, 'Kartu katalog berhasil dihapus.');
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            grid.appendChild(card);
        });
    }

    // --- Render Tab 2: Promo Slides & Countdown ---
    function renderCountdownForm() {
        const cd = state.countdown || {};
        const setVal = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.value = val ?? '';
        };
        setVal('cdTitleInput', cd.title || '');
        setVal('cdSubtitleInput', cd.subtitle || '');
        setVal('cdDaysInput', cd.days ?? 1);
        setVal('cdHoursInput', cd.hours ?? 15);
        setVal('cdMinutesInput', cd.minutes ?? 30);
        setVal('cdEndDatetimeInput', cd.end_datetime || '');
        setVal('cdCtaTextInput', cd.cta_text || '');
        setVal('cdCtaLinkInput', cd.cta_link || 'promo-kategori.php');
    }

    function renderPromoGrid() {
        const grid = document.getElementById('gridPromo');
        const searchEl = document.getElementById('searchPromo');
        if (!grid) return;

        const query = searchEl ? searchEl.value.trim().toLowerCase() : '';
        grid.innerHTML = '';

        const list = state.promo_slides
            .map((slide, idx) => ({ slide, idx }))
            .filter(({ slide }) => {
                if (!query) return true;
                return (
                    stripBreakTags(slide.title || '').toLowerCase().includes(query) ||
                    (slide.subtitle || '').toLowerCase().includes(query) ||
                    (slide.badge || '').toLowerCase().includes(query)
                );
            });

        if (list.length === 0) {
            grid.innerHTML = '<div class="adm-empty-state">Tidak ada slide promo yang cocok.</div>';
            return;
        }

        list.forEach(({ slide, idx }) => {
            const card = document.createElement('article');
            card.className = 'adm-item-card';
            const cleanTitle = stripBreakTags(slide.title || '');

            card.innerHTML = `
                <div class="adm-card-media">
                    <img alt="${escapeHtml(cleanTitle)}">
                    <div class="adm-card-badges">
                        <span class="adm-badge">Slide #${idx + 1}</span>
                        <span class="adm-badge featured">${escapeHtml(slide.badge || 'Promo')}</span>
                    </div>
                </div>
                <div class="adm-card-body">
                    <h3 class="adm-card-title">${escapeHtml(cleanTitle)}</h3>
                    <p class="adm-card-desc">${escapeHtml(slide.subtitle || '')}</p>
                    <div class="adm-card-meta">Tombol: "${escapeHtml(slide.cta_text || 'Lihat Promo!')}" &rarr; ${escapeHtml(slide.cta_link || 'promo-kategori.php')}</div>
                </div>
                <div class="adm-card-actions">
                    <div class="adm-order-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="-1" ${idx === 0 ? 'disabled' : ''}>&larr;</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="1" ${idx === state.promo_slides.length - 1 ? 'disabled' : ''}>&rarr;</button>
                    </div>
                    <div class="adm-crud-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-img" data-action="quick-img">Ganti Gambar</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-edit" data-action="edit">Edit</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-del" data-action="delete">Hapus</button>
                    </div>
                </div>
            `;

            applySafeImg(card.querySelector('.adm-card-media img'), slide.image);

            card.querySelectorAll('[data-move]').forEach((btn) => {
                btn.addEventListener('click', async () => {
                    const dir = Number(btn.dataset.move);
                    const nextArr = [...state.promo_slides];
                    if (!moveItem(nextArr, idx, dir)) return;
                    try {
                        await saveSectionToServer({ promo_slides: nextArr }, 'Urutan slide promo diperbarui.');
                    } catch (err) {
                        showToast(err.message, true);
                    }
                });
            });

            card.querySelector('[data-action="quick-img"]').addEventListener('click', () => {
                openEditorModal('promo', idx, true);
            });
            card.querySelector('[data-action="edit"]').addEventListener('click', () => {
                openEditorModal('promo', idx, false);
            });
            card.querySelector('[data-action="delete"]').addEventListener('click', async () => {
                if (state.promo_slides.length <= 1) {
                    showToast('Minimal harus ada 1 slide promo aktif.', true);
                    return;
                }
                if (!confirm(`Hapus slide promo "${cleanTitle}"?`)) return;
                const nextArr = state.promo_slides.filter((_, i) => i !== idx);
                try {
                    await saveSectionToServer({ promo_slides: nextArr }, 'Slide promo berhasil dihapus.');
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            grid.appendChild(card);
        });
    }

    // --- Render Tab 3: Kategori Unggulan ---
    function renderCategoriesGrid() {
        const grid = document.getElementById('gridCategories');
        const searchEl = document.getElementById('searchCategories');
        if (!grid) return;

        const query = searchEl ? searchEl.value.trim().toLowerCase() : '';
        grid.innerHTML = '';

        const list = state.categories
            .map((cat, idx) => ({ cat, idx }))
            .filter(({ cat }) => {
                if (!query) return true;
                return (
                    (cat.name || '').toLowerCase().includes(query) ||
                    (cat.subtitle || '').toLowerCase().includes(query) ||
                    (cat.description || '').toLowerCase().includes(query)
                );
            });

        if (list.length === 0) {
            grid.innerHTML = '<div class="adm-empty-state">Tidak ada kartu kategori yang cocok.</div>';
            return;
        }

        list.forEach(({ cat, idx }) => {
            const card = document.createElement('article');
            card.className = 'adm-item-card';
            const prodCount = Array.isArray(cat.products) ? cat.products.length : 0;

            card.innerHTML = `
                <div class="adm-card-media">
                    <img alt="${escapeHtml(cat.name || '')}">
                    <div class="adm-card-badges">
                        <span class="adm-badge">#${idx + 1}</span>
                        <span class="adm-badge ${escapeHtml(cat.theme || 'theme-green')}">${escapeHtml(cat.badge || cat.name || '')}</span>
                    </div>
                </div>
                <div class="adm-card-body">
                    <h3 class="adm-card-title">${escapeHtml(cat.name || '')}</h3>
                    <p class="adm-card-desc">${escapeHtml(cat.subtitle || '')} — ${escapeHtml(cat.description || '')}</p>
                    <div class="adm-card-meta">${prodCount} produk di modal detail</div>
                </div>
                <div class="adm-card-actions">
                    <div class="adm-order-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="-1" ${idx === 0 ? 'disabled' : ''}>&larr;</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="1" ${idx === state.categories.length - 1 ? 'disabled' : ''}>&rarr;</button>
                    </div>
                    <div class="adm-crud-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-img" data-action="quick-img">Ganti Gambar</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-edit" data-action="edit">Edit</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-del" data-action="delete">Hapus</button>
                    </div>
                </div>
            `;

            applySafeImg(card.querySelector('.adm-card-media img'), cat.image);

            card.querySelectorAll('[data-move]').forEach((btn) => {
                btn.addEventListener('click', async () => {
                    const dir = Number(btn.dataset.move);
                    const nextArr = [...state.categories];
                    if (!moveItem(nextArr, idx, dir)) return;
                    try {
                        await saveSectionToServer({ categories: nextArr }, 'Urutan kategori unggulan diperbarui.');
                    } catch (err) {
                        showToast(err.message, true);
                    }
                });
            });

            card.querySelector('[data-action="quick-img"]').addEventListener('click', () => {
                openEditorModal('categories', idx, true);
            });
            card.querySelector('[data-action="edit"]').addEventListener('click', () => {
                openEditorModal('categories', idx, false);
            });
            card.querySelector('[data-action="delete"]').addEventListener('click', async () => {
                if (!confirm(`Hapus kategori "${cat.name}"?`)) return;
                const nextArr = state.categories.filter((_, i) => i !== idx);
                try {
                    await saveSectionToServer({ categories: nextArr }, 'Kategori berhasil dihapus.');
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            grid.appendChild(card);
        });
    }

    // =========================================================
    // 4. UNIVERSAL MODAL EDITOR (ADD / EDIT / UPLOAD GAMBAR)
    // =========================================================
    function openEditorModal(section, index = -1, focusImage = false) {
        const modal = document.getElementById('admEditorModal');
        if (!modal) return;

        const isEdit = index >= 0;
        const titleEl = document.getElementById('admEditorTitle');
        const secInput = document.getElementById('edSection');
        const idxInput = document.getElementById('edIndex');
        const imgUrlInput = document.getElementById('edImageUrl');
        const imgFileInput = document.getElementById('edImageFile');
        const previewImg = document.getElementById('edPreviewImg');
        const imgStatus = document.getElementById('edImgStatus');

        const grpCatalog = document.getElementById('edFieldsCatalog');
        const grpPromo = document.getElementById('edFieldsPromo');
        const grpCategory = document.getElementById('edFieldsCategory');

        if (secInput) secInput.value = section;
        if (idxInput) idxInput.value = String(index);
        if (imgFileInput) imgFileInput.value = '';
        if (imgStatus) imgStatus.textContent = 'Masukkan URL/path lokal atau unggah gambar langsung dari perangkat.';

        if (grpCatalog) grpCatalog.hidden = section !== 'catalog';
        if (grpPromo) grpPromo.hidden = section !== 'promo';
        if (grpCategory) grpCategory.hidden = section !== 'categories';

        let currentImg = '';

        if (section === 'catalog') {
            const item = isEdit ? state.catalog[index] : null;
            if (titleEl) titleEl.textContent = isEdit ? 'Edit Kartu Katalog' : 'Tambah Kartu Katalog Baru';
            document.getElementById('edCatTitle').value = item ? item.title : '';
            document.getElementById('edCatFeatured').value = item && item.featured ? 'true' : 'false';
            document.getElementById('edCatDesc').value = item ? item.description : '';
            document.getElementById('edCatTags').value = item && Array.isArray(item.tags) ? item.tags.join(', ') : '';
            currentImg = item ? item.image : '';
        } else if (section === 'promo') {
            const slide = isEdit ? state.promo_slides[index] : null;
            if (titleEl) titleEl.textContent = isEdit ? 'Edit Slide Promo' : 'Tambah Slide Promo Baru';
            document.getElementById('edPromoTitle').value = slide ? stripBreakTags(slide.title) : '';
            document.getElementById('edPromoBadge').value = slide ? slide.badge : 'Promo Amanmart';
            document.getElementById('edPromoSubtitle').value = slide ? slide.subtitle : '';
            document.getElementById('edPromoCtaText').value = slide ? slide.cta_text : 'Lihat Promo!';
            document.getElementById('edPromoCtaLink').value = slide ? slide.cta_link : 'promo-kategori.php';
            currentImg = slide ? slide.image : '';
        } else if (section === 'categories') {
            const cat = isEdit ? state.categories[index] : null;
            if (titleEl) titleEl.textContent = isEdit ? 'Edit Kategori Unggulan' : 'Tambah Kategori Unggulan Baru';
            document.getElementById('edCatgName').value = cat ? cat.name : '';
            document.getElementById('edCatgTheme').value = cat ? cat.theme : 'theme-green';
            document.getElementById('edCatgSubtitle').value = cat ? cat.subtitle : '';
            document.getElementById('edCatgBadge').value = cat ? cat.badge : '';
            document.getElementById('edCatgModalTitle').value = cat ? cat.modal_title : '';
            document.getElementById('edCatgDesc').value = cat ? cat.description : '';
            document.getElementById('edCatgProducts').value = cat && Array.isArray(cat.products) ? cat.products.join(', ') : '';
            currentImg = cat ? cat.image : '';
        }

        if (imgUrlInput) imgUrlInput.value = currentImg || '';
        applySafeImg(previewImg, currentImg);

        modal.hidden = false;
        if (focusImage && imgUrlInput) {
            setTimeout(() => imgUrlInput.focus(), 50);
        }
    }

    function closeEditorModal() {
        const modal = document.getElementById('admEditorModal');
        if (modal) modal.hidden = true;
    }

    function setupEditorEvents() {
        const modal = document.getElementById('admEditorModal');
        const closeBtn = document.getElementById('admEditorClose');
        const cancelBtn = document.getElementById('admEditorCancel');
        const form = document.getElementById('admEditorForm');
        const imgUrlInput = document.getElementById('edImageUrl');
        const imgFileInput = document.getElementById('edImageFile');
        const previewImg = document.getElementById('edPreviewImg');
        const imgStatus = document.getElementById('edImgStatus');
        const saveBtn = document.getElementById('admEditorSave');

        if (closeBtn) closeBtn.addEventListener('click', closeEditorModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeEditorModal);
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeEditorModal();
            });
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeEditorModal();
        });

        if (imgUrlInput) {
            imgUrlInput.addEventListener('input', () => {
                applySafeImg(previewImg, imgUrlInput.value.trim());
            });
        }

        // Upload Gambar Nyata ke Server (assets/images/uploads/)
        if (imgFileInput) {
            imgFileInput.addEventListener('change', async (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;

                if (file.size > 5 * 1024 * 1024) {
                    showToast('Ukuran gambar maksimal 5MB.', true);
                    imgFileInput.value = '';
                    return;
                }

                isUploadingImage = true;
                if (saveBtn) saveBtn.disabled = true;
                if (imgStatus) imgStatus.textContent = 'Mengunggah gambar ke server...';

                try {
                    const fd = new FormData();
                    fd.append('image', file);

                    const res = await fetch('api/content.php?action=upload_image', {
                        method: 'POST',
                        body: fd
                    });
                    const data = await res.json();

                    if (!res.ok || !data || !data.success || !data.url) {
                        throw new Error((data && data.message) || 'Gagal mengunggah gambar.');
                    }

                    if (imgUrlInput) imgUrlInput.value = data.url;
                    applySafeImg(previewImg, data.url);
                    if (imgStatus) imgStatus.textContent = `Terunggah: ${data.url}`;
                    showToast('Gambar berhasil diunggah!');
                } catch (err) {
                    imgFileInput.value = '';
                    if (imgStatus) imgStatus.textContent = 'Gagal mengunggah gambar.';
                    showToast(err.message || 'Gagal mengunggah gambar.', true);
                } finally {
                    isUploadingImage = false;
                    if (saveBtn) saveBtn.disabled = false;
                }
            });
        }

        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                if (isUploadingImage) {
                    showToast('Tunggu proses unggah gambar selesai.', true);
                    return;
                }

                const section = document.getElementById('edSection').value;
                const index = Number(document.getElementById('edIndex').value);
                const isEdit = index >= 0;
                const image = (imgUrlInput ? imgUrlInput.value.trim() : '');

                if (saveBtn) {
                    saveBtn.disabled = true;
                    saveBtn.textContent = 'Menyimpan...';
                }

                try {
                    if (section === 'catalog') {
                        const title = document.getElementById('edCatTitle').value.trim();
                        const featured = document.getElementById('edCatFeatured').value === 'true';
                        const description = document.getElementById('edCatDesc').value.trim();
                        const tagsRaw = document.getElementById('edCatTags').value;

                        if (!title || !description) {
                            showToast('Judul dan deskripsi kartu wajib diisi.', true);
                            return;
                        }

                        const tags = tagsRaw.split(',').map((s) => s.trim()).filter(Boolean);
                        const nextArr = [...state.catalog];

                        if (isEdit && nextArr[index]) {
                            nextArr[index] = {
                                ...nextArr[index],
                                title,
                                featured,
                                image,
                                description,
                                tags
                            };
                        } else {
                            nextArr.push({
                                id: 'item-' + Date.now(),
                                title,
                                featured,
                                image,
                                description,
                                tags
                            });
                        }

                        await saveSectionToServer({ catalog: nextArr }, isEdit ? 'Kartu katalog diperbarui.' : 'Kartu katalog ditambahkan.');
                        closeEditorModal();
                    } else if (section === 'promo') {
                        const rawTitle = document.getElementById('edPromoTitle').value.trim();
                        const badge = document.getElementById('edPromoBadge').value.trim() || 'Promo Amanmart';
                        const subtitle = document.getElementById('edPromoSubtitle').value.trim();
                        const ctaText = document.getElementById('edPromoCtaText').value.trim() || 'Lihat Promo!';
                        const ctaLink = document.getElementById('edPromoCtaLink').value.trim() || 'promo-kategori.php';

                        if (!rawTitle || !subtitle) {
                            showToast('Headline dan subjudul promo wajib diisi.', true);
                            return;
                        }

                        const formattedTitle = rawTitle.replace(/\r?\n/g, '<br>');
                        const nextArr = [...state.promo_slides];

                        if (isEdit && nextArr[index]) {
                            nextArr[index] = {
                                ...nextArr[index],
                                title: formattedTitle,
                                badge,
                                subtitle,
                                image,
                                cta_text: ctaText,
                                cta_link: ctaLink
                            };
                        } else {
                            nextArr.push({
                                id: 'slide-' + Date.now(),
                                title: formattedTitle,
                                badge,
                                subtitle,
                                image,
                                cta_text: ctaText,
                                cta_link: ctaLink,
                                products: []
                            });
                        }

                        await saveSectionToServer({ promo_slides: nextArr }, isEdit ? 'Slide promo diperbarui.' : 'Slide promo ditambahkan.');
                        closeEditorModal();
                    } else if (section === 'categories') {
                        const name = document.getElementById('edCatgName').value.trim();
                        const theme = document.getElementById('edCatgTheme').value;
                        const subtitle = document.getElementById('edCatgSubtitle').value.trim();
                        const badge = document.getElementById('edCatgBadge').value.trim() || `Kategori ${name}`;
                        const modalTitle = document.getElementById('edCatgModalTitle').value.trim() || (subtitle ? `${name} — ${subtitle}` : name);
                        const description = document.getElementById('edCatgDesc').value.trim();
                        const productsRaw = document.getElementById('edCatgProducts').value;

                        if (!name || !subtitle || !description) {
                            showToast('Nama, subjudul, dan deskripsi kategori wajib diisi.', true);
                            return;
                        }

                        const products = productsRaw.split(',').map((s) => s.trim()).filter(Boolean);
                        const nextArr = [...state.categories];

                        if (isEdit && nextArr[index]) {
                            nextArr[index] = {
                                ...nextArr[index],
                                name,
                                theme,
                                subtitle,
                                badge,
                                modal_title: modalTitle,
                                image,
                                description,
                                products
                            };
                        } else {
                            const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('cat-' + Date.now());
                            nextArr.push({
                                id: 'cat-' + Date.now(),
                                key: slug + '-' + String(Date.now()).slice(-4),
                                name,
                                theme,
                                subtitle,
                                badge,
                                modal_title: modalTitle,
                                image,
                                description,
                                products
                            });
                        }

                        await saveSectionToServer({ categories: nextArr }, isEdit ? 'Kategori unggulan diperbarui.' : 'Kategori unggulan ditambahkan.');
                        closeEditorModal();
                    }
                } catch (err) {
                    if (err.message !== 'Unauthorized') {
                        showToast(err.message || 'Gagal menyimpan perubahan.', true);
                    }
                } finally {
                    if (saveBtn) {
                        saveBtn.disabled = false;
                        saveBtn.textContent = 'Simpan Perubahan';
                    }
                }
            });
        }
    }

    // =========================================================
    // 5. DASHBOARD NAVIGATION, COUNTDOWN, RESET & LOGOUT
    // =========================================================
    function initDashboard() {
        if (!window.__AMANMART_ADMIN_DATA__) return;
        state = window.__AMANMART_ADMIN_DATA__;

        // Tab Navigation
        document.querySelectorAll('.adm-nav-btn').forEach((btn) => {
            btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });

        document.querySelectorAll('[data-jump-tab]').forEach((card) => {
            card.addEventListener('click', () => switchTab(card.dataset.jumpTab));
        });

        // Search inputs
        ['searchCatalog', 'searchPromo', 'searchCategories'].forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('input', () => {
                if (id === 'searchCatalog') renderCatalogGrid();
                if (id === 'searchPromo') renderPromoGrid();
                if (id === 'searchCategories') renderCategoriesGrid();
            });
        });

        // Add Buttons
        const addCatalogBtn = document.getElementById('addCatalogBtn');
        const addPromoBtn = document.getElementById('addPromoBtn');
        const addCategoryBtn = document.getElementById('addCategoryBtn');
        if (addCatalogBtn) addCatalogBtn.addEventListener('click', () => openEditorModal('catalog', -1));
        if (addPromoBtn) addPromoBtn.addEventListener('click', () => openEditorModal('promo', -1));
        if (addCategoryBtn) addCategoryBtn.addEventListener('click', () => openEditorModal('categories', -1));

        // Countdown Form Submit
        const cdForm = document.getElementById('countdownForm');
        if (cdForm) {
            cdForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const saveCdBtn = document.getElementById('saveCountdownBtn');
                const payload = {
                    countdown: {
                        title: document.getElementById('cdTitleInput').value.trim(),
                        subtitle: document.getElementById('cdSubtitleInput').value.trim(),
                        days: Math.max(0, Math.min(99, Number(document.getElementById('cdDaysInput').value || 0))),
                        hours: Math.max(0, Math.min(23, Number(document.getElementById('cdHoursInput').value || 0))),
                        minutes: Math.max(0, Math.min(59, Number(document.getElementById('cdMinutesInput').value || 0))),
                        end_datetime: document.getElementById('cdEndDatetimeInput').value.trim(),
                        cta_text: document.getElementById('cdCtaTextInput').value.trim(),
                        cta_link: document.getElementById('cdCtaLinkInput').value.trim() || 'promo-kategori.php'
                    }
                };

                if (!payload.countdown.title || !payload.countdown.cta_text) {
                    showToast('Judul dan teks tombol countdown wajib diisi.', true);
                    return;
                }

                if (saveCdBtn) {
                    saveCdBtn.disabled = true;
                    saveCdBtn.textContent = 'Menyimpan...';
                }

                try {
                    await saveSectionToServer(payload, 'Pengaturan countdown promo disimpan.');
                } catch (err) {
                    showToast(err.message, true);
                } finally {
                    if (saveCdBtn) {
                        saveCdBtn.disabled = false;
                        saveCdBtn.textContent = 'Simpan Countdown';
                    }
                }
            });
        }

        // Reset Per Section
        document.querySelectorAll('[data-reset-section]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const sec = btn.dataset.resetSection;
                if (!confirm(`Kembalikan section "${sec}" ke data awal default?`)) return;
                try {
                    const res = await apiPost('api/content.php?action=reset_content', { section: sec });
                    if (res.data) state = res.data;
                    renderAll();
                    showToast('Section berhasil dipulihkan ke default.');
                } catch (err) {
                    showToast(err.message, true);
                }
            });
        });

        // Reset All
        const resetAllBtn = document.getElementById('admResetAllBtn');
        if (resetAllBtn) {
            resetAllBtn.addEventListener('click', async () => {
                if (!confirm('Kembalikan SELURUH konten (Katalog, Promo, Countdown, Kategori) ke default awal?')) return;
                try {
                    const res = await apiPost('api/content.php?action=reset_content', { section: 'all' });
                    if (res.data) state = res.data;
                    renderAll();
                    showToast('Seluruh data berhasil dipulihkan ke default.');
                } catch (err) {
                    showToast(err.message, true);
                }
            });
        }

        // Logout
        const logoutBtn = document.getElementById('admLogoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                try {
                    await fetch('api/content.php?action=admin_logout', { method: 'POST' });
                } catch (err) {}
                window.location.reload();
            });
        }

        setupEditorEvents();
        renderAll();
    }

    document.addEventListener('DOMContentLoaded', () => {
        initLoginScreen();
        initDashboard();
    });
})();
