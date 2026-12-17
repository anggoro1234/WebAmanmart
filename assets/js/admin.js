/**
 * Amanmart Super User Command Studio Script (/admin)
 * Mengelola seluruh konten dinamis Amanmart dengan pengalaman Studio Modern:
 * - Studio Overview Bento Hub & Session Activity Log
 * - Drag & Drop Reordering, Quick Duplicate, 1-Click Featured, Grid/List View
 * - Live WYSIWYG Countdown Studio & Split Live-Preview Card Editor
 * - Drag & Drop Image Upload + Media Strip + Interactive Chip Builder + Swatch Picker
 * - Command Palette (Ctrl+K), Dual Theme (Light/Dark), Live Storefront Preview Drawer
 */
(() => {
    'use strict';

    const FALLBACK_SVG =
        'data:image/svg+xml;charset=UTF-8,' +
        encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
            <rect width="600" height="400" fill="#E5F4EA"/>
            <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
                  font-family="sans-serif" font-size="22" font-weight="700" fill="#1E9440">
                Amanmart Media
            </text>
        </svg>`);

    const TAB_META = {
        overview: { breadcrumb: 'Studio Overview', title: 'Command Center' },
        catalog: { breadcrumb: 'Explore Katalog', title: 'Explore Katalog Kami' },
        promo: { breadcrumb: 'Promo & Timer', title: 'Promo Utama & Countdown' },
        categories: { breadcrumb: 'Kategori Unggulan', title: 'Kategori Unggulan' },
        promo_pages: { breadcrumb: 'Mailer Promo Page', title: 'Mailer Promo Halaman Kategori' },
        articles: { breadcrumb: 'News & Artikel', title: 'News & Artikel Amanmart' },
        reels: { breadcrumb: 'Instagram Reels', title: 'Instagram Reels & Post Showcase' }
    };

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
        categories: [],
        promo_pages: {},
        articles: [],
        reels: []
    };

    const IG_PROFILE_FALLBACK = 'https://www.instagram.com/amanmart.official?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==';

    function parseReelUrlClient(rawUrl) {
        const url = String(rawUrl || '').trim();
        const igMatch = url.match(/(?:https?:\/\/)?(?:www\.)?instagram\.com\/(?:[^/\s]+\/)?(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
        if (igMatch) {
            const kind = igMatch[1].toLowerCase() === 'reels' ? 'reel' : igMatch[1].toLowerCase();
            const shortcode = igMatch[2];
            const canonical = `https://www.instagram.com/${kind}/${shortcode}/`;
            return {
                url: canonical,
                type: 'embed',
                ig_kind: kind,
                shortcode,
                embed_url: `${canonical}embed/`,
                instagram_url: canonical,
                detectLabel: kind === 'p' ? 'Instagram Post Embed' : 'Instagram Reel Embed',
                detectClass: 'is-ig'
            };
        }
        const cleanPath = url.replace(/[?#].*$/, '').toLowerCase();
        if (/\.(jpe?g|png|webp|gif|avif)$/.test(cleanPath) || cleanPath.startsWith('assets/images/')) {
            return {
                url,
                type: 'image',
                ig_kind: '',
                shortcode: '',
                embed_url: '',
                instagram_url: IG_PROFILE_FALLBACK,
                detectLabel: 'Foto Langsung',
                detectClass: 'is-image'
            };
        }
        return {
            url,
            type: 'video',
            ig_kind: '',
            shortcode: '',
            embed_url: '',
            instagram_url: IG_PROFILE_FALLBACK,
            detectLabel: 'Video MP4 / Stream',
            detectClass: 'is-video'
        };
    }

    let currentTab = 'overview';
    let currentPreviewPage = 'index.php';
    let isUploadingImage = false;
    let sessionUploadedImages = [];
    let dragContext = null;

    // Chip builders state map
    const chipStores = {
        edCatTags: [],
        edCatgProducts: []
    };

    // Command palette state
    let cmdItems = [];
    let cmdSelectedIdx = 0;

    // =========================================================
    // 1. UTILITAS, TOAST, CONFIRM DIALOG & ACTIVITY LOG
    // =========================================================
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

    function pad2(n) {
        return String(Math.max(0, Number(n) || 0)).padStart(2, '0');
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

    function showToast(message, isError = false) {
        const wrap = document.getElementById('admToastContainer');
        if (!wrap) return;
        const el = document.createElement('div');
        el.className = `adm-toast${isError ? ' error' : ''}`;
        const iconSvg = isError
            ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" style="flex-shrink:0"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'
            : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" stroke-width="2.6" style="flex-shrink:0"><polyline points="20 6 9 17 4 12"></polyline></svg>';
        el.innerHTML = `${iconSvg}<span>${escapeHtml(message)}</span>`;
        wrap.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(8px)';
            el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
            setTimeout(() => el.remove(), 260);
        }, 3000);
    }

    function admConfirm({ title, message, confirmText = 'Ya, Lanjutkan', variant = 'danger' }) {
        return new Promise((resolve) => {
            const modal = document.getElementById('admConfirmModal');
            if (!modal) {
                resolve(window.confirm(message));
                return;
            }
            const titleEl = document.getElementById('admConfirmTitle');
            const msgEl = document.getElementById('admConfirmMessage');
            const okBtn = document.getElementById('admConfirmOk');
            const cancelBtn = document.getElementById('admConfirmCancel');
            const iconBox = document.getElementById('admConfirmIcon');

            if (titleEl) titleEl.textContent = title || 'Konfirmasi Aksi';
            if (msgEl) msgEl.textContent = message || 'Apakah Anda yakin?';
            if (okBtn) {
                okBtn.textContent = confirmText;
                okBtn.className = `adm-btn ${variant === 'warn' ? 'adm-btn-warn' : 'adm-btn-danger'}`;
            }
            if (iconBox) {
                iconBox.className = `adm-confirm-icon${variant === 'warn' ? ' warn' : ''}`;
            }

            modal.hidden = false;
            if (okBtn) okBtn.focus();

            const cleanup = (result) => {
                modal.hidden = true;
                okBtn?.removeEventListener('click', onOk);
                cancelBtn?.removeEventListener('click', onCancel);
                modal.removeEventListener('click', onBackdrop);
                document.removeEventListener('keydown', onKey);
                resolve(result);
            };

            const onOk = () => cleanup(true);
            const onCancel = () => cleanup(false);
            const onBackdrop = (e) => { if (e.target === modal) cleanup(false); };
            const onKey = (e) => {
                if (e.key === 'Escape') cleanup(false);
            };

            okBtn?.addEventListener('click', onOk);
            cancelBtn?.addEventListener('click', onCancel);
            modal.addEventListener('click', onBackdrop);
            document.addEventListener('keydown', onKey);
        });
    }

    // Session Activity Log
    const ACTIVITY_KEY = 'amanmart_studio_activity_v1';

    function loadActivity() {
        try {
            const raw = sessionStorage.getItem(ACTIVITY_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function pushActivity(text, type = 'ok') {
        const list = loadActivity();
        const now = new Date();
        const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        list.unshift({ text, type, time: timeStr });
        try {
            sessionStorage.setItem(ACTIVITY_KEY, JSON.stringify(list.slice(0, 18)));
        } catch (e) {}
        renderActivityLog();
    }

    function renderActivityLog() {
        const ul = document.getElementById('admActivityList');
        if (!ul) return;
        const list = loadActivity();
        if (list.length === 0) {
            ul.innerHTML = `
                <li class="adm-activity-item">
                    <span class="adm-activity-dot"></span>
                    <div class="adm-activity-body">
                        <strong>Studio Super User siap digunakan</strong>
                        <span>Semua perubahan konten akan tercatat otomatis di sini</span>
                    </div>
                </li>`;
            return;
        }
        ul.innerHTML = list
            .map(
                (entry) => `
                <li class="adm-activity-item">
                    <span class="adm-activity-dot ${escapeHtml(entry.type || 'ok')}"></span>
                    <div class="adm-activity-body">
                        <strong>${escapeHtml(entry.text)}</strong>
                        <span>${escapeHtml(entry.time)} WIB</span>
                    </div>
                </li>`
            )
            .join('');
    }

    async function apiPost(url, payload) {
        const syncEl = document.getElementById('admSyncStatus');
        if (syncEl) syncEl.textContent = 'Menyimpan...';

        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        let data = null;
        try {
            data = await res.json();
        } catch (err) {
            if (syncEl) syncEl.textContent = 'Gagal sinkronisasi';
            throw new Error('Respon server tidak valid.');
        }
        if (res.status === 401) {
            showToast((data && data.message) || 'Sesi berakhir. Silakan login kembali.', true);
            setTimeout(() => window.location.reload(), 900);
            throw new Error('Unauthorized');
        }
        if (!res.ok || !data || !data.success) {
            if (syncEl) syncEl.textContent = 'Perlu coba lagi';
            throw new Error((data && data.message) || 'Terjadi kesalahan saat menyimpan.');
        }
        if (syncEl) syncEl.textContent = 'Tersinkronisasi';
        return data;
    }

    // =========================================================
    // 2. VAULT LOGIN SCREEN HANDLER
    // =========================================================
    function initLoginScreen() {
        const screen = document.getElementById('admVaultScreen');
        if (screen) {
            screen.addEventListener('mousemove', (e) => {
                const rect = screen.getBoundingClientRect();
                screen.style.setProperty('--vx', `${e.clientX - rect.left}px`);
                screen.style.setProperty('--vy', `${e.clientY - rect.top}px`);
            }, { passive: true });
        }

        const form = document.getElementById('admLoginForm');
        if (!form) return;

        const authCard = document.getElementById('admAuthCard');
        const errBox = document.getElementById('admLoginError');
        const userEl = document.getElementById('admUsername');
        const passEl = document.getElementById('admPassword');
        const toggleBtn = document.getElementById('admTogglePass');
        const submitBtn = document.getElementById('admLoginBtn');

        const triggerShake = () => {
            if (!authCard) return;
            authCard.classList.remove('shake');
            void authCard.offsetWidth;
            authCard.classList.add('shake');
        };

        if (toggleBtn && passEl) {
            toggleBtn.addEventListener('click', () => {
                const isPwd = passEl.type === 'password';
                passEl.type = isPwd ? 'text' : 'password';
                const label = toggleBtn.querySelector('.adm-toggle-pass-text');
                if (label) label.textContent = isPwd ? 'Tutup' : 'Lihat';
            });
        }

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (errBox) errBox.hidden = true;

            const username = userEl ? userEl.value.trim() : '';
            const password = passEl ? passEl.value : '';

            if (!username || !password) {
                if (errBox) {
                    errBox.textContent = 'Username dan kata sandi wajib diisi.';
                    errBox.hidden = false;
                }
                triggerShake();
                return;
            }

            const btnSpan = submitBtn?.querySelector('span');
            if (submitBtn) submitBtn.disabled = true;
            if (btnSpan) btnSpan.textContent = 'Memverifikasi kredensial...';

            try {
                const res = await fetch('api/content.php?action=admin_login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                const data = await res.json();
                if (res.ok && data && data.success) {
                    if (btnSpan) btnSpan.textContent = 'Membuka Command Studio...';
                    window.location.reload();
                } else {
                    if (errBox) {
                        errBox.textContent = (data && data.message) || 'Username atau kata sandi salah.';
                        errBox.hidden = false;
                    }
                    triggerShake();
                }
            } catch (err) {
                if (errBox) {
                    errBox.textContent = 'Gagal terhubung ke server autentikasi.';
                    errBox.hidden = false;
                }
                triggerShake();
            } finally {
                if (submitBtn) submitBtn.disabled = false;
                if (btnSpan) btnSpan.textContent = 'Masuk ke Command Studio';
            }
        });
    }

    // =========================================================
    // 3. THEME, CLOCK, NAVIGATION & MOBILE SIDEBAR
    // =========================================================
    function applyTheme(theme) {
        const next = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-adm-theme', next);
        try {
            localStorage.setItem('amanmart_admin_theme', next);
        } catch (e) {}

        const label = document.getElementById('admThemeLabel');
        const icon = document.getElementById('admThemeIcon');
        if (label) label.textContent = next === 'dark' ? 'Mode Siang Studio' : 'Mode Malam Studio';
        if (icon) {
            icon.innerHTML =
                next === 'dark'
                    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
                    : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
        }
    }

    function toggleTheme() {
        const current = document.documentElement.getAttribute('data-adm-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        showToast(next === 'dark' ? 'Mode Malam Studio diaktifkan.' : 'Mode Siang Studio diaktifkan.');
    }

    function initClockAndGreeting() {
        const update = () => {
            const now = new Date();
            const clockEl = document.getElementById('admClockText');
            if (clockEl) {
                clockEl.textContent = now.toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                }) + ' WIB';
            }

            const greetEl = document.getElementById('admGreetingTitle');
            if (greetEl) {
                const h = now.getHours();
                let greet = 'Selamat Malam';
                if (h >= 4 && h < 11) greet = 'Selamat Pagi';
                else if (h >= 11 && h < 15) greet = 'Selamat Siang';
                else if (h >= 15 && h < 18) greet = 'Selamat Sore';
                greetEl.textContent = `${greet}, Super User Amanmart`;
            }
        };
        update();
        setInterval(update, 1000);
    }

    function setMobileSidebar(open) {
        const sidebar = document.getElementById('admSidebar');
        const overlay = document.getElementById('admMobileOverlay');
        if (!sidebar || !overlay) return;
        sidebar.classList.toggle('is-open', open);
        overlay.hidden = !open;
    }

    function switchTab(tabName) {
        if (!TAB_META[tabName]) tabName = 'overview';
        currentTab = tabName;

        document.querySelectorAll('.adm-nav-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });
        document.querySelectorAll('.adm-tab-panel').forEach((panel) => {
            panel.hidden = panel.id !== `tab-${tabName}`;
        });

        const crumb = document.getElementById('admActiveBreadcrumb');
        const title = document.getElementById('admTopbarTitle');
        if (crumb) crumb.textContent = TAB_META[tabName].breadcrumb;
        if (title) title.textContent = TAB_META[tabName].title;

        setMobileSidebar(false);
    }

    // =========================================================
    // 4. SERVER SYNC, OVERVIEW METRICS & DRAG-AND-DROP HELPERS
    // =========================================================
    async function saveSectionToServer(partialPayload, successMessage, logType = 'ok') {
        const res = await apiPost('api/content.php?action=save_content', partialPayload);
        if (res.data) {
            state = res.data;
        }
        renderAll();
        if (successMessage) {
            showToast(successMessage);
            pushActivity(successMessage, logType);
        }
        // Refresh preview iframe if drawer is currently open
        const drawer = document.getElementById('admPreviewDrawer');
        if (drawer && !drawer.hidden) {
            refreshLivePreviewFrame();
        }
    }

    function moveItem(arr, index, direction) {
        const nextIndex = index + direction;
        if (nextIndex < 0 || nextIndex >= arr.length) return false;
        const temp = arr[index];
        arr[index] = arr[nextIndex];
        arr[nextIndex] = temp;
        return true;
    }

    function reorderArray(arr, fromIdx, toIdx) {
        if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= arr.length || toIdx >= arr.length) {
            return null;
        }
        const next = [...arr];
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        return next;
    }

    function bindDragSortable(card, section, index) {
        card.setAttribute('draggable', 'true');

        card.addEventListener('dragstart', (e) => {
            if (e.target && e.target.closest('button, input, textarea, select, a')) {
                e.preventDefault();
                return;
            }
            dragContext = { section, index };
            card.classList.add('is-dragging');
            if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', String(index));
            }
        });

        card.addEventListener('dragend', () => {
            card.classList.remove('is-dragging');
            document.querySelectorAll('.adm-item-card.is-drag-over').forEach((c) => c.classList.remove('is-drag-over'));
            dragContext = null;
        });

        card.addEventListener('dragover', (e) => {
            if (!dragContext || dragContext.section !== section || dragContext.index === index) return;
            e.preventDefault();
            if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
            card.classList.add('is-drag-over');
        });

        card.addEventListener('dragleave', () => {
            card.classList.remove('is-drag-over');
        });

        card.addEventListener('drop', async (e) => {
            e.preventDefault();
            card.classList.remove('is-drag-over');
            if (!dragContext || dragContext.section !== section || dragContext.index === index) return;

            const fromIdx = dragContext.index;
            dragContext = null;

            try {
                if (section === 'catalog') {
                    const nextArr = reorderArray(state.catalog, fromIdx, index);
                    if (nextArr) await saveSectionToServer({ catalog: nextArr }, 'Urutan kartu katalog diperbarui.');
                } else if (section === 'promo') {
                    const nextArr = reorderArray(state.promo_slides, fromIdx, index);
                    if (nextArr) await saveSectionToServer({ promo_slides: nextArr }, 'Urutan slide promo diperbarui.');
                } else if (section === 'categories') {
                    const nextArr = reorderArray(state.categories, fromIdx, index);
                    if (nextArr) await saveSectionToServer({ categories: nextArr }, 'Urutan kategori unggulan diperbarui.');
                } else if (section === 'articles') {
                    const nextArr = reorderArray(state.articles || [], fromIdx, index);
                    if (nextArr) await saveSectionToServer({ articles: nextArr }, 'Urutan artikel diperbarui.');
                } else if (section === 'reels') {
                    const nextArr = reorderArray(state.reels || [], fromIdx, index);
                    if (nextArr) await saveSectionToServer({ reels: nextArr }, 'Urutan Instagram Reels diperbarui.');
                }
            } catch (err) {
                showToast(err.message, true);
            }
        });
    }

    function computeCountdownDisplay(cd) {
        const endStr = (cd.end_datetime || '').trim();
        if (endStr) {
            const target = new Date(endStr).getTime();
            if (!Number.isNaN(target)) {
                const diffMs = Math.max(0, target - Date.now());
                const totalMins = Math.floor(diffMs / 60000);
                const d = Math.min(99, Math.floor(totalMins / (60 * 24)));
                const h = Math.floor((totalMins % (60 * 24)) / 60);
                const m = totalMins % 60;
                return { d, h, m, mode: diffMs > 0 ? 'Target Tanggal Aktif' : 'Waktu Target Selesai' };
            }
        }
        return {
            d: Math.max(0, Math.min(99, Number(cd.days) || 0)),
            h: Math.max(0, Math.min(23, Number(cd.hours) || 0)),
            m: Math.max(0, Math.min(59, Number(cd.minutes) || 0)),
            mode: 'Mode Durasi Manual'
        };
    }

    function updateOverviewAndCounters() {
        const catCount = state.catalog.length;
        const promoCount = state.promo_slides.length;
        const catgCount = state.categories.length;
        const promoPagesObj = (state.promo_pages && typeof state.promo_pages === 'object') ? state.promo_pages : {};
        const promoPagesCount = Object.keys(promoPagesObj).length;
        const articlesCount = Array.isArray(state.articles) ? state.articles.length : 0;
        const reelsCount = Array.isArray(state.reels) ? state.reels.length : 0;
        const total = catCount + promoCount + catgCount + promoPagesCount + articlesCount + reelsCount;

        const catalogTags = state.catalog.reduce((acc, it) => acc + (Array.isArray(it.tags) ? it.tags.length : 0), 0);
        const catProducts = state.categories.reduce((acc, it) => acc + (Array.isArray(it.products) ? it.products.length : 0), 0);

        const textMap = {
            navCountCatalog: catCount,
            statCatalog: catCount,
            statCatalogSub: `${catalogTags} tag produk terhubung`,
            navCountPromo: promoCount,
            statPromo: promoCount,
            statPromoSub: promoCount > 0 ? `Slide #1: ${stripBreakTags(state.promo_slides[0].title || '').slice(0, 26)}` : 'Belum ada slide aktif',
            navCountCategories: catgCount,
            statCategories: catgCount,
            statCategoriesSub: `${catProducts} produk di modal detail`,
            navCountPromoPages: promoPagesCount,
            navCountArticles: articlesCount,
            navCountReels: reelsCount,
            statTotalItems: total,
            statHealthSub: `${articlesCount} artikel, ${reelsCount} reels & ${promoPagesCount} mailer aktif`
        };

        Object.entries(textMap).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(val);
        });

        // Distribution bar
        const bar = document.getElementById('ovDistributionBar');
        const distLbl = document.getElementById('ovDistributionLabel');
        if (bar && total > 0) {
            const p1 = Math.round((catCount / total) * 100);
            const p2 = Math.round((promoCount / total) * 100);
            const p3 = Math.max(0, 100 - p1 - p2);
            const segs = bar.querySelectorAll('.dist-seg');
            if (segs[0]) segs[0].style.width = `${p1}%`;
            if (segs[1]) segs[1].style.width = `${p2}%`;
            if (segs[2]) segs[2].style.width = `${p3}%`;
        }
        if (distLbl) distLbl.textContent = `${total} Kartu Terpublikasi`;

        // Mini live storefront widget in Overview
        const firstSlide = state.promo_slides[0] || {};
        const miniBadge = document.getElementById('ovMiniSlideBadge');
        const miniTitle = document.getElementById('ovMiniSlideTitle');
        const miniImg = document.getElementById('ovMiniSlideImg');
        if (miniBadge) miniBadge.textContent = firstSlide.badge || 'Promo Utama';
        if (miniTitle) miniTitle.textContent = stripBreakTags(firstSlide.title || 'BELANJA HEMAT DI AMANMART!');
        if (miniImg) applySafeImg(miniImg, firstSlide.image || '');

        const cd = state.countdown || {};
        const cdCalc = computeCountdownDisplay(cd);
        const miniCdTitle = document.getElementById('ovMiniCdTitle');
        const miniCdTimer = document.getElementById('ovMiniCdTimer');
        const miniCdMode = document.getElementById('ovMiniCdMode');
        if (miniCdTitle) miniCdTitle.textContent = cd.title || 'FLASH PROMO';
        if (miniCdTimer) miniCdTimer.textContent = `${pad2(cdCalc.d)} : ${pad2(cdCalc.h)} : ${pad2(cdCalc.m)}`;
        if (miniCdMode) miniCdMode.textContent = cdCalc.mode;
    }

    function renderAll() {
        updateOverviewAndCounters();
        renderCatalogGrid();
        renderPromoGrid();
        renderCountdownForm();
        renderCategoriesGrid();
        renderPromoPagesGrid();
        renderArticlesGrid();
        renderReelsGrid();
        renderActivityLog();
    }

    // =========================================================
    // 5. RENDER GRIDS: CATALOG, PROMO, CATEGORIES
    // =========================================================
    const GRIP_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.8"></circle><circle cx="15" cy="6" r="1.8"></circle><circle cx="9" cy="12" r="1.8"></circle><circle cx="15" cy="12" r="1.8"></circle><circle cx="9" cy="18" r="1.8"></circle><circle cx="15" cy="18" r="1.8"></circle></svg>';
    const STAR_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';
    const COPY_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';

    function renderTagsHtml(tags) {
        if (!Array.isArray(tags) || tags.length === 0) {
            return '<span class="adm-tag-pill more">Belum ada tag</span>';
        }
        const shown = tags.slice(0, 3).map((t) => `<span class="adm-tag-pill">${escapeHtml(t)}</span>`).join('');
        const extra = tags.length > 3 ? `<span class="adm-tag-pill more">+${tags.length - 3}</span>` : '';
        return shown + extra;
    }

    // --- Tab 1: Explore Katalog Kami ---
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
                    (item.description || '').toLowerCase().includes(query) ||
                    (Array.isArray(item.tags) && item.tags.some((t) => t.toLowerCase().includes(query)))
                );
            });

        if (list.length === 0) {
            grid.innerHTML = '<div class="adm-empty-state">Tidak ada kartu katalog yang cocok dengan pencarian Anda.</div>';
            return;
        }

        list.forEach(({ item, idx }) => {
            const card = document.createElement('article');
            card.className = 'adm-item-card';

            card.innerHTML = `
                <div class="adm-card-media">
                    <img alt="${escapeHtml(item.title || '')}">
                    <div class="adm-card-badges">
                        <div class="adm-badge-group">
                            <span class="adm-drag-grip" title="Seret untuk mengubah urutan">${GRIP_SVG}</span>
                            <span class="adm-badge">#${idx + 1}</span>
                            ${item.featured ? '<span class="adm-badge featured">Utama</span>' : ''}
                        </div>
                        <button type="button" class="adm-star-btn${item.featured ? ' is-featured' : ''}" data-action="toggle-featured" title="${item.featured ? 'Hapus status Kartu Utama' : 'Jadikan Kartu Utama (Center)'}">
                            ${STAR_SVG}
                        </button>
                    </div>
                </div>
                <div class="adm-card-body">
                    <h3 class="adm-card-title">${escapeHtml(item.title || '')}</h3>
                    <p class="adm-card-desc">${escapeHtml(item.description || '')}</p>
                    <div class="adm-card-tags">${renderTagsHtml(item.tags)}</div>
                </div>
                <div class="adm-card-actions">
                    <div class="adm-order-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="-1" ${idx === 0 ? 'disabled' : ''} title="Geser kiri">&larr;</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="1" ${idx === state.catalog.length - 1 ? 'disabled' : ''} title="Geser kanan">&rarr;</button>
                    </div>
                    <div class="adm-crud-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-dup" data-action="duplicate" title="Duplikat kartu">${COPY_SVG}</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-img" data-action="quick-img">Foto</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-edit" data-action="edit">Edit</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-del" data-action="delete">Hapus</button>
                    </div>
                </div>
            `;

            applySafeImg(card.querySelector('.adm-card-media img'), item.image);
            bindDragSortable(card, 'catalog', idx);

            card.querySelector('[data-action="toggle-featured"]').addEventListener('click', async () => {
                const nextArr = state.catalog.map((it, i) =>
                    i === idx ? { ...it, featured: !it.featured } : it
                );
                try {
                    await saveSectionToServer(
                        { catalog: nextArr },
                        !item.featured ? `"${item.title}" dijadikan Kartu Utama.` : `Status Kartu Utama dihapus dari "${item.title}".`
                    );
                } catch (err) {
                    showToast(err.message, true);
                }
            });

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

            card.querySelector('[data-action="duplicate"]').addEventListener('click', async () => {
                const clone = {
                    ...item,
                    id: 'item-' + Date.now(),
                    featured: false,
                    title: `${item.title} (Salinan)`,
                    tags: Array.isArray(item.tags) ? [...item.tags] : []
                };
                const nextArr = [...state.catalog];
                nextArr.splice(idx + 1, 0, clone);
                try {
                    await saveSectionToServer({ catalog: nextArr }, `Kartu "${item.title}" berhasil diduplikasi.`);
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            card.querySelector('[data-action="quick-img"]').addEventListener('click', () => openEditorModal('catalog', idx, true));
            card.querySelector('[data-action="edit"]').addEventListener('click', () => openEditorModal('catalog', idx, false));

            card.querySelector('[data-action="delete"]').addEventListener('click', async () => {
                const ok = await admConfirm({
                    title: 'Hapus Kartu Katalog?',
                    message: `Kartu "${item.title}" akan dihapus dari section Explore Katalog Kami.`,
                    confirmText: 'Ya, Hapus Kartu',
                    variant: 'danger'
                });
                if (!ok) return;
                const nextArr = state.catalog.filter((_, i) => i !== idx);
                try {
                    await saveSectionToServer({ catalog: nextArr }, `Kartu "${item.title}" dihapus.`, 'danger');
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            grid.appendChild(card);
        });
    }

    // --- Tab 2: Countdown & Promo Slides ---
    function syncCountdownLivePreview() {
        const title = (document.getElementById('cdTitleInput')?.value || '').trim() || 'AMBIL PROMO NYA!!!';
        const subtitle = (document.getElementById('cdSubtitleInput')?.value || '').trim() || 'DAPATKAN DISKONYA!!';
        const ctaText = (document.getElementById('cdCtaTextInput')?.value || '').trim() || 'COBA SEKARANG';
        const ctaLink = (document.getElementById('cdCtaLinkInput')?.value || '').trim() || 'promo-kategori.php';
        const days = Number(document.getElementById('cdDaysInput')?.value || 0);
        const hours = Number(document.getElementById('cdHoursInput')?.value || 0);
        const minutes = Number(document.getElementById('cdMinutesInput')?.value || 0);
        const endDatetime = (document.getElementById('cdEndDatetimeInput')?.value || '').trim();

        const calc = computeCountdownDisplay({ days, hours, minutes, end_datetime: endDatetime });

        const setTxt = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
        };
        setTxt('cdLiveTitle', title);
        setTxt('cdLiveSubtitle', subtitle);
        setTxt('cdLiveCta', ctaText);
        setTxt('cdLiveLink', ctaLink);
        setTxt('cdLiveDays', pad2(calc.d));
        setTxt('cdLiveHours', pad2(calc.h));
        setTxt('cdLiveMinutes', pad2(calc.m));

        const hint = document.getElementById('cdModeHint');
        if (hint) {
            hint.textContent = endDatetime
                ? `Aktif: ${calc.mode} (${calc.d}h ${calc.h}j ${calc.m}m tersisa).`
                : 'Mode Durasi Manual: timer mulai dari Hari, Jam & Menit di atas.';
        }
    }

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
        syncCountdownLivePreview();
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
                        <div class="adm-badge-group">
                            <span class="adm-drag-grip" title="Seret untuk mengubah urutan slide">${GRIP_SVG}</span>
                            <span class="adm-badge">Slide #${idx + 1}</span>
                        </div>
                        <span class="adm-badge featured">${escapeHtml(slide.badge || 'Promo')}</span>
                    </div>
                </div>
                <div class="adm-card-body">
                    <h3 class="adm-card-title">${escapeHtml(cleanTitle)}</h3>
                    <p class="adm-card-desc">${escapeHtml(slide.subtitle || '')}</p>
                    <div class="adm-card-meta">CTA: "${escapeHtml(slide.cta_text || 'Lihat Promo!')}" &rarr; ${escapeHtml(slide.cta_link || 'promo-kategori.php')}</div>
                </div>
                <div class="adm-card-actions">
                    <div class="adm-order-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="-1" ${idx === 0 ? 'disabled' : ''}>&larr;</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="1" ${idx === state.promo_slides.length - 1 ? 'disabled' : ''}>&rarr;</button>
                    </div>
                    <div class="adm-crud-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-dup" data-action="duplicate" title="Duplikat slide">${COPY_SVG}</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-img" data-action="quick-img">Foto</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-edit" data-action="edit">Edit</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-del" data-action="delete">Hapus</button>
                    </div>
                </div>
            `;

            applySafeImg(card.querySelector('.adm-card-media img'), slide.image);
            bindDragSortable(card, 'promo', idx);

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

            card.querySelector('[data-action="duplicate"]').addEventListener('click', async () => {
                const clone = {
                    ...slide,
                    id: 'slide-' + Date.now(),
                    badge: `${slide.badge || 'Promo'} (Salinan)`,
                    products: Array.isArray(slide.products) ? [...slide.products] : []
                };
                const nextArr = [...state.promo_slides];
                nextArr.splice(idx + 1, 0, clone);
                try {
                    await saveSectionToServer({ promo_slides: nextArr }, 'Slide promo berhasil diduplikasi.');
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            card.querySelector('[data-action="quick-img"]').addEventListener('click', () => openEditorModal('promo', idx, true));
            card.querySelector('[data-action="edit"]').addEventListener('click', () => openEditorModal('promo', idx, false));

            card.querySelector('[data-action="delete"]').addEventListener('click', async () => {
                if (state.promo_slides.length <= 1) {
                    showToast('Minimal harus ada 1 slide promo aktif.', true);
                    return;
                }
                const ok = await admConfirm({
                    title: 'Hapus Slide Promo?',
                    message: `Slide "${cleanTitle}" akan dihapus dari banner promo beranda.`,
                    confirmText: 'Ya, Hapus Slide',
                    variant: 'danger'
                });
                if (!ok) return;
                const nextArr = state.promo_slides.filter((_, i) => i !== idx);
                try {
                    await saveSectionToServer({ promo_slides: nextArr }, 'Slide promo berhasil dihapus.', 'danger');
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            grid.appendChild(card);
        });
    }

    // --- Tab 3: Kategori Unggulan ---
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
            const themeClass = escapeHtml(cat.theme || 'theme-green');

            card.innerHTML = `
                <div class="adm-cat-accent-strip ${themeClass}"></div>
                <div class="adm-card-media">
                    <img alt="${escapeHtml(cat.name || '')}">
                    <div class="adm-card-badges">
                        <div class="adm-badge-group">
                            <span class="adm-drag-grip" title="Seret untuk mengubah urutan kategori">${GRIP_SVG}</span>
                            <span class="adm-badge">#${idx + 1}</span>
                        </div>
                        <span class="adm-badge ${themeClass}">${escapeHtml(cat.badge || cat.name || '')}</span>
                    </div>
                </div>
                <div class="adm-card-body">
                    <h3 class="adm-card-title">${escapeHtml(cat.name || '')}</h3>
                    <p class="adm-card-desc">${escapeHtml(cat.subtitle || '')} — ${escapeHtml(cat.description || '')}</p>
                    <div class="adm-card-tags">${renderTagsHtml(cat.products)}</div>
                </div>
                <div class="adm-card-actions">
                    <div class="adm-order-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="-1" ${idx === 0 ? 'disabled' : ''}>&larr;</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="1" ${idx === state.categories.length - 1 ? 'disabled' : ''}>&rarr;</button>
                    </div>
                    <div class="adm-crud-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-dup" data-action="duplicate" title="Duplikat kategori">${COPY_SVG}</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-img" data-action="quick-img">Foto</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-edit" data-action="edit">Edit</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-del" data-action="delete">Hapus</button>
                    </div>
                </div>
            `;

            applySafeImg(card.querySelector('.adm-card-media img'), cat.image);
            bindDragSortable(card, 'categories', idx);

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

            card.querySelector('[data-action="duplicate"]').addEventListener('click', async () => {
                const clone = {
                    ...cat,
                    id: 'cat-' + Date.now(),
                    key: `${cat.key || 'cat'}-${String(Date.now()).slice(-4)}`,
                    name: `${cat.name} (Salinan)`,
                    products: Array.isArray(cat.products) ? [...cat.products] : []
                };
                const nextArr = [...state.categories];
                nextArr.splice(idx + 1, 0, clone);
                try {
                    await saveSectionToServer({ categories: nextArr }, `Kategori "${cat.name}" berhasil diduplikasi.`);
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            card.querySelector('[data-action="quick-img"]').addEventListener('click', () => openEditorModal('categories', idx, true));
            card.querySelector('[data-action="edit"]').addEventListener('click', () => openEditorModal('categories', idx, false));

            card.querySelector('[data-action="delete"]').addEventListener('click', async () => {
                const ok = await admConfirm({
                    title: 'Hapus Kategori Unggulan?',
                    message: `Kategori "${cat.name}" beserta daftar produknya akan dihapus dari beranda.`,
                    confirmText: 'Ya, Hapus Kategori',
                    variant: 'danger'
                });
                if (!ok) return;
                const nextArr = state.categories.filter((_, i) => i !== idx);
                try {
                    await saveSectionToServer({ categories: nextArr }, `Kategori "${cat.name}" dihapus.`, 'danger');
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            grid.appendChild(card);
        });
    }

    // --- Tab 4: Mailer Promo Page (promo-kategori.php) ---
    function renderPromoPagesGrid() {
        const grid = document.getElementById('gridPromoPages');
        const searchEl = document.getElementById('searchPromoPages');
        if (!grid) return;

        const query = searchEl ? searchEl.value.trim().toLowerCase() : '';
        grid.innerHTML = '';

        const pagesObj = (state.promo_pages && typeof state.promo_pages === 'object') ? state.promo_pages : {};
        const entries = Object.entries(pagesObj).filter(([slug, page]) => {
            if (!query) return true;
            return (
                slug.toLowerCase().includes(query) ||
                (page.label || '').toLowerCase().includes(query) ||
                (page.badge || '').toLowerCase().includes(query) ||
                (page.headline || '').toLowerCase().includes(query)
            );
        });

        if (entries.length === 0) {
            grid.innerHTML = '<div class="adm-empty-state">Tidak ada halaman mailer promo yang cocok.</div>';
            return;
        }

        entries.forEach(([slug, page]) => {
            const card = document.createElement('article');
            card.className = 'adm-item-card';

            const leftPoster = page.flyer_mode === 'poster';
            const rightPoster = page.banner_mode === 'poster';
            const itemCount = Array.isArray(page.items) ? page.items.length : 0;

            card.innerHTML = `
                <div class="adm-mailer-dual-media">
                    <div class="adm-mailer-thumb">
                        <img class="js-left-thumb" alt="Mailer Kiri ${escapeHtml(page.label || slug)}">
                        <span class="adm-mailer-thumb-tag">Kiri</span>
                        <span class="adm-mailer-mode-pill${leftPoster ? '' : ' alt'}">${leftPoster ? 'Poster Penuh' : 'Kartu + Foto'}</span>
                    </div>
                    <div class="adm-mailer-thumb">
                        <img class="js-right-thumb" alt="Mailer Kanan ${escapeHtml(page.label || slug)}">
                        <span class="adm-mailer-thumb-tag">Kanan</span>
                        <span class="adm-mailer-mode-pill${rightPoster ? '' : ' alt'}">${rightPoster ? 'Gambar Penuh' : 'Banner Teks'}</span>
                    </div>
                </div>
                <div class="adm-card-body">
                    <h3 class="adm-card-title">${escapeHtml(page.label || slug)} <small style="font-weight:600;color:var(--adm-muted);font-size:0.76rem;">(?kategori=${escapeHtml(slug)})</small></h3>
                    <p class="adm-card-desc"><strong>${escapeHtml(page.headline || '')}</strong> — ${escapeHtml(page.subheadline || page.badge || '')}</p>
                    <div class="adm-card-meta">${escapeHtml(page.periode || 'Berlaku hingga 1-30')} &bull; ${itemCount} item promo mini</div>
                </div>
                <div class="adm-card-actions">
                    <a href="promo-kategori.php?kategori=${encodeURIComponent(slug)}" target="_blank" rel="noopener noreferrer" class="adm-btn adm-btn-xs adm-btn-secondary">Lihat Halaman &rarr;</a>
                    <div class="adm-crud-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-edit" data-action="edit">Edit Mailer</button>
                        ${slug !== 'semua' ? '<button type="button" class="adm-btn adm-btn-xs adm-btn-del" data-action="delete">Hapus</button>' : ''}
                    </div>
                </div>
            `;

            applySafeImg(card.querySelector('.js-left-thumb'), page.flyer_img);
            applySafeImg(card.querySelector('.js-right-thumb'), page.banner_img);

            card.querySelector('[data-action="edit"]')?.addEventListener('click', () => {
                openEditorModal('promo_pages', slug, false);
            });

            card.querySelector('[data-action="delete"]')?.addEventListener('click', async () => {
                const ok = await admConfirm({
                    title: 'Hapus Halaman Promo Kategori?',
                    message: `Tab promo "${page.label || slug}" akan dihapus dari promo-kategori.php.`,
                    confirmText: 'Ya, Hapus Halaman',
                    variant: 'danger'
                });
                if (!ok) return;
                const nextPages = { ...pagesObj };
                delete nextPages[slug];
                try {
                    await saveSectionToServer({ promo_pages: nextPages }, `Halaman promo "${page.label || slug}" dihapus.`, 'danger');
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            grid.appendChild(card);
        });
    }

    // --- Mini Promo Items Builder (Promo Page Editor) ---
    function setMailerModeSwitch(switchId, hiddenId, val) {
        const hidden = document.getElementById(hiddenId);
        if (hidden) hidden.value = val;
        document.querySelectorAll(`#${switchId} .adm-seg-btn`).forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.mode === val);
        });
    }

    function createPromoItemRow(item = { name: '', price: '', disc: '' }) {
        const row = document.createElement('div');
        row.className = 'adm-pp-item-row';
        row.innerHTML = `
            <input type="text" class="js-pp-name" placeholder="Nama produk" value="${escapeHtml(item.name || '')}">
            <input type="text" class="js-pp-price" placeholder="Rp 25.000" value="${escapeHtml(item.price || '')}">
            <input type="text" class="js-pp-disc" placeholder="-25%" value="${escapeHtml(item.disc || '')}">
            <button type="button" class="adm-pp-item-del" title="Hapus item">&times;</button>
        `;
        row.querySelectorAll('input').forEach((inp) => {
            inp.addEventListener('input', renderEditorLivePreview);
        });
        row.querySelector('.adm-pp-item-del').addEventListener('click', () => {
            row.remove();
            renderEditorLivePreview();
        });
        return row;
    }

    function renderPromoPageItemsEditor(items) {
        const list = document.getElementById('edPpItemsList');
        if (!list) return;
        list.innerHTML = '';
        const arr = Array.isArray(items) && items.length > 0 ? items : [];
        arr.forEach((it) => list.appendChild(createPromoItemRow(it)));
    }

    function readPromoPageItemsEditor() {
        const list = document.getElementById('edPpItemsList');
        if (!list) return [];
        const items = [];
        list.querySelectorAll('.adm-pp-item-row').forEach((row) => {
            const name = row.querySelector('.js-pp-name')?.value.trim() || '';
            const price = row.querySelector('.js-pp-price')?.value.trim() || '';
            const disc = row.querySelector('.js-pp-disc')?.value.trim() || '';
            if (name) {
                items.push({
                    name,
                    price: price || 'Promo Spesial',
                    disc: disc || 'PROMO'
                });
            }
        });
        return items;
    }

    // --- Tab 5: News & Artikel Amanmart ---
    function renderArticlesGrid() {
        const grid = document.getElementById('gridArticles');
        const searchEl = document.getElementById('searchArticles');
        if (!grid) return;

        const articlesArr = Array.isArray(state.articles) ? state.articles : [];
        const query = searchEl ? searchEl.value.trim().toLowerCase() : '';
        grid.innerHTML = '';

        const list = articlesArr
            .map((art, idx) => ({ art, idx }))
            .filter(({ art }) => {
                if (!query) return true;
                return (
                    (art.title || '').toLowerCase().includes(query) ||
                    (art.excerpt || '').toLowerCase().includes(query) ||
                    (art.category || '').toLowerCase().includes(query) ||
                    (art.author || '').toLowerCase().includes(query) ||
                    (art.badge || '').toLowerCase().includes(query)
                );
            });

        if (list.length === 0) {
            grid.innerHTML = '<div class="adm-empty-state">Tidak ada artikel yang cocok dengan pencarian Anda.</div>';
            return;
        }

        list.forEach(({ art, idx }) => {
            const card = document.createElement('article');
            card.className = 'adm-item-card';

            card.innerHTML = `
                <div class="adm-card-media">
                    <img alt="${escapeHtml(art.title || '')}">
                    <div class="adm-card-badges">
                        <div class="adm-badge-group">
                            <span class="adm-drag-grip" title="Seret untuk mengubah urutan artikel">${GRIP_SVG}</span>
                            <span class="adm-badge">#${idx + 1}</span>
                            ${art.featured ? '<span class="adm-badge featured">Sorotan Utama</span>' : `<span class="adm-badge theme-green">${escapeHtml(art.category || 'Artikel')}</span>`}
                        </div>
                        <button type="button" class="adm-star-btn${art.featured ? ' is-featured' : ''}" data-action="toggle-featured" title="${art.featured ? 'Sorotan Utama aktif' : 'Jadikan Sorotan Utama'}">
                            ${STAR_SVG}
                        </button>
                    </div>
                </div>
                <div class="adm-card-body">
                    <h3 class="adm-card-title">${escapeHtml(art.title || '')}</h3>
                    <p class="adm-card-desc">${escapeHtml(art.excerpt || '')}</p>
                    <div class="adm-card-meta">${escapeHtml(art.author || 'Redaksi Amanmart')} &bull; ${escapeHtml(art.date || '')} &bull; ${escapeHtml(art.read_time || '4 min read')}</div>
                </div>
                <div class="adm-card-actions">
                    <div class="adm-order-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="-1" ${idx === 0 ? 'disabled' : ''}>&larr;</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="1" ${idx === articlesArr.length - 1 ? 'disabled' : ''}>&rarr;</button>
                    </div>
                    <div class="adm-crud-btns">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-dup" data-action="duplicate" title="Duplikat artikel">${COPY_SVG}</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-img" data-action="quick-img">Foto</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-edit" data-action="edit">Edit</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-del" data-action="delete">Hapus</button>
                    </div>
                </div>
            `;

            applySafeImg(card.querySelector('.adm-card-media img'), art.image);
            bindDragSortable(card, 'articles', idx);

            card.querySelector('[data-action="toggle-featured"]').addEventListener('click', async () => {
                const nextArr = articlesArr.map((it, i) => ({
                    ...it,
                    featured: i === idx ? !art.featured : false
                }));
                try {
                    await saveSectionToServer(
                        { articles: nextArr },
                        !art.featured ? `"${art.title}" dijadikan Sorotan Utama.` : 'Status Sorotan Utama dilepas.'
                    );
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            card.querySelectorAll('[data-move]').forEach((btn) => {
                btn.addEventListener('click', async () => {
                    const dir = Number(btn.dataset.move);
                    const nextArr = [...articlesArr];
                    if (!moveItem(nextArr, idx, dir)) return;
                    try {
                        await saveSectionToServer({ articles: nextArr }, 'Urutan artikel diperbarui.');
                    } catch (err) {
                        showToast(err.message, true);
                    }
                });
            });

            card.querySelector('[data-action="duplicate"]').addEventListener('click', async () => {
                const clone = {
                    ...art,
                    id: 'art-' + Date.now(),
                    featured: false,
                    title: `${art.title} (Salinan)`,
                    body: Array.isArray(art.body) ? [...art.body] : []
                };
                const nextArr = [...articlesArr];
                nextArr.splice(idx + 1, 0, clone);
                try {
                    await saveSectionToServer({ articles: nextArr }, 'Artikel berhasil diduplikasi.');
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            card.querySelector('[data-action="quick-img"]').addEventListener('click', () => openEditorModal('articles', idx, true));
            card.querySelector('[data-action="edit"]').addEventListener('click', () => openEditorModal('articles', idx, false));

            card.querySelector('[data-action="delete"]').addEventListener('click', async () => {
                const ok = await admConfirm({
                    title: 'Hapus Artikel Ini?',
                    message: `Artikel "${art.title}" akan dihapus dari section News & Artikel di beranda.`,
                    confirmText: 'Ya, Hapus Artikel',
                    variant: 'danger'
                });
                if (!ok) return;
                const nextArr = articlesArr.filter((_, i) => i !== idx);
                try {
                    await saveSectionToServer({ articles: nextArr }, 'Artikel berhasil dihapus.', 'danger');
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            grid.appendChild(card);
        });
    }

    function renderReelsGrid() {
        const grid = document.getElementById('gridReels');
        const searchEl = document.getElementById('searchReels');
        if (!grid) return;

        const reelsArr = Array.isArray(state.reels) ? state.reels : [];
        const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
        const list = reelsArr
            .map((item, idx) => ({ item, idx }))
            .filter(({ item }) => {
                if (!q) return true;
                return `${item.url || ''} ${item.tag || ''} ${item.caption || ''} ${item.shortcode || ''}`.toLowerCase().includes(q);
            });

        grid.innerHTML = '';
        if (list.length === 0) {
            grid.innerHTML = '<div class="adm-empty-state">Belum ada Instagram Reels. Tempel URL Instagram di kotak atas lalu klik <strong>Tambah &amp; Tampilkan</strong>.</div>';
            return;
        }

        const heartSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#FF3040" stroke="#FFFFFF" stroke-width="1.6"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';

        list.forEach(({ item, idx }) => {
            const parsed = parseReelUrlClient(item.url || '');
            const typeBadge = parsed.type === 'embed'
                ? (parsed.ig_kind === 'p' ? 'IG POST' : 'IG REEL')
                : (parsed.type === 'image' ? 'FOTO' : 'VIDEO');

            let mediaHtml = '';
            if (parsed.type === 'embed' && parsed.embed_url) {
                mediaHtml = `<iframe src="${escapeHtml(parsed.embed_url)}" loading="lazy" scrolling="no" frameborder="0" allowtransparency="true" title="Preview Instagram ${escapeHtml(parsed.shortcode)}"></iframe>`;
            } else if (parsed.type === 'image') {
                mediaHtml = `<img class="js-reel-img" alt="${escapeHtml(item.tag || 'Foto Reels')}">`;
            } else {
                mediaHtml = `<video src="${escapeHtml(item.url || '')}" muted playsinline preload="metadata"></video>`;
            }

            const card = document.createElement('article');
            card.className = 'adm-item-card';
            card.innerHTML = `
                <div class="adm-reel-card-media">
                    ${mediaHtml}
                    <span class="adm-drag-handle" title="Seret untuk ubah urutan">${GRIP_SVG}</span>
                    <span class="adm-media-badge">${escapeHtml(typeBadge)}</span>
                    <span class="adm-reel-center-heart-mini" title="Tombol Like Instagram di tengah kotak">${heartSvg}<span>${Number(item.likes) || 0}</span></span>
                </div>
                <div class="adm-card-body">
                    <h3 class="adm-card-title">${escapeHtml(item.tag || parsed.detectLabel)}</h3>
                    <span class="adm-reel-url-chip" title="${escapeHtml(item.url || '')}">${escapeHtml(item.url || '')}</span>
                    <p class="adm-card-desc">${escapeHtml(item.caption || 'Postingan resmi @amanmart.official di Instagram.')}</p>
                    <div class="adm-card-actions">
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="-1" ${idx === 0 ? 'disabled' : ''}>&larr;</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-move="1" ${idx === reelsArr.length - 1 ? 'disabled' : ''}>&rarr;</button>
                        <a href="${escapeHtml(item.instagram_url || item.url || IG_PROFILE_FALLBACK)}" target="_blank" rel="noopener noreferrer" class="adm-btn adm-btn-xs adm-btn-secondary">Buka</a>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-secondary" data-action="edit">Edit</button>
                        <button type="button" class="adm-btn adm-btn-xs adm-btn-danger" data-action="delete">Hapus</button>
                    </div>
                </div>
            `;

            if (parsed.type === 'image') {
                applySafeImg(card.querySelector('.js-reel-img'), item.url || '');
            }

            bindDragSortable(card, 'reels', idx);

            card.querySelectorAll('[data-move]').forEach((btn) => {
                btn.addEventListener('click', async () => {
                    const delta = Number(btn.dataset.move);
                    const target = idx + delta;
                    if (target < 0 || target >= reelsArr.length) return;
                    const nextArr = [...reelsArr];
                    [nextArr[idx], nextArr[target]] = [nextArr[target], nextArr[idx]];
                    try {
                        await saveSectionToServer({ reels: nextArr }, 'Urutan Instagram Reels diperbarui.');
                    } catch (err) {
                        showToast(err.message, true);
                    }
                });
            });

            card.querySelector('[data-action="edit"]').addEventListener('click', () => openEditorModal('reels', idx, false));
            card.querySelector('[data-action="delete"]').addEventListener('click', async () => {
                const ok = await admConfirm({
                    title: 'Hapus Item Reels?',
                    message: `Item "${item.tag || item.url}" akan dihapus dari showcase Instagram Reels.`,
                    confirmText: 'Ya, Hapus',
                    variant: 'danger'
                });
                if (!ok) return;
                const nextArr = reelsArr.filter((_, i) => i !== idx);
                try {
                    await saveSectionToServer({ reels: nextArr }, 'Item Instagram Reels berhasil dihapus.', 'danger');
                } catch (err) {
                    showToast(err.message, true);
                }
            });

            grid.appendChild(card);
        });
    }

    // =========================================================
    // 6. INTERACTIVE CHIP BUILDER & MEDIA STRIP
    // =========================================================
    function setChipList(targetId, items) {
        chipStores[targetId] = (Array.isArray(items) ? items : [])
            .map((s) => String(s).trim())
            .filter(Boolean);
        renderChips(targetId);
    }

    function addChipsFromString(targetId, rawText) {
        const parts = String(rawText || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        if (parts.length === 0) return;
        const current = chipStores[targetId] || [];
        parts.forEach((p) => {
            if (!current.includes(p)) current.push(p);
        });
        chipStores[targetId] = current;
        renderChips(targetId);
    }

    function renderChips(targetId) {
        const hiddenEl = document.getElementById(targetId);
        const listEl = document.getElementById(`${targetId}Chips`);
        const arr = chipStores[targetId] || [];
        if (hiddenEl) hiddenEl.value = arr.join(', ');
        if (!listEl) return;

        listEl.innerHTML = '';
        arr.forEach((tag, i) => {
            const pill = document.createElement('span');
            pill.className = 'adm-chip';
            pill.innerHTML = `${escapeHtml(tag)} <button type="button" aria-label="Hapus ${escapeHtml(tag)}">&times;</button>`;
            pill.querySelector('button').addEventListener('click', () => {
                chipStores[targetId].splice(i, 1);
                renderChips(targetId);
                renderEditorLivePreview();
            });
            listEl.appendChild(pill);
        });
    }

    function setupChipBuilder(targetId, inputId) {
        const input = document.getElementById(inputId);
        if (!input) return;

        const commitInput = () => {
            const val = input.value.trim();
            if (!val) return;
            addChipsFromString(targetId, val);
            input.value = '';
            renderEditorLivePreview();
        };

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                commitInput();
            } else if (e.key === 'Backspace' && input.value === '' && chipStores[targetId]?.length > 0) {
                chipStores[targetId].pop();
                renderChips(targetId);
                renderEditorLivePreview();
            }
        });

        input.addEventListener('blur', commitInput);
    }

    function collectUniqueMediaUrls() {
        const set = new Set(sessionUploadedImages);
        state.catalog.forEach((it) => it.image && set.add(it.image));
        state.promo_slides.forEach((it) => it.image && set.add(it.image));
        state.categories.forEach((it) => it.image && set.add(it.image));
        Object.values(state.promo_pages || {}).forEach((p) => {
            if (p && p.flyer_img) set.add(p.flyer_img);
            if (p && p.banner_img) set.add(p.banner_img);
        });
        (state.articles || []).forEach((a) => a && a.image && set.add(a.image));
        return Array.from(set).filter(Boolean).slice(0, 16);
    }

    function renderMediaStrip(activeUrl) {
        const strip = document.getElementById('edMediaStrip');
        const wrap = document.getElementById('edMediaStripWrap');
        if (!strip || !wrap) return;

        const urls = collectUniqueMediaUrls();
        if (urls.length === 0) {
            wrap.hidden = true;
            return;
        }
        wrap.hidden = false;
        strip.innerHTML = '';

        urls.forEach((url) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `adm-media-pick${url === activeUrl ? ' active' : ''}`;
            btn.title = url;
            btn.innerHTML = '<img alt="Media">';
            applySafeImg(btn.querySelector('img'), url);
            btn.addEventListener('click', () => {
                const imgUrlInput = document.getElementById('edImageUrl');
                const previewImg = document.getElementById('edPreviewImg');
                if (imgUrlInput) imgUrlInput.value = url;
                applySafeImg(previewImg, url);
                strip.querySelectorAll('.adm-media-pick').forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                renderEditorLivePreview();
            });
            strip.appendChild(btn);
        });
    }

    // =========================================================
    // 7. SPLIT LIVE-STUDIO EDITOR MODAL + REAL-TIME WYSIWYG
    // =========================================================
    function setThemeSwatch(themeVal) {
        const selectEl = document.getElementById('edCatgTheme');
        if (selectEl) selectEl.value = themeVal;
        document.querySelectorAll('#edThemeSwatches .adm-swatch').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.themeVal === themeVal);
        });
    }

    function renderEditorLivePreview() {
        const stage = document.getElementById('edLivePreviewStage');
        if (!stage) return;

        const section = document.getElementById('edSection')?.value || 'catalog';
        const imgUrl = (document.getElementById('edImageUrl')?.value || '').trim();

        if (section === 'catalog') {
            const title = (document.getElementById('edCatTitle')?.value || '').trim() || 'Judul Kartu Katalog';
            const featured = document.getElementById('edCatFeatured')?.value === 'true';

            stage.innerHTML = `
                <div class="adm-wysiwyg-catalog${featured ? ' is-featured' : ''}">
                    <div class="adm-wysiwyg-catalog-img">
                        <img alt="${escapeHtml(title)}">
                        ${featured ? '<span class="adm-wysiwyg-featured-chip">Kartu Utama</span>' : ''}
                    </div>
                    <div class="adm-wysiwyg-catalog-body">
                        <h4>${escapeHtml(title)}</h4>
                        <span class="adm-wysiwyg-catalog-pill">Lihat Detail &rarr;</span>
                    </div>
                </div>
            `;
            applySafeImg(stage.querySelector('img'), imgUrl);
        } else if (section === 'promo') {
            const rawTitle = (document.getElementById('edPromoTitle')?.value || '').trim() || 'BELANJA HEMAT\nDI AMANMART!';
            const badge = (document.getElementById('edPromoBadge')?.value || '').trim() || 'Promo Amanmart';
            const subtitle = (document.getElementById('edPromoSubtitle')?.value || '').trim() || 'Diskon harian untuk kebutuhan pokok keluarga.';
            const ctaText = (document.getElementById('edPromoCtaText')?.value || '').trim() || 'Lihat Promo!';
            const safeTitleHtml = rawTitle.split(/\r?\n/).map((l) => escapeHtml(l)).join('<br>');

            stage.innerHTML = `
                <div class="adm-wysiwyg-promo">
                    <div>
                        <span class="adm-wysiwyg-promo-badge">${escapeHtml(badge)}</span>
                        <h4>${safeTitleHtml}</h4>
                        <p>${escapeHtml(subtitle)}</p>
                        <span class="adm-wysiwyg-promo-btn">${escapeHtml(ctaText)}</span>
                    </div>
                    <div class="adm-wysiwyg-promo-img">
                        <img alt="Promo Preview">
                    </div>
                </div>
            `;
            applySafeImg(stage.querySelector('img'), imgUrl);
        } else if (section === 'categories') {
            const name = (document.getElementById('edCatgName')?.value || '').trim() || 'Nama Kategori';
            const subtitle = (document.getElementById('edCatgSubtitle')?.value || '').trim() || 'Subjudul singkat kategori';
            const theme = document.getElementById('edCatgTheme')?.value || 'theme-green';

            stage.innerHTML = `
                <div class="adm-wysiwyg-cat">
                    <div class="adm-wysiwyg-cat-top ${escapeHtml(theme)}">
                        <img alt="${escapeHtml(name)}">
                    </div>
                    <div class="adm-wysiwyg-cat-bottom">
                        <h4>${escapeHtml(name)}</h4>
                        <p>${escapeHtml(subtitle)}</p>
                        <span class="adm-wysiwyg-cat-btn">Lihat &rarr;</span>
                    </div>
                </div>
            `;
            applySafeImg(stage.querySelector('img'), imgUrl);
        } else if (section === 'promo_pages') {
            const leftImg = (document.getElementById('edPpFlyerImg')?.value || '').trim();
            const leftMode = document.getElementById('edPpFlyerMode')?.value || 'card';
            const rightImg = (document.getElementById('edPpBannerImg')?.value || '').trim();
            const rightMode = document.getElementById('edPpBannerMode')?.value || 'overlay';
            const badge = (document.getElementById('edPpBadge')?.value || '').trim() || 'PROMO BULAN BELANJA';
            const headline = (document.getElementById('edPpHeadline')?.value || '').trim() || 'BULAN BELANJA!';
            const subheadline = (document.getElementById('edPpSubheadline')?.value || '').trim() || 'Diskon hingga 50% kebutuhan keluarga';
            const periode = (document.getElementById('edPpPeriode')?.value || '').trim() || 'Berlaku hingga 1-30';
            const discount = (document.getElementById('edPpDiscount')?.value || '').trim() || '50%';
            const ctaHeading = (document.getElementById('edPpCtaHeading')?.value || '').trim() || 'AMBIL PROMO NYA!!!';
            const ctaText = (document.getElementById('edPpCtaText')?.value || '').trim() || 'DAPATKAN DISKONYA!!';
            const items = readPromoPageItemsEditor().slice(0, 4);

            const leftHtml = leftMode === 'poster'
                ? `<div class="adm-wysiwyg-pp-left is-poster"><img class="js-pp-prev-left" alt="Mailer Kiri"></div>`
                : `<div class="adm-wysiwyg-pp-left">
                        <div class="adm-wysiwyg-pp-left-card">
                            <div class="adm-wysiwyg-pp-left-top"><span>Amanmart</span><span>${escapeHtml(periode)}</span></div>
                            <div class="adm-wysiwyg-pp-left-title"><strong>PROMO HEBOH!</strong><span class="adm-wysiwyg-pp-burst">${escapeHtml(discount)}</span></div>
                            <div class="adm-wysiwyg-pp-mini-grid">
                                ${(items.length ? items : [{ name: 'Produk Promo', price: 'Rp 25.000' }]).map((it) => `
                                    <div class="adm-wysiwyg-pp-mini-box">${escapeHtml(it.name)}<b>${escapeHtml(it.price)}</b></div>
                                `).join('')}
                            </div>
                            <div class="adm-wysiwyg-pp-left-photo"><img class="js-pp-prev-left" alt="Foto Flyer"></div>
                        </div>
                   </div>`;

            const rightBannerHtml = rightMode === 'poster'
                ? `<div class="adm-wysiwyg-pp-banner is-poster"><img class="js-pp-prev-right" alt="Mailer Kanan"></div>`
                : `<div class="adm-wysiwyg-pp-banner">
                        <img class="js-pp-prev-right" alt="Banner Kanan">
                        <div class="adm-wysiwyg-pp-banner-ov">
                            <span>${escapeHtml(badge)}</span>
                            <strong>${escapeHtml(headline)}</strong>
                            <small>${escapeHtml(subheadline)}</small>
                        </div>
                   </div>`;

            stage.innerHTML = `
                <div class="adm-wysiwyg-pp">
                    <div class="adm-wysiwyg-pp-grid">
                        ${leftHtml}
                        <div class="adm-wysiwyg-pp-right">
                            ${rightBannerHtml}
                            <div class="adm-wysiwyg-pp-cta">
                                <strong>${escapeHtml(ctaHeading)}</strong>
                                <small>${escapeHtml(periode)}</small>
                                <span class="adm-wysiwyg-pp-cta-btn">${escapeHtml(ctaText)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            applySafeImg(stage.querySelector('.js-pp-prev-left'), leftImg);
            applySafeImg(stage.querySelector('.js-pp-prev-right'), rightImg);
        } else if (section === 'articles') {
            const title = (document.getElementById('edArtTitle')?.value || '').trim() || 'Judul Artikel Amanmart';
            const badge = (document.getElementById('edArtBadge')?.value || '').trim() || (document.getElementById('edArtCategory')?.value || '').trim() || 'ARTIKEL';
            const readTime = (document.getElementById('edArtReadTime')?.value || '').trim() || '4 min read';
            const date = (document.getElementById('edArtDate')?.value || '').trim() || '10 Des 2026';
            const author = (document.getElementById('edArtAuthor')?.value || '').trim() || 'Redaksi Amanmart';
            const excerpt = (document.getElementById('edArtExcerpt')?.value || '').trim() || 'Ringkasan singkat artikel yang menarik perhatian pembaca...';
            const featured = document.getElementById('edArtFeatured')?.value === 'true';

            stage.innerHTML = `
                <div class="adm-wysiwyg-article${featured ? ' is-featured' : ''}">
                    <div class="adm-wysiwyg-article-img">
                        <img alt="${escapeHtml(title)}">
                        ${featured ? '<span class="adm-wysiwyg-featured-chip">Sorotan Utama</span>' : ''}
                    </div>
                    <div class="adm-wysiwyg-article-body">
                        <div class="adm-wysiwyg-article-meta">
                            <span class="adm-wysiwyg-article-pill">${escapeHtml(badge)}</span>
                            <span>&bull; ${escapeHtml(readTime)}</span>
                        </div>
                        <h4>${escapeHtml(title)}</h4>
                        <p>${escapeHtml(excerpt)}</p>
                        <div class="adm-wysiwyg-article-foot">
                            <span><strong>${escapeHtml(author)}</strong> &bull; ${escapeHtml(date)}</span>
                            <span style="color:#24933F;font-weight:800;">Baca &rarr;</span>
                        </div>
                    </div>
                </div>
            `;
            applySafeImg(stage.querySelector('img'), imgUrl);
        } else if (section === 'reels') {
            const rawUrl = (document.getElementById('edReelUrl')?.value || '').trim();
            const parsed = parseReelUrlClient(rawUrl);
            const tag = (document.getElementById('edReelTag')?.value || '').trim() || (parsed.type === 'embed' ? (parsed.ig_kind === 'p' ? 'Instagram Post' : 'Instagram Reel') : 'Reels Amanmart');
            const caption = (document.getElementById('edReelCaption')?.value || '').trim() || 'Postingan resmi @amanmart.official di Instagram.';
            const likes = Math.max(0, Number(document.getElementById('edReelLikes')?.value) || 128);
            const detectHint = document.getElementById('edReelDetectHint');
            if (detectHint) {
                detectHint.textContent = rawUrl ? `Terdeteksi otomatis: ${parsed.detectLabel}` : 'Otomatis mendeteksi Embed Reel/Post Instagram, Video MP4, atau Foto.';
            }

            let mediaTag = '';
            if (parsed.type === 'image' && rawUrl) {
                mediaTag = `<img class="js-reel-prev-img" alt="${escapeHtml(tag)}">`;
            } else if (parsed.type === 'video' && rawUrl) {
                mediaTag = `<video src="${escapeHtml(rawUrl)}" muted playsinline preload="metadata"></video>`;
            }

            stage.innerHTML = `
                <div class="adm-wysiwyg-reel">
                    <div class="adm-wysiwyg-reel-inner">
                        ${mediaTag}
                        <div class="adm-wysiwyg-reel-top">
                            <span class="adm-wysiwyg-reel-pill">${escapeHtml(parsed.type === 'embed' ? (parsed.ig_kind === 'p' ? 'IG Post' : 'IG Reel') : 'Reels')}</span>
                        </div>
                        <span class="adm-reel-center-heart-mini">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="#FF3040" stroke="#FFFFFF" stroke-width="1.6"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                            <span>${likes}</span>
                        </span>
                        <div class="adm-wysiwyg-reel-foot">
                            <span>${escapeHtml(tag)}</span>
                            <p>${escapeHtml(caption)}</p>
                        </div>
                    </div>
                </div>
            `;
            if (parsed.type === 'image' && rawUrl) {
                applySafeImg(stage.querySelector('.js-reel-prev-img'), rawUrl);
            }
        }
    }

    function openEditorModal(section, index = -1, focusImage = false) {
        const modal = document.getElementById('admEditorModal');
        if (!modal) return;

        const isPromoPage = section === 'promo_pages';
        const isEdit = isPromoPage ? (typeof index === 'string' && index !== '') : index >= 0;
        const titleEl = document.getElementById('admEditorTitle');
        const pillEl = document.getElementById('admEditorSectionPill');
        const secInput = document.getElementById('edSection');
        const idxInput = document.getElementById('edIndex');
        const imgUrlInput = document.getElementById('edImageUrl');
        const imgFileInput = document.getElementById('edImageFile');
        const previewImg = document.getElementById('edPreviewImg');
        const imgStatus = document.getElementById('edImgStatus');
        const singleImgBlock = document.getElementById('admSingleImageBlock');

        const grpCatalog = document.getElementById('edFieldsCatalog');
        const grpPromo = document.getElementById('edFieldsPromo');
        const grpCategory = document.getElementById('edFieldsCategory');
        const grpPromoPage = document.getElementById('edFieldsPromoPage');
        const grpArticle = document.getElementById('edFieldsArticle');
        const grpReel = document.getElementById('edFieldsReel');
        const isReel = section === 'reels';

        if (secInput) secInput.value = section;
        if (idxInput) idxInput.value = String(index);
        if (imgFileInput) imgFileInput.value = '';
        if (imgStatus) imgStatus.textContent = 'JPG, PNG, WebP, GIF • Maksimal 5MB';

        if (singleImgBlock) singleImgBlock.hidden = isPromoPage || isReel;
        if (grpCatalog) grpCatalog.hidden = section !== 'catalog';
        if (grpPromo) grpPromo.hidden = section !== 'promo';
        if (grpCategory) grpCategory.hidden = section !== 'categories';
        if (grpPromoPage) grpPromoPage.hidden = !isPromoPage;
        if (grpArticle) grpArticle.hidden = section !== 'articles';
        if (grpReel) grpReel.hidden = !isReel;

        let currentImg = '';

        if (section === 'catalog') {
            const item = isEdit ? state.catalog[index] : null;
            if (pillEl) pillEl.textContent = 'EXPLORE KATALOG';
            if (titleEl) titleEl.textContent = isEdit ? 'Edit Kartu Katalog' : 'Tambah Kartu Katalog Baru';
            document.getElementById('edCatTitle').value = item ? item.title : '';
            const isFeat = Boolean(item && item.featured);
            document.getElementById('edCatFeatured').value = isFeat ? 'true' : 'false';
            const toggleEl = document.getElementById('edCatFeaturedToggle');
            if (toggleEl) toggleEl.checked = isFeat;
            document.getElementById('edCatDesc').value = item ? item.description : '';
            setChipList('edCatTags', item && Array.isArray(item.tags) ? item.tags : []);
            const tagIn = document.getElementById('edCatTagsInput');
            if (tagIn) tagIn.value = '';
            currentImg = item ? item.image : '';
        } else if (section === 'promo') {
            const slide = isEdit ? state.promo_slides[index] : null;
            if (pillEl) pillEl.textContent = 'PROMO BANNER';
            if (titleEl) titleEl.textContent = isEdit ? 'Edit Slide Promo' : 'Tambah Slide Promo Baru';
            document.getElementById('edPromoTitle').value = slide ? stripBreakTags(slide.title) : '';
            document.getElementById('edPromoBadge').value = slide ? slide.badge : 'Promo Amanmart';
            document.getElementById('edPromoSubtitle').value = slide ? slide.subtitle : '';
            document.getElementById('edPromoCtaText').value = slide ? slide.cta_text : 'Lihat Promo!';
            document.getElementById('edPromoCtaLink').value = slide ? slide.cta_link : 'promo-kategori.php';
            currentImg = slide ? slide.image : '';
        } else if (section === 'categories') {
            const cat = isEdit ? state.categories[index] : null;
            if (pillEl) pillEl.textContent = 'KATEGORI UNGGULAN';
            if (titleEl) titleEl.textContent = isEdit ? 'Edit Kategori Unggulan' : 'Tambah Kategori Unggulan Baru';
            document.getElementById('edCatgName').value = cat ? cat.name : '';
            setThemeSwatch(cat ? cat.theme : 'theme-green');
            document.getElementById('edCatgSubtitle').value = cat ? cat.subtitle : '';
            document.getElementById('edCatgBadge').value = cat ? cat.badge : '';
            document.getElementById('edCatgModalTitle').value = cat ? cat.modal_title : '';
            document.getElementById('edCatgDesc').value = cat ? cat.description : '';
            setChipList('edCatgProducts', cat && Array.isArray(cat.products) ? cat.products : []);
            const prodIn = document.getElementById('edCatgProductsInput');
            if (prodIn) prodIn.value = '';
            currentImg = cat ? cat.image : '';
        } else if (isPromoPage) {
            const pagesObj = (state.promo_pages && typeof state.promo_pages === 'object') ? state.promo_pages : {};
            const page = isEdit ? pagesObj[index] : null;
            if (pillEl) pillEl.textContent = 'PROMO-KATEGORI.PHP';
            if (titleEl) titleEl.textContent = isEdit ? `Edit Mailer Promo — ${page?.label || index}` : 'Tambah Halaman Mailer Promo';

            const keyInput = document.getElementById('edPpKey');
            if (keyInput) {
                keyInput.value = page ? (page.key || index) : '';
                keyInput.readOnly = isEdit && index === 'semua';
            }
            document.getElementById('edPpLabel').value = page ? (page.label || '') : '';
            document.getElementById('edPpBadge').value = page ? (page.badge || '') : 'PROMO AMANMART';
            document.getElementById('edPpPeriode').value = page ? (page.periode || '') : 'Berlaku hingga 1-30';
            document.getElementById('edPpHeadline').value = page ? (page.headline || '') : '';
            document.getElementById('edPpDiscount').value = page ? (page.discount_text || '50%') : '50%';
            document.getElementById('edPpSubheadline').value = page ? (page.subheadline || '') : '';
            document.getElementById('edPpCtaHeading').value = page ? (page.cta_heading || 'AMBIL PROMO NYA!!!') : 'AMBIL PROMO NYA!!!';
            document.getElementById('edPpCtaText').value = page ? (page.cta_text || 'DAPATKAN DISKONYA!!') : 'DAPATKAN DISKONYA!!';
            document.getElementById('edPpTargetLink').value = page ? (page.target_link || '') : 'promo-kategori.php';

            const leftImg = page ? (page.flyer_img || '') : '';
            const rightImg = page ? (page.banner_img || '') : '';
            document.getElementById('edPpFlyerImg').value = leftImg;
            document.getElementById('edPpBannerImg').value = rightImg;
            applySafeImg(document.getElementById('edLeftMailerPreview'), leftImg);
            applySafeImg(document.getElementById('edRightMailerPreview'), rightImg);
            setMailerModeSwitch('edLeftModeSwitch', 'edPpFlyerMode', page ? (page.flyer_mode || 'card') : 'poster');
            setMailerModeSwitch('edRightModeSwitch', 'edPpBannerMode', page ? (page.banner_mode || 'overlay') : 'poster');

            const leftStatus = document.getElementById('edLeftMailerStatus');
            const rightStatus = document.getElementById('edRightMailerStatus');
            if (leftStatus) leftStatus.textContent = 'JPG, PNG, WebP, GIF • Maks. 5MB';
            if (rightStatus) rightStatus.textContent = 'JPG, PNG, WebP, GIF • Maks. 5MB';
            const leftFile = document.getElementById('edLeftMailerFile');
            const rightFile = document.getElementById('edRightMailerFile');
            if (leftFile) leftFile.value = '';
            if (rightFile) rightFile.value = '';

            renderPromoPageItemsEditor(page ? page.items : []);
        } else if (section === 'articles') {
            const articlesArr = Array.isArray(state.articles) ? state.articles : [];
            const art = isEdit ? articlesArr[index] : null;
            if (pillEl) pillEl.textContent = 'NEWS & ARTIKEL';
            if (titleEl) titleEl.textContent = isEdit ? 'Edit Artikel Amanmart' : 'Tambah Artikel Baru';

            document.getElementById('edArtTitle').value = art ? (art.title || '') : '';
            const isFeat = Boolean(art && art.featured);
            document.getElementById('edArtFeatured').value = isFeat ? 'true' : 'false';
            const artToggle = document.getElementById('edArtFeaturedToggle');
            if (artToggle) artToggle.checked = isFeat;
            document.getElementById('edArtCategory').value = art ? (art.category || 'Tips Belanja') : 'Tips Belanja';
            document.getElementById('edArtBadge').value = art ? (art.badge || '') : 'TIPS BELANJA';
            document.getElementById('edArtReadTime').value = art ? (art.read_time || '4 min read') : '4 min read';
            document.getElementById('edArtDate').value = art ? (art.date || '') : new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
            document.getElementById('edArtAuthor').value = art ? (art.author || 'Redaksi Amanmart') : 'Redaksi Amanmart';
            document.getElementById('edArtRole').value = art ? (art.author_role || 'Tim Redaksi') : 'Tim Redaksi';
            document.getElementById('edArtAvatar').value = art ? (art.author_avatar || '') : '';
            document.getElementById('edArtExcerpt').value = art ? (art.excerpt || '') : '';
            document.getElementById('edArtBody').value = art && Array.isArray(art.body) ? art.body.join('\n\n') : '';
            currentImg = art ? (art.image || '') : '';
        } else if (section === 'reels') {
            const reelsArr = Array.isArray(state.reels) ? state.reels : [];
            const reel = isEdit ? reelsArr[index] : null;
            if (pillEl) pillEl.textContent = 'INSTAGRAM REELS';
            if (titleEl) titleEl.textContent = isEdit ? 'Edit Item Instagram Reels' : 'Tambah Instagram Reels via URL';
            document.getElementById('edReelUrl').value = reel ? (reel.url || '') : '';
            document.getElementById('edReelTag').value = reel ? (reel.tag || '') : '';
            document.getElementById('edReelCaption').value = reel ? (reel.caption || '') : '';
            document.getElementById('edReelLikes').value = reel && typeof reel.likes === 'number' ? String(reel.likes) : '128';
        }

        if (!isPromoPage && !isReel) {
            if (imgUrlInput) imgUrlInput.value = currentImg || '';
            applySafeImg(previewImg, currentImg);
            renderMediaStrip(currentImg);
        }
        renderEditorLivePreview();

        modal.hidden = false;
        if (isReel) {
            const reelUrlIn = document.getElementById('edReelUrl');
            if (reelUrlIn) setTimeout(() => reelUrlIn.focus(), 60);
        } else if (focusImage && !isPromoPage && imgUrlInput) {
            setTimeout(() => imgUrlInput.focus(), 60);
        }
    }

    function closeEditorModal() {
        const modal = document.getElementById('admEditorModal');
        if (modal) modal.hidden = true;
    }

    async function uploadImageToSlot(file, opts) {
        if (!file) return;
        const imgUrlInput = document.getElementById(opts.urlInputId);
        const previewImg = document.getElementById(opts.previewImgId);
        const imgStatus = document.getElementById(opts.statusId);
        const uploadBar = document.getElementById(opts.uploadBarId);
        const imgFileInput = document.getElementById(opts.fileInputId);
        const saveBtn = document.getElementById('admEditorSave');

        if (file.size > 5 * 1024 * 1024) {
            showToast('Ukuran gambar maksimal 5MB.', true);
            if (imgFileInput) imgFileInput.value = '';
            return;
        }

        isUploadingImage = true;
        if (saveBtn) saveBtn.disabled = true;
        if (uploadBar) uploadBar.hidden = false;
        if (imgStatus) imgStatus.textContent = 'Mengunggah foto ke server...';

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

            sessionUploadedImages.unshift(data.url);
            if (imgUrlInput) imgUrlInput.value = data.url;
            applySafeImg(previewImg, data.url);

            if (opts.onUploaded) {
                opts.onUploaded(data.url);
            } else {
                renderMediaStrip(data.url);
            }

            renderEditorLivePreview();
            if (imgStatus) imgStatus.textContent = `Terunggah: ${data.url}`;
            showToast(opts.successToast || 'Foto berhasil diunggah ke server!');
            pushActivity(`Mengunggah gambar (${data.url.split('/').pop()})`);
        } catch (err) {
            if (imgFileInput) imgFileInput.value = '';
            if (imgStatus) imgStatus.textContent = 'Gagal mengunggah gambar.';
            showToast(err.message || 'Gagal mengunggah gambar.', true);
        } finally {
            isUploadingImage = false;
            if (uploadBar) uploadBar.hidden = true;
            if (saveBtn) saveBtn.disabled = false;
        }
    }

    function handleImageFileUpload(file) {
        return uploadImageToSlot(file, {
            urlInputId: 'edImageUrl',
            previewImgId: 'edPreviewImg',
            statusId: 'edImgStatus',
            uploadBarId: 'edUploadBar',
            fileInputId: 'edImageFile'
        });
    }

    function setupEditorEvents() {
        const modal = document.getElementById('admEditorModal');
        const closeBtn = document.getElementById('admEditorClose');
        const cancelBtn = document.getElementById('admEditorCancel');
        const form = document.getElementById('admEditorForm');
        const imgUrlInput = document.getElementById('edImageUrl');
        const imgFileInput = document.getElementById('edImageFile');
        const previewImg = document.getElementById('edPreviewImg');
        const dropzone = document.getElementById('admImageDropzone');
        const browseBtn = document.getElementById('edBrowseImgBtn');
        const saveBtn = document.getElementById('admEditorSave');
        const featuredToggle = document.getElementById('edCatFeaturedToggle');

        closeBtn?.addEventListener('click', closeEditorModal);
        cancelBtn?.addEventListener('click', closeEditorModal);
        modal?.addEventListener('click', (e) => {
            if (e.target === modal) closeEditorModal();
        });

        // Chip builders
        setupChipBuilder('edCatTags', 'edCatTagsInput');
        setupChipBuilder('edCatgProducts', 'edCatgProductsInput');

        // Featured switch sync (Catalog & Article)
        featuredToggle?.addEventListener('change', () => {
            const sel = document.getElementById('edCatFeatured');
            if (sel) sel.value = featuredToggle.checked ? 'true' : 'false';
            renderEditorLivePreview();
        });

        const artFeaturedToggle = document.getElementById('edArtFeaturedToggle');
        artFeaturedToggle?.addEventListener('change', () => {
            const hidden = document.getElementById('edArtFeatured');
            if (hidden) hidden.value = artFeaturedToggle.checked ? 'true' : 'false';
            renderEditorLivePreview();
        });

        // Theme swatch buttons
        document.querySelectorAll('#edThemeSwatches .adm-swatch').forEach((btn) => {
            btn.addEventListener('click', () => {
                setThemeSwatch(btn.dataset.themeVal);
                renderEditorLivePreview();
            });
        });

        // Live WYSIWYG preview listeners on all editor fields
        [
            'edImageUrl',
            'edCatTitle',
            'edCatDesc',
            'edPromoTitle',
            'edPromoBadge',
            'edPromoSubtitle',
            'edPromoCtaText',
            'edCatgName',
            'edCatgSubtitle',
            'edPpFlyerImg',
            'edPpBannerImg',
            'edPpBadge',
            'edPpPeriode',
            'edPpHeadline',
            'edPpDiscount',
            'edPpSubheadline',
            'edPpCtaHeading',
            'edPpCtaText',
            'edArtTitle',
            'edArtCategory',
            'edArtBadge',
            'edArtReadTime',
            'edArtDate',
            'edArtAuthor',
            'edArtExcerpt',
            'edReelUrl',
            'edReelTag',
            'edReelCaption',
            'edReelLikes'
        ].forEach((id) => {
            document.getElementById(id)?.addEventListener('input', () => {
                if (id === 'edImageUrl') {
                    const val = imgUrlInput.value.trim();
                    applySafeImg(previewImg, val);
                    document.querySelectorAll('#edMediaStrip .adm-media-pick').forEach((b) => {
                        b.classList.toggle('active', b.title === val);
                    });
                } else if (id === 'edPpFlyerImg') {
                    applySafeImg(document.getElementById('edLeftMailerPreview'), document.getElementById('edPpFlyerImg').value.trim());
                } else if (id === 'edPpBannerImg') {
                    applySafeImg(document.getElementById('edRightMailerPreview'), document.getElementById('edPpBannerImg').value.trim());
                }
                renderEditorLivePreview();
            });
        });

        // Segmented Mode Switches & Dual Mailer Upload Dropzones (promo-kategori.php)
        document.querySelectorAll('#edLeftModeSwitch .adm-seg-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                setMailerModeSwitch('edLeftModeSwitch', 'edPpFlyerMode', btn.dataset.mode);
                renderEditorLivePreview();
            });
        });

        document.querySelectorAll('#edRightModeSwitch .adm-seg-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                setMailerModeSwitch('edRightModeSwitch', 'edPpBannerMode', btn.dataset.mode);
                renderEditorLivePreview();
            });
        });

        document.getElementById('edPpAddItemBtn')?.addEventListener('click', () => {
            const list = document.getElementById('edPpItemsList');
            if (list) {
                list.appendChild(createPromoItemRow());
                renderEditorLivePreview();
            }
        });

        const wireMailerDropzone = (zoneId, fileId, browseId, slotOpts) => {
            const zone = document.getElementById(zoneId);
            const fileIn = document.getElementById(fileId);
            const browse = document.getElementById(browseId);
            if (!zone || !fileIn) return;

            browse?.addEventListener('click', (e) => {
                e.stopPropagation();
                fileIn.click();
            });
            zone.addEventListener('click', () => fileIn.click());
            ['dragenter', 'dragover'].forEach((evt) => {
                zone.addEventListener(evt, (e) => {
                    e.preventDefault();
                    zone.classList.add('is-dragover');
                });
            });
            ['dragleave', 'drop'].forEach((evt) => {
                zone.addEventListener(evt, (e) => {
                    e.preventDefault();
                    zone.classList.remove('is-dragover');
                });
            });
            zone.addEventListener('drop', (e) => {
                const file = e.dataTransfer?.files?.[0];
                if (file) uploadImageToSlot(file, slotOpts);
            });
            fileIn.addEventListener('change', (e) => {
                const file = e.target.files?.[0];
                if (file) uploadImageToSlot(file, slotOpts);
            });
        };

        wireMailerDropzone('admLeftMailerDropzone', 'edLeftMailerFile', 'edLeftMailerBrowseBtn', {
            urlInputId: 'edPpFlyerImg',
            previewImgId: 'edLeftMailerPreview',
            statusId: 'edLeftMailerStatus',
            uploadBarId: 'edLeftMailerUploadBar',
            fileInputId: 'edLeftMailerFile',
            successToast: 'Mailer Promo Kiri terunggah (Mode Poster Penuh aktif)!',
            onUploaded: () => setMailerModeSwitch('edLeftModeSwitch', 'edPpFlyerMode', 'poster')
        });

        wireMailerDropzone('admRightMailerDropzone', 'edRightMailerFile', 'edRightMailerBrowseBtn', {
            urlInputId: 'edPpBannerImg',
            previewImgId: 'edRightMailerPreview',
            statusId: 'edRightMailerStatus',
            uploadBarId: 'edRightMailerUploadBar',
            fileInputId: 'edRightMailerFile',
            successToast: 'Mailer Promo Kanan terunggah (Mode Gambar Penuh aktif)!',
            onUploaded: () => setMailerModeSwitch('edRightModeSwitch', 'edPpBannerMode', 'poster')
        });

        // Dropzone click & drag-and-drop upload
        browseBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            imgFileInput?.click();
        });
        dropzone?.addEventListener('click', () => imgFileInput?.click());

        if (dropzone) {
            ['dragenter', 'dragover'].forEach((evt) => {
                dropzone.addEventListener(evt, (e) => {
                    e.preventDefault();
                    dropzone.classList.add('is-dragover');
                });
            });
            ['dragleave', 'drop'].forEach((evt) => {
                dropzone.addEventListener(evt, (e) => {
                    e.preventDefault();
                    dropzone.classList.remove('is-dragover');
                });
            });
            dropzone.addEventListener('drop', (e) => {
                const file = e.dataTransfer?.files?.[0];
                if (file) handleImageFileUpload(file);
            });
        }

        imgFileInput?.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (file) handleImageFileUpload(file);
        });

        // Submit Editor Form
        form?.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (isUploadingImage) {
                showToast('Tunggu proses unggah gambar selesai.', true);
                return;
            }

            // Flush any pending un-entered chip input
            const catTagIn = document.getElementById('edCatTagsInput');
            if (catTagIn && catTagIn.value.trim()) {
                addChipsFromString('edCatTags', catTagIn.value.trim());
                catTagIn.value = '';
            }
            const catgProdIn = document.getElementById('edCatgProductsInput');
            if (catgProdIn && catgProdIn.value.trim()) {
                addChipsFromString('edCatgProducts', catgProdIn.value.trim());
                catgProdIn.value = '';
            }

            const section = document.getElementById('edSection').value;
            const index = Number(document.getElementById('edIndex').value);
            const isEdit = index >= 0;
            const image = imgUrlInput ? imgUrlInput.value.trim() : '';

            const originalSaveHtml = saveBtn ? saveBtn.innerHTML : '';
            if (saveBtn) {
                saveBtn.disabled = true;
                saveBtn.textContent = 'Menyimpan...';
            }

            try {
                if (section === 'catalog') {
                    const title = document.getElementById('edCatTitle').value.trim();
                    const featured = document.getElementById('edCatFeatured').value === 'true';
                    const description = document.getElementById('edCatDesc').value.trim();
                    const tags = [...(chipStores.edCatTags || [])];

                    if (!title || !description) {
                        showToast('Judul dan deskripsi kartu wajib diisi.', true);
                        return;
                    }

                    const nextArr = [...state.catalog];
                    if (isEdit && nextArr[index]) {
                        nextArr[index] = { ...nextArr[index], title, featured, image, description, tags };
                    } else {
                        nextArr.push({ id: 'item-' + Date.now(), title, featured, image, description, tags });
                    }

                    await saveSectionToServer(
                        { catalog: nextArr },
                        isEdit ? `Kartu "${title}" diperbarui.` : `Kartu "${title}" ditambahkan.`
                    );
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

                    await saveSectionToServer(
                        { promo_slides: nextArr },
                        isEdit ? `Slide promo "${badge}" diperbarui.` : `Slide promo "${badge}" ditambahkan.`
                    );
                    closeEditorModal();
                } else if (section === 'categories') {
                    const name = document.getElementById('edCatgName').value.trim();
                    const theme = document.getElementById('edCatgTheme').value;
                    const subtitle = document.getElementById('edCatgSubtitle').value.trim();
                    const badge = document.getElementById('edCatgBadge').value.trim() || `Kategori ${name}`;
                    const modalTitle = document.getElementById('edCatgModalTitle').value.trim() || (subtitle ? `${name} — ${subtitle}` : name);
                    const description = document.getElementById('edCatgDesc').value.trim();
                    const products = [...(chipStores.edCatgProducts || [])];

                    if (!name || !subtitle || !description) {
                        showToast('Nama, subjudul, dan deskripsi kategori wajib diisi.', true);
                        return;
                    }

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

                    await saveSectionToServer(
                        { categories: nextArr },
                        isEdit ? `Kategori "${name}" diperbarui.` : `Kategori "${name}" ditambahkan.`
                    );
                    closeEditorModal();
                } else if (section === 'promo_pages') {
                    const origKey = document.getElementById('edIndex').value.trim();
                    const label = document.getElementById('edPpLabel').value.trim();
                    const rawKey = (document.getElementById('edPpKey').value.trim() || label).toLowerCase();
                    const slug = rawKey.replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
                    const badge = document.getElementById('edPpBadge').value.trim();
                    const headline = document.getElementById('edPpHeadline').value.trim();
                    const subheadline = document.getElementById('edPpSubheadline').value.trim();
                    const periode = document.getElementById('edPpPeriode').value.trim() || 'Berlaku hingga 1-30';
                    const discountText = document.getElementById('edPpDiscount').value.trim() || '50%';
                    const ctaHeading = document.getElementById('edPpCtaHeading').value.trim() || 'AMBIL PROMO NYA!!!';
                    const ctaText = document.getElementById('edPpCtaText').value.trim() || 'DAPATKAN DISKONYA!!';
                    const targetLink = document.getElementById('edPpTargetLink').value.trim() || `katalog-promo.php?kategori=${slug || 'semua'}`;
                    const flyerImg = document.getElementById('edPpFlyerImg').value.trim();
                    const flyerMode = document.getElementById('edPpFlyerMode').value || 'card';
                    const bannerImg = document.getElementById('edPpBannerImg').value.trim();
                    const bannerMode = document.getElementById('edPpBannerMode').value || 'overlay';
                    const items = readPromoPageItemsEditor();

                    if (!label || !slug || !badge || !headline) {
                        showToast('Nama tab, slug, badge, dan headline promo wajib diisi.', true);
                        return;
                    }

                    const nextPages = { ...((state.promo_pages && typeof state.promo_pages === 'object') ? state.promo_pages : {}) };
                    if (origKey && origKey !== slug && origKey !== 'semua') {
                        delete nextPages[origKey];
                    }

                    nextPages[slug] = {
                        key: slug,
                        label,
                        badge,
                        headline,
                        subheadline,
                        periode,
                        discount_text: discountText,
                        cta_heading: ctaHeading,
                        cta_text: ctaText,
                        target_link: targetLink,
                        flyer_img: flyerImg,
                        flyer_mode: flyerMode,
                        banner_img: bannerImg,
                        banner_mode: bannerMode,
                        items
                    };

                    await saveSectionToServer(
                        { promo_pages: nextPages },
                        origKey ? `Mailer promo "${label}" diperbarui.` : `Halaman mailer promo "${label}" ditambahkan.`
                    );
                    closeEditorModal();
                } else if (section === 'articles') {
                    const title = document.getElementById('edArtTitle').value.trim();
                    const featured = document.getElementById('edArtFeatured').value === 'true';
                    const category = document.getElementById('edArtCategory').value.trim() || 'Tips Belanja';
                    const badge = document.getElementById('edArtBadge').value.trim() || category.toUpperCase();
                    const readTime = document.getElementById('edArtReadTime').value.trim() || '4 min read';
                    const date = document.getElementById('edArtDate').value.trim() || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
                    const author = document.getElementById('edArtAuthor').value.trim() || 'Redaksi Amanmart';
                    const authorRole = document.getElementById('edArtRole').value.trim() || 'Tim Redaksi';
                    const authorAvatar = document.getElementById('edArtAvatar').value.trim();
                    const excerpt = document.getElementById('edArtExcerpt').value.trim();
                    const rawBody = document.getElementById('edArtBody').value;
                    const body = rawBody
                        .split(/\r?\n\s*\r?\n|\r?\n/)
                        .map((p) => p.trim())
                        .filter(Boolean);

                    if (!title || !excerpt || body.length === 0) {
                        showToast('Judul, ringkasan, dan isi artikel wajib diisi.', true);
                        return;
                    }

                    let nextArr = [...(Array.isArray(state.articles) ? state.articles : [])];
                    if (featured) {
                        nextArr = nextArr.map((it) => ({ ...it, featured: false }));
                    }

                    if (isEdit && nextArr[index]) {
                        nextArr[index] = {
                            ...nextArr[index],
                            title,
                            featured,
                            category,
                            badge,
                            read_time: readTime,
                            date,
                            author,
                            author_role: authorRole,
                            author_avatar: authorAvatar,
                            image,
                            excerpt,
                            body
                        };
                    } else {
                        nextArr.unshift({
                            id: 'art-' + Date.now(),
                            title,
                            featured,
                            category,
                            badge,
                            read_time: readTime,
                            date,
                            author,
                            author_role: authorRole,
                            author_avatar: authorAvatar,
                            image,
                            excerpt,
                            body
                        });
                    }

                    await saveSectionToServer(
                        { articles: nextArr },
                        isEdit ? `Artikel "${title}" diperbarui.` : `Artikel "${title}" diterbitkan.`
                    );
                    closeEditorModal();
                } else if (section === 'reels') {
                    const rawUrl = (document.getElementById('edReelUrl')?.value || '').trim();
                    if (!rawUrl) {
                        showToast('URL Instagram, video, atau foto wajib diisi.', true);
                        return;
                    }
                    const parsed = parseReelUrlClient(rawUrl);
                    const tag = (document.getElementById('edReelTag')?.value || '').trim();
                    const caption = (document.getElementById('edReelCaption')?.value || '').trim();
                    const likesRaw = Number(document.getElementById('edReelLikes')?.value);
                    const likes = Number.isFinite(likesRaw) && likesRaw >= 0 ? Math.round(likesRaw) : 128;

                    const nextArr = [...(Array.isArray(state.reels) ? state.reels : [])];
                    const nextObj = {
                        id: (isEdit && nextArr[index] && nextArr[index].id) ? nextArr[index].id : ('reel-' + Date.now()),
                        url: parsed.url,
                        type: parsed.type,
                        ig_kind: parsed.ig_kind,
                        shortcode: parsed.shortcode,
                        embed_url: parsed.embed_url,
                        instagram_url: parsed.instagram_url,
                        tag,
                        caption,
                        likes
                    };

                    if (isEdit && nextArr[index]) {
                        nextArr[index] = nextObj;
                    } else {
                        nextArr.unshift(nextObj);
                    }

                    await saveSectionToServer(
                        { reels: nextArr },
                        isEdit ? 'Item Instagram Reels diperbarui.' : 'Instagram Reels berhasil ditambahkan & tampil di web.'
                    );
                    closeEditorModal();
                }
            } catch (err) {
                if (err.message !== 'Unauthorized') {
                    showToast(err.message || 'Gagal menyimpan perubahan.', true);
                }
            } finally {
                if (saveBtn) {
                    saveBtn.disabled = false;
                    saveBtn.innerHTML = originalSaveHtml;
                }
            }
        });
    }

    // =========================================================
    // 8. COMMAND PALETTE (CTRL+K)
    // =========================================================
    function buildCommands() {
        const actions = [
            { group: 'Navigasi', title: 'Studio Overview', desc: 'Kembali ke Command Center', badge: 'Tab', run: () => switchTab('overview') },
            { group: 'Navigasi', title: 'Explore Katalog Kami', desc: `${state.catalog.length} kartu aktif`, badge: 'Tab', run: () => switchTab('catalog') },
            { group: 'Navigasi', title: 'Promo & Countdown Studio', desc: `${state.promo_slides.length} slide banner`, badge: 'Tab', run: () => switchTab('promo') },
            { group: 'Navigasi', title: 'Kategori Unggulan', desc: `${state.categories.length} kartu kategori`, badge: 'Tab', run: () => switchTab('categories') },
            { group: 'Navigasi', title: 'Mailer Promo Page (promo-kategori.php)', desc: `${Object.keys(state.promo_pages || {}).length} halaman kategori`, badge: 'Tab', run: () => switchTab('promo_pages') },
            { group: 'Navigasi', title: 'News & Artikel Amanmart', desc: `${(state.articles || []).length} artikel terbit`, badge: 'Tab', run: () => switchTab('articles') },
            { group: 'Navigasi', title: 'Instagram Reels Showcase', desc: `${(state.reels || []).length} video / post IG aktif`, badge: 'Tab', run: () => switchTab('reels') },
            { group: 'Aksi Cepat', title: 'Tambah Kartu Katalog Baru', desc: 'Buka studio editor katalog', badge: 'Create', run: () => { switchTab('catalog'); openEditorModal('catalog', -1); } },
            { group: 'Aksi Cepat', title: 'Tambah Slide Banner Promo', desc: 'Buat banner hero diskon baru', badge: 'Create', run: () => { switchTab('promo'); openEditorModal('promo', -1); } },
            { group: 'Aksi Cepat', title: 'Tambah Kategori Unggulan', desc: 'Buat kartu kategori baru', badge: 'Create', run: () => { switchTab('categories'); openEditorModal('categories', -1); } },
            { group: 'Aksi Cepat', title: 'Tambah Halaman Mailer Promo', desc: 'Atur mailer kiri & kanan baru', badge: 'Create', run: () => { switchTab('promo_pages'); openEditorModal('promo_pages', ''); } },
            { group: 'Aksi Cepat', title: 'Tulis Artikel Baru', desc: 'Terbitkan berita atau tips Amanmart', badge: 'Create', run: () => { switchTab('articles'); openEditorModal('articles', -1); } },
            { group: 'Aksi Cepat', title: 'Tambah Instagram Reels via URL', desc: 'Tempel URL postingan/Reels Instagram', badge: 'Create', run: () => { switchTab('reels'); document.getElementById('quickReelUrlInput')?.focus(); } },
            { group: 'Alat Studio', title: 'Buka Live Storefront Preview', desc: 'Cek Beranda / Promo Kategori di Desktop & HP', badge: 'Preview', run: () => openLivePreviewDrawer() },
            { group: 'Alat Studio', title: 'Live Preview promo-kategori.php', desc: 'Lihat halaman mailer promo secara langsung', badge: 'Preview', run: () => openLivePreviewDrawer('promo-kategori.php') },
            { group: 'Alat Studio', title: 'Ubah Tema Siang / Malam', desc: 'Ganti mode pencahayaan studio', badge: 'Theme', run: () => toggleTheme() },
            { group: 'Alat Studio', title: 'Buka Website Publik Amanmart', desc: 'Buka index.php di tab baru', badge: 'Link', run: () => window.open('index.php', '_blank', 'noopener') }
        ];

        state.catalog.forEach((item, idx) => {
            actions.push({
                group: 'Edit Kartu Katalog',
                title: item.title || `Katalog #${idx + 1}`,
                desc: item.description || '',
                badge: 'Katalog',
                run: () => { switchTab('catalog'); openEditorModal('catalog', idx); }
            });
        });

        state.promo_slides.forEach((slide, idx) => {
            actions.push({
                group: 'Edit Slide Promo',
                title: stripBreakTags(slide.title || `Slide #${idx + 1}`),
                desc: slide.badge || 'Promo',
                badge: 'Promo',
                run: () => { switchTab('promo'); openEditorModal('promo', idx); }
            });
        });

        state.categories.forEach((cat, idx) => {
            actions.push({
                group: 'Edit Kategori Unggulan',
                title: cat.name || `Kategori #${idx + 1}`,
                desc: cat.subtitle || '',
                badge: 'Kategori',
                run: () => { switchTab('categories'); openEditorModal('categories', idx); }
            });
        });

        Object.entries(state.promo_pages || {}).forEach(([slug, page]) => {
            actions.push({
                group: 'Edit Mailer Promo Page',
                title: page.label || slug,
                desc: `promo-kategori.php?kategori=${slug} • ${page.headline || ''}`,
                badge: 'Mailer',
                run: () => { switchTab('promo_pages'); openEditorModal('promo_pages', slug); }
            });
        });

        (state.articles || []).forEach((art, idx) => {
            actions.push({
                group: 'Edit News & Artikel',
                title: art.title || `Artikel #${idx + 1}`,
                desc: `${art.category || 'Artikel'} • ${art.author || 'Redaksi'}`,
                badge: art.featured ? 'Sorotan' : 'Artikel',
                run: () => { switchTab('articles'); openEditorModal('articles', idx); }
            });
        });

        return actions;
    }

    function renderCmdResults(query = '') {
        const box = document.getElementById('admCmdResults');
        if (!box) return;

        const q = query.trim().toLowerCase();
        const all = buildCommands();
        cmdItems = q
            ? all.filter((c) => `${c.group} ${c.title} ${c.desc} ${c.badge}`.toLowerCase().includes(q))
            : all.slice(0, 12);

        if (cmdSelectedIdx >= cmdItems.length) cmdSelectedIdx = 0;

        if (cmdItems.length === 0) {
            box.innerHTML = '<div style="padding:28px;text-align:center;color:var(--adm-muted);font-size:0.86rem;">Tidak ada perintah atau kartu yang cocok.</div>';
            return;
        }

        let html = '';
        let lastGroup = '';
        cmdItems.forEach((item, i) => {
            if (item.group !== lastGroup) {
                lastGroup = item.group;
                html += `<div class="adm-cmd-group">${escapeHtml(item.group)}</div>`;
            }
            html += `
                <button type="button" class="adm-cmd-item${i === cmdSelectedIdx ? ' is-selected' : ''}" data-cmd-idx="${i}">
                    <div class="adm-cmd-item-main">
                        <strong>${escapeHtml(item.title)}</strong>
                        <small>${escapeHtml((item.desc || '').slice(0, 72))}</small>
                    </div>
                    <span class="adm-cmd-badge">${escapeHtml(item.badge)}</span>
                </button>`;
        });

        box.innerHTML = html;
        box.querySelectorAll('.adm-cmd-item').forEach((btn) => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.cmdIdx);
                executeCmd(idx);
            });
        });
    }

    function openCommandPalette() {
        const modal = document.getElementById('admCmdModal');
        const input = document.getElementById('admCmdInput');
        if (!modal) return;
        cmdSelectedIdx = 0;
        if (input) input.value = '';
        renderCmdResults('');
        modal.hidden = false;
        setTimeout(() => input?.focus(), 30);
    }

    function closeCommandPalette() {
        const modal = document.getElementById('admCmdModal');
        if (modal) modal.hidden = true;
    }

    function executeCmd(idx) {
        const item = cmdItems[idx];
        closeCommandPalette();
        if (item && typeof item.run === 'function') {
            item.run();
        }
    }

    // =========================================================
    // 9. LIVE STOREFRONT PREVIEW DRAWER
    // =========================================================
    function setPreviewPage(pageFile) {
        currentPreviewPage = pageFile === 'promo-kategori.php' ? 'promo-kategori.php' : 'index.php';
        document.querySelectorAll('.adm-preview-page-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.previewPage === currentPreviewPage);
        });
        const openTabLink = document.querySelector('#admPreviewDrawer .adm-preview-controls a');
        if (openTabLink) openTabLink.href = currentPreviewPage;
        refreshLivePreviewFrame();
    }

    function refreshLivePreviewFrame() {
        const iframe = document.getElementById('admPreviewIframe');
        if (iframe) {
            iframe.src = `${currentPreviewPage}?_preview=${Date.now()}`;
        }
    }

    function openLivePreviewDrawer(pageFile) {
        const drawer = document.getElementById('admPreviewDrawer');
        if (!drawer) return;
        drawer.hidden = false;
        if (typeof pageFile === 'string' && pageFile) {
            setPreviewPage(pageFile);
        } else {
            refreshLivePreviewFrame();
        }
    }

    function closeLivePreviewDrawer() {
        const drawer = document.getElementById('admPreviewDrawer');
        if (drawer) drawer.hidden = true;
    }

    // =========================================================
    // 10. INITIALIZE DASHBOARD STUDIO
    // =========================================================
    function initDashboard() {
        if (!window.__AMANMART_ADMIN_DATA__) return;
        state = window.__AMANMART_ADMIN_DATA__;

        // Sync initial theme UI button text/icon
        applyTheme(document.documentElement.getAttribute('data-adm-theme') || 'light');
        initClockAndGreeting();

        // Sidebar Tab Navigation
        document.querySelectorAll('.adm-nav-btn').forEach((btn) => {
            btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });

        document.querySelectorAll('[data-jump-tab]').forEach((el) => {
            el.addEventListener('click', () => switchTab(el.dataset.jumpTab));
        });

        // Quick Add Tiles in Overview
        document.querySelectorAll('[data-quick-add]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const sec = btn.dataset.quickAdd;
                switchTab(sec);
                openEditorModal(sec, -1);
            });
        });

        // Topbar Contextual "+ Tambah Baru"
        document.getElementById('admQuickCreateBtn')?.addEventListener('click', () => {
            if (currentTab === 'promo') openEditorModal('promo', -1);
            else if (currentTab === 'categories') openEditorModal('categories', -1);
            else if (currentTab === 'promo_pages') openEditorModal('promo_pages', '');
            else if (currentTab === 'articles') openEditorModal('articles', -1);
            else if (currentTab === 'reels') openEditorModal('reels', -1);
            else {
                switchTab('catalog');
                openEditorModal('catalog', -1);
            }
        });

        // Mobile Sidebar Drawer
        document.getElementById('admMobileMenuBtn')?.addEventListener('click', () => setMobileSidebar(true));
        document.getElementById('admSidebarClose')?.addEventListener('click', () => setMobileSidebar(false));
        document.getElementById('admMobileOverlay')?.addEventListener('click', () => setMobileSidebar(false));

        // Theme Toggle
        document.getElementById('admThemeToggleBtn')?.addEventListener('click', toggleTheme);

        // Live Storefront Preview Triggers
        document.getElementById('admOpenPreviewBtn')?.addEventListener('click', () => openLivePreviewDrawer());
        document.getElementById('admTopPreviewBtn')?.addEventListener('click', () => openLivePreviewDrawer());
        document.getElementById('admMiniPreviewTrigger')?.addEventListener('click', () => openLivePreviewDrawer());
        document.getElementById('admClosePreviewBtn')?.addEventListener('click', closeLivePreviewDrawer);
        document.getElementById('admRefreshPreviewBtn')?.addEventListener('click', refreshLivePreviewFrame);
        document.getElementById('admPreviewDrawer')?.addEventListener('click', (e) => {
            if (e.target.id === 'admPreviewDrawer') closeLivePreviewDrawer();
        });

        document.querySelectorAll('.adm-preview-page-btn').forEach((btn) => {
            btn.addEventListener('click', () => setPreviewPage(btn.dataset.previewPage));
        });

        document.querySelectorAll('.adm-device-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const dev = btn.dataset.device;
                document.querySelectorAll('.adm-device-btn').forEach((b) => b.classList.toggle('active', b === btn));
                const iframe = document.getElementById('admPreviewIframe');
                if (iframe) iframe.className = `adm-preview-iframe ${dev}`;
            });
        });

        // Command Palette Triggers & Keyboard Shortcuts
        document.getElementById('admCmdTrigger')?.addEventListener('click', openCommandPalette);
        document.getElementById('admCmdModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'admCmdModal') closeCommandPalette();
        });

        const cmdInput = document.getElementById('admCmdInput');
        cmdInput?.addEventListener('input', () => {
            cmdSelectedIdx = 0;
            renderCmdResults(cmdInput.value);
        });
        cmdInput?.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (cmdItems.length) {
                    cmdSelectedIdx = (cmdSelectedIdx + 1) % cmdItems.length;
                    renderCmdResults(cmdInput.value);
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (cmdItems.length) {
                    cmdSelectedIdx = (cmdSelectedIdx - 1 + cmdItems.length) % cmdItems.length;
                    renderCmdResults(cmdInput.value);
                }
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (cmdItems.length) executeCmd(cmdSelectedIdx);
            }
        });

        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                const cmdModal = document.getElementById('admCmdModal');
                if (cmdModal && !cmdModal.hidden) closeCommandPalette();
                else openCommandPalette();
            } else if (e.key === 'Escape') {
                closeCommandPalette();
                closeEditorModal();
                closeLivePreviewDrawer();
            }
        });

        // Grid / List View Switcher
        document.querySelectorAll('.adm-view-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const targetId = btn.dataset.viewTarget;
                const mode = btn.dataset.view;
                const grid = document.getElementById(targetId);
                if (!grid) return;
                grid.classList.toggle('is-list-view', mode === 'list');
                btn.parentElement.querySelectorAll('.adm-view-btn').forEach((b) => {
                    b.classList.toggle('active', b === btn);
                });
            });
        });

        // Clear Activity Log
        document.getElementById('admClearLogBtn')?.addEventListener('click', () => {
            try { sessionStorage.removeItem(ACTIVITY_KEY); } catch (e) {}
            renderActivityLog();
            showToast('Riwayat aktivitas sesi dibersihkan.');
        });

        // Search inputs
        ['searchCatalog', 'searchPromo', 'searchCategories', 'searchPromoPages', 'searchArticles', 'searchReels'].forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('input', () => {
                if (id === 'searchCatalog') renderCatalogGrid();
                if (id === 'searchPromo') renderPromoGrid();
                if (id === 'searchCategories') renderCategoriesGrid();
                if (id === 'searchPromoPages') renderPromoPagesGrid();
                if (id === 'searchArticles') renderArticlesGrid();
                if (id === 'searchReels') renderReelsGrid();
            });
        });

        // Add Buttons
        document.getElementById('addCatalogBtn')?.addEventListener('click', () => openEditorModal('catalog', -1));
        document.getElementById('addPromoBtn')?.addEventListener('click', () => openEditorModal('promo', -1));
        document.getElementById('addCategoryBtn')?.addEventListener('click', () => openEditorModal('categories', -1));
        document.getElementById('addPromoPageBtn')?.addEventListener('click', () => openEditorModal('promo_pages', ''));
        document.getElementById('addArticleBtn')?.addEventListener('click', () => openEditorModal('articles', -1));
        document.getElementById('addReelBtn')?.addEventListener('click', () => openEditorModal('reels', -1));

        // Quick URL-Only Add for Instagram Reels
        const quickReelForm = document.getElementById('quickReelForm');
        const quickReelInput = document.getElementById('quickReelUrlInput');
        const quickReelBadge = document.getElementById('quickReelDetectBadge');
        const quickReelBtn = document.getElementById('quickReelAddBtn');

        quickReelInput?.addEventListener('input', () => {
            const val = quickReelInput.value.trim();
            if (!quickReelBadge) return;
            if (!val) {
                quickReelBadge.className = 'adm-reel-detect-badge';
                quickReelBadge.textContent = 'Tempel URL Instagram / MP4 / Foto';
                return;
            }
            const parsed = parseReelUrlClient(val);
            quickReelBadge.className = `adm-reel-detect-badge ${parsed.detectClass}`;
            quickReelBadge.textContent = `Terdeteksi: ${parsed.detectLabel}`;
        });

        quickReelForm?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const rawUrl = (quickReelInput ? quickReelInput.value : '').trim();
            if (!rawUrl) {
                showToast('Tempel URL Instagram (Reel/Post), video MP4, atau foto terlebih dahulu.', true);
                quickReelInput?.focus();
                return;
            }
            const parsed = parseReelUrlClient(rawUrl);
            const origHtml = quickReelBtn ? quickReelBtn.innerHTML : '';
            if (quickReelBtn) {
                quickReelBtn.disabled = true;
                quickReelBtn.textContent = 'Menyimpan...';
            }
            try {
                const nextArr = [
                    {
                        id: 'reel-' + Date.now(),
                        url: parsed.url,
                        type: parsed.type,
                        ig_kind: parsed.ig_kind,
                        shortcode: parsed.shortcode,
                        embed_url: parsed.embed_url,
                        instagram_url: parsed.instagram_url,
                        tag: '',
                        caption: '',
                        likes: 128
                    },
                    ...(Array.isArray(state.reels) ? state.reels : [])
                ];
                await saveSectionToServer({ reels: nextArr }, `${parsed.detectLabel} berhasil ditambahkan & langsung tampil di web.`);
                if (quickReelInput) quickReelInput.value = '';
                if (quickReelBadge) {
                    quickReelBadge.className = 'adm-reel-detect-badge';
                    quickReelBadge.textContent = 'Tempel URL Instagram / MP4 / Foto';
                }
            } catch (err) {
                if (err.message !== 'Unauthorized') {
                    showToast(err.message || 'Gagal menambah item Reels.', true);
                }
            } finally {
                if (quickReelBtn) {
                    quickReelBtn.disabled = false;
                    quickReelBtn.innerHTML = origHtml;
                }
            }
        });

        // Countdown Form Live Preview & Presets
        [
            'cdTitleInput',
            'cdSubtitleInput',
            'cdDaysInput',
            'cdHoursInput',
            'cdMinutesInput',
            'cdEndDatetimeInput',
            'cdCtaTextInput',
            'cdCtaLinkInput'
        ].forEach((id) => {
            document.getElementById(id)?.addEventListener('input', syncCountdownLivePreview);
        });

        document.querySelectorAll('[data-cd-preset]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const [d, h, m] = btn.dataset.cdPreset.split(',').map(Number);
                document.getElementById('cdDaysInput').value = d;
                document.getElementById('cdHoursInput').value = h;
                document.getElementById('cdMinutesInput').value = m;
                document.getElementById('cdEndDatetimeInput').value = '';
                syncCountdownLivePreview();
                showToast(`Preset durasi ${d ? `${d} Hari ` : ''}${h ? `${h} Jam` : ''} diterapkan (klik Simpan).`);
            });
        });

        document.querySelector('[data-cd-preset-clear]')?.addEventListener('click', () => {
            document.getElementById('cdEndDatetimeInput')?.focus();
        });

        // Refresh live countdown preview periodically when target datetime is set
        setInterval(() => {
            if ((document.getElementById('cdEndDatetimeInput')?.value || '').trim()) {
                syncCountdownLivePreview();
            }
            updateOverviewAndCounters();
        }, 15000);

        // Countdown Form Submit
        const cdForm = document.getElementById('countdownForm');
        cdForm?.addEventListener('submit', async (e) => {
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

            const origHtml = saveCdBtn ? saveCdBtn.innerHTML : '';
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
                    saveCdBtn.innerHTML = origHtml;
                }
            }
        });

        // Reset Per Section
        document.querySelectorAll('[data-reset-section]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const sec = btn.dataset.resetSection;
                const ok = await admConfirm({
                    title: 'Reset Section ke Default?',
                    message: `Seluruh perubahan pada section "${sec}" akan dikembalikan ke data awal Amanmart.`,
                    confirmText: 'Ya, Reset Section',
                    variant: 'warn'
                });
                if (!ok) return;
                try {
                    const res = await apiPost('api/content.php?action=reset_content', { section: sec });
                    if (res.data) state = res.data;
                    renderAll();
                    showToast(`Section "${sec}" dipulihkan ke default.`);
                    pushActivity(`Mereset section ${sec} ke data default`, 'warn');
                } catch (err) {
                    showToast(err.message, true);
                }
            });
        });

        // Reset All
        document.getElementById('admResetAllBtn')?.addEventListener('click', async () => {
            const ok = await admConfirm({
                title: 'Reset Seluruh Konten Website?',
                message: 'Semua data Katalog, Slide Promo, Countdown, dan Kategori Unggulan akan dipulihkan ke bawaan awal.',
                confirmText: 'Ya, Reset Semua',
                variant: 'danger'
            });
            if (!ok) return;
            try {
                const res = await apiPost('api/content.php?action=reset_content', { section: 'all' });
                if (res.data) state = res.data;
                renderAll();
                showToast('Seluruh data konten dipulihkan ke default.');
                pushActivity('Mereset seluruh konten ke default awal', 'warn');
            } catch (err) {
                showToast(err.message, true);
            }
        });

        // Logout
        document.getElementById('admLogoutBtn')?.addEventListener('click', async () => {
            const ok = await admConfirm({
                title: 'Keluar dari Super User Studio?',
                message: 'Sesi admin Anda akan diakhiri dan Anda akan kembali ke layar login.',
                confirmText: 'Ya, Keluar',
                variant: 'warn'
            });
            if (!ok) return;
            try {
                await fetch('api/content.php?action=admin_logout', { method: 'POST' });
            } catch (err) {}
            window.location.reload();
        });

        setupEditorEvents();
        renderAll();

        // Deep-link dari promo-kategori.php (?tab=promo_pages&edit=fresh)
        try {
            const params = new URLSearchParams(window.location.search);
            const jumpTab = params.get('tab');
            const editKey = params.get('edit');
            if (jumpTab && TAB_META[jumpTab]) {
                switchTab(jumpTab);
                if (jumpTab === 'promo_pages' && editKey && state.promo_pages && state.promo_pages[editKey]) {
                    openEditorModal('promo_pages', editKey, false);
                }
            }
        } catch (e) {}
    }

    document.addEventListener('DOMContentLoaded', () => {
        initLoginScreen();
        initDashboard();
    });
})();
