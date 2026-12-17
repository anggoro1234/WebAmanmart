/**
 * Amanmart 3D Product Showcase — Trio Kemasan Snack Ritel (Kategori Unggulan: Snack)
 * Procedural PBR Three.js showcase renderer (selaras dengan Podium Ayam 3D Fresh):
 * - Trio 3 Kemasan Pillow Pouch Full 3D (depan & belakang menggembung simetris + Back Fin Seal 3D)
 * - Kemasan ritel generik tanpa merek (ilustrasi keripik, badge halal, tabel nilai gizi & barcode)
 * - Podium pameran 3 tingkat satin emerald + cincin LED halo + lampu sorot vertikal solid
 * - Auto-rotate 360° + drag orbit + zoom in/out via scroll/pinch + fallback otomatis jika WebGL gagal
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const FLAVORS = [
    {
        id: 'seaweed',
        label: 'Rumput Laut',
        dot: '#15803d',
        bgTop: '#14532d',
        bgMid: '#f8fafc',
        bgBot: '#166534',
        accent: '#facc15',
        badgeBg: '#15803d',
        badgeText: '#ffffff',
        category: 'POTATO CHIPS',
        flavorTitle: 'RUMPUT LAUT',
        flavorSub: 'SEAWEED FLAVOR',
        chipColor: '#f3cf65',
        chipSpeckle: '#14532d',
        wavy: false,
        netto: '68 g'
    },
    {
        id: 'honey_butter',
        label: 'Madu Mentega',
        dot: '#f59e0b',
        bgTop: '#d97706',
        bgMid: '#fef9c3',
        bgBot: '#f59e0b',
        accent: '#78350f',
        badgeBg: '#b45309',
        badgeText: '#ffffff',
        category: 'POTATO CHIPS',
        flavorTitle: 'MADU MENTEGA',
        flavorSub: 'HONEY BUTTER FLAVOR',
        chipColor: '#f6d365',
        chipSpeckle: '#b45309',
        wavy: false,
        netto: '68 g'
    },
    {
        id: 'grilled_chicken',
        label: 'Ayam Bakar',
        dot: '#ea580c',
        bgTop: '#9a3412',
        bgMid: '#fb923c',
        bgBot: '#7c2d12',
        accent: '#fef08a',
        badgeBg: '#c2410c',
        badgeText: '#ffffff',
        category: 'WAVY CHIPS',
        flavorTitle: 'AYAM BAKAR',
        flavorSub: 'GRILLED CHICKEN FLAVOR',
        chipColor: '#eab308',
        chipSpeckle: '#7c2d12',
        wavy: true,
        netto: '68 g'
    },
    {
        id: 'roasted_beef',
        label: 'Sapi Panggang',
        dot: '#dc2626',
        bgTop: '#18181b',
        bgMid: '#991b1b',
        bgBot: '#09090b',
        accent: '#facc15',
        badgeBg: '#dc2626',
        badgeText: '#ffffff',
        category: 'WAVY CHIPS',
        flavorTitle: 'SAPI PANGGANG',
        flavorSub: 'ROASTED BEEF FLAVOR',
        chipColor: '#e5a93b',
        chipSpeckle: '#7f1d1d',
        wavy: true,
        netto: '68 g'
    },
    {
        id: 'spicy_cheese',
        label: 'Keju Pedas',
        dot: '#f97316',
        bgTop: '#ea580c',
        bgMid: '#fde047',
        bgBot: '#c2410c',
        accent: '#991b1b',
        badgeBg: '#b91c1c',
        badgeText: '#ffffff',
        category: 'CRISPY CHIPS',
        flavorTitle: 'KEJU PEDAS',
        flavorSub: 'SPICY CHEESE FLAVOR',
        chipColor: '#fbbf24',
        chipSpeckle: '#dc2626',
        wavy: false,
        netto: '68 g'
    },
    {
        id: 'roasted_corn',
        label: 'Jagung Bakar',
        dot: '#eab308',
        bgTop: '#15803d',
        bgMid: '#facc15',
        bgBot: '#ca8a04',
        accent: '#14532d',
        badgeBg: '#166534',
        badgeText: '#ffffff',
        category: 'CORN CHIPS',
        flavorTitle: 'JAGUNG BAKAR',
        flavorSub: 'ROASTED CORN FLAVOR',
        chipColor: '#fde047',
        chipSpeckle: '#a16207',
        wavy: false,
        netto: '68 g'
    },
    {
        id: 'balado',
        label: 'Balado Pedas Manis',
        dot: '#e11d48',
        bgTop: '#881337',
        bgMid: '#f43f5e',
        bgBot: '#4c0519',
        accent: '#fef08a',
        badgeBg: '#be123c',
        badgeText: '#ffffff',
        category: 'WAVY CHIPS',
        flavorTitle: 'BALADO PEDAS',
        flavorSub: 'SWEET SPICY CHILI',
        chipColor: '#f59e0b',
        chipSpeckle: '#9f1239',
        wavy: true,
        netto: '68 g'
    }
];

function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, w, h, r);
        return;
    }
    const rad = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
}

function createFullPillowGeometry(width = 0.31, height = 0.43, maxDepth = 0.146) {
    const segX = 40;
    const segY = 52;
    const segZ = 12;
    const geo = new THREE.BoxGeometry(width, height, 1.0, segX, segY, segZ);
    const pos = geo.attributes.position;

    const halfW = width / 2;
    const halfH = height / 2;
    const sealZone = 0.84;

    for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i);
        const y = pos.getY(i);
        let z = pos.getZ(i);

        const nx = x / halfW;
        const ny = y / halfH;
        const absNx = Math.abs(nx);
        const absNy = Math.abs(ny);

        const bulgeX = Math.cos(Math.min(1, absNx) * (Math.PI / 2));
        const profileX = Math.pow(Math.max(0, bulgeX), 0.56);

        let profileY = 0;
        if (absNy < sealZone) {
            const tY = absNy / sealZone;
            profileY = Math.pow(Math.cos(tY * (Math.PI / 2)), 0.5);
        }

        const sealThickness = 0.004;
        const bodyThickness = maxDepth * profileX * profileY;
        const totalDepth = sealThickness + bodyThickness;

        const waistPull = 1.0 - 0.045 * profileY * (1.0 - absNx * 0.5);
        x *= waistPull;

        let wrinkle = 0;
        if (absNy > 0.65 && absNy < 0.9) {
            const transition = Math.sin(((absNy - 0.65) / 0.25) * Math.PI);
            wrinkle = 0.0022 * Math.sin(nx * 26) * transition * Math.sign(z);
        }

        if (absNy >= sealZone) {
            const crimp = 0.0012 * Math.sin(nx * 95) * Math.sign(z);
            z = z * totalDepth + crimp;
        } else {
            z = z * totalDepth + wrinkle;
        }

        pos.setXYZ(i, x, y, z);
    }

    geo.computeVertexNormals();
    return geo;
}

function createBackFinGeometry() {
    const finGeo = new THREE.BoxGeometry(0.014, 0.36, 0.012, 2, 36, 2);
    const fPos = finGeo.attributes.position;
    for (let i = 0; i < fPos.count; i++) {
        const y = fPos.getY(i);
        const ny = y / 0.18;
        const arch = Math.pow(Math.cos(Math.min(1, Math.abs(ny)) * (Math.PI / 2)), 0.54);
        fPos.setZ(i, fPos.getZ(i) - 0.071 * arch);
    }
    finGeo.computeVertexNormals();
    return finGeo;
}

function drawChipIllustration(ctx, cx, cy, rx, ry, angle, color, speckle, wavy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(4, 7, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    const grad = ctx.createRadialGradient(-rx * 0.2, -ry * 0.2, 4, 0, 0, rx);
    grad.addColorStop(0, '#fef9c3');
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, '#b45309');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    if (wavy) {
        ctx.strokeStyle = 'rgba(146, 64, 14, 0.28)';
        ctx.lineWidth = 4;
        for (let g = -ry * 0.65; g <= ry * 0.65; g += 12) {
            ctx.beginPath();
            ctx.moveTo(-rx * 0.8, g);
            ctx.lineTo(rx * 0.8, g);
            ctx.stroke();
        }
    }

    ctx.fillStyle = speckle;
    for (let s = 0; s < 18; s++) {
        const sx = Math.sin(s * 12.9) * 0.65 * rx;
        const sy = Math.cos(s * 7.3) * 0.65 * ry;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5 + (s % 3), 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

function createFrontTexture(f) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 682;
    const ctx = canvas.getContext('2d');
    ctx.scale(512 / 768, 682 / 1024);

    const bg = ctx.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0, f.bgTop);
    bg.addColorStop(0.46, f.bgMid);
    bg.addColorStop(1, f.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, 1024);

    const glow = ctx.createRadialGradient(384, 430, 30, 384, 430, 360);
    glow.addColorStop(0, 'rgba(255,255,255,0.42)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 768, 1024);

    // Crimp seal atas & bawah
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(0, 0, 768, 72);
    ctx.fillRect(0, 952, 768, 72);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 2;
    for (let x = 0; x < 768; x += 8) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 72);
        ctx.moveTo(x, 952);
        ctx.lineTo(x, 1024);
        ctx.stroke();
    }

    // Badge kategori generik (tanpa merek komersial)
    ctx.fillStyle = f.badgeBg;
    drawRoundRect(ctx, 164, 125, 440, 64, 32);
    ctx.fill();
    ctx.strokeStyle = f.accent;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = f.badgeText;
    ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.category, 384, 168);

    // Nama varian rasa utama
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 10;
    ctx.font = '900 64px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.strokeText(f.flavorTitle, 384, 285);
    ctx.fillText(f.flavorTitle, 384, 285);
    ctx.restore();

    ctx.fillStyle = f.accent;
    ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(f.flavorSub, 384, 332);

    ctx.fillStyle = 'rgba(17, 24, 39, 0.82)';
    drawRoundRect(ctx, 214, 360, 340, 42, 21);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('RENYAH & GURIH • CRISPY SNACK', 384, 388);

    // Ilustrasi tumpukan keripik
    drawChipIllustration(ctx, 250, 660, 125, 84, -0.35, f.chipColor, f.chipSpeckle, f.wavy);
    drawChipIllustration(ctx, 515, 675, 125, 84, 0.32, f.chipColor, f.chipSpeckle, f.wavy);
    drawChipIllustration(ctx, 384, 615, 138, 92, -0.08, f.chipColor, f.chipSpeckle, f.wavy);
    drawChipIllustration(ctx, 310, 775, 132, 88, 0.22, f.chipColor, f.chipSpeckle, f.wavy);
    drawChipIllustration(ctx, 475, 780, 128, 85, -0.24, f.chipColor, f.chipSpeckle, f.wavy);

    // Berat bersih & badge Halal
    ctx.fillStyle = '#ffffff';
    drawRoundRect(ctx, 54, 845, 145, 66, 14);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'left';
    ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('BERAT BERSIH', 68, 870);
    ctx.font = '900 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(f.netto, 68, 900);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(672, 878, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#059669';
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('حلال', 672, 876);
    ctx.font = 'bold 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('HALAL', 672, 894);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
}

function createBackTexture(f) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 682;
    const ctx = canvas.getContext('2d');
    ctx.scale(512 / 768, 682 / 1024);

    const bg = ctx.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0, f.bgTop);
    bg.addColorStop(0.5, f.bgBot);
    bg.addColorStop(1, f.bgTop);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, 1024);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(0, 0, 768, 72);
    ctx.fillRect(0, 952, 768, 72);

    // Panel Informasi Nilai Gizi
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    drawRoundRect(ctx, 48, 120, 310, 440, 16);
    ctx.fill();

    ctx.fillStyle = '#111827';
    ctx.textAlign = 'left';
    ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('INFORMASI NILAI GIZI', 68, 158);
    ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#4b5563';
    ctx.fillText('Takaran Saji: 20 g', 68, 184);
    ctx.fillText('3.5 Sajian per Kemasan', 68, 206);

    ctx.fillStyle = '#111827';
    ctx.fillRect(68, 220, 270, 4);
    ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
    const rows = [
        ['Energi Total', '110 kkal'],
        ['Lemak Total', '6 g'],
        ['Lemak Jenuh', '2.5 g'],
        ['Protein', '1 g'],
        ['Karbohidrat Total', '12 g'],
        ['Gula', '1 g'],
        ['Garam (Natrium)', '130 mg']
    ];
    rows.forEach(([k, v], idx) => {
        const ry = 250 + idx * 36;
        ctx.fillText(k, 68, ry);
        ctx.textAlign = 'right';
        ctx.fillText(v, 338, ry);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#e5e7eb';
        ctx.fillRect(68, ry + 10, 270, 1.5);
        ctx.fillStyle = '#111827';
    });

    // Panel Komposisi Generik
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    drawRoundRect(ctx, 410, 120, 310, 290, 16);
    ctx.fill();

    ctx.fillStyle = '#111827';
    ctx.font = '800 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('KOMPOSISI:', 430, 158);
    ctx.font = '500 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#374151';
    const lines = [
        'Kentang pilihan (60%),',
        'minyak kelapa sawit,',
        `bumbu rasa ${f.flavorTitle.toLowerCase()},`,
        'gula, garam, penguat rasa',
        'alami dan rempah pilihan.'
    ];
    lines.forEach((ln, idx) => ctx.fillText(ln, 430, 188 + idx * 24));

    ctx.fillStyle = '#111827';
    ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('PETUNJUK PENYIMPANAN:', 430, 334);
    ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#374151';
    ctx.fillText('Simpan di tempat sejuk', 430, 360);
    ctx.fillText('dan kering, hindari sinar', 430, 382);
    ctx.fillText('matahari langsung.', 430, 402);

    // Kode Produksi
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    drawRoundRect(ctx, 410, 435, 310, 125, 16);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('BAIK DIGUNAKAN SEBELUM:', 430, 470);
    ctx.font = '800 22px monospace';
    ctx.fillText('15 DES 2027  B42', 430, 505);

    // Barcode Ritel
    ctx.fillStyle = '#ffffff';
    drawRoundRect(ctx, 450, 770, 260, 130, 14);
    ctx.fill();

    const bars = [4, 2, 6, 2, 4, 8, 2, 4, 2, 6, 4, 2, 8, 2, 4, 6, 2, 4, 2, 6, 4];
    let bx = 474;
    ctx.fillStyle = '#111827';
    bars.forEach((w, idx) => {
        if (idx % 2 === 0) ctx.fillRect(bx, 788, w * 2, 74);
        bx += w * 2 + 3;
    });
    ctx.font = '700 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('8 990000 123456', 580, 886);

    // Garis lipatan belakang (Back Fin Seal)
    const seamGrad = ctx.createLinearGradient(366, 0, 402, 0);
    seamGrad.addColorStop(0, 'rgba(0,0,0,0.22)');
    seamGrad.addColorStop(0.5, 'rgba(255,255,255,0.35)');
    seamGrad.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = seamGrad;
    ctx.fillRect(368, 72, 32, 880);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
}

function buildSnackTrioGroup() {
    const productGroup = new THREE.Group();
    const sharedPillowGeo = createFullPillowGeometry(0.31, 0.43, 0.146);
    const sharedFinGeo = createBackFinGeometry();

    // Display Trio 3 Pack (Balado Merah di Kiri • Rumput Laut Hijau di Tengah • Madu Mentega Emas di Kanan)
    const trioSpecs = [
        { flavor: FLAVORS[6], x: -0.255, z: -0.055, rotY: 0.28, scale: 0.92 },
        { flavor: FLAVORS[0], x: 0.0, z: 0.035, rotY: 0.0, scale: 1.0 },
        { flavor: FLAVORS[1], x: 0.255, z: -0.055, rotY: -0.28, scale: 0.92 }
    ];

    trioSpecs.forEach((spec) => {
        const unitGroup = new THREE.Group();
        unitGroup.position.set(spec.x, 0.215 * spec.scale, spec.z);
        unitGroup.rotation.y = spec.rotY;
        unitGroup.scale.setScalar(spec.scale);

        const frontTex = createFrontTexture(spec.flavor);
        const backTex = createBackTexture(spec.flavor);

        const sideMat = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(spec.flavor.bgTop),
            roughness: 0.34,
            metalness: 0.12,
            clearcoat: 0.35,
            clearcoatRoughness: 0.26
        });

        const frontMat = new THREE.MeshPhysicalMaterial({
            map: frontTex,
            roughness: 0.32,
            metalness: 0.08,
            clearcoat: 0.35,
            clearcoatRoughness: 0.24
        });

        const backMat = new THREE.MeshPhysicalMaterial({
            map: backTex,
            roughness: 0.34,
            metalness: 0.08,
            clearcoat: 0.32,
            clearcoatRoughness: 0.26
        });

        const mesh = new THREE.Mesh(sharedPillowGeo, [
            sideMat,
            sideMat,
            sideMat,
            sideMat,
            frontMat,
            backMat
        ]);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        unitGroup.add(mesh);

        const finMesh = new THREE.Mesh(sharedFinGeo, sideMat);
        finMesh.rotation.y = 0.25;
        finMesh.castShadow = true;
        unitGroup.add(finMesh);

        productGroup.add(unitGroup);
    });

    return productGroup;
}

function buildInteractivePodium() {
    const podiumGroup = new THREE.Group();

    // Lantai piringan dasar lebar (step 1 — identik dengan Podium Ayam 3D)
    const floorMat = new THREE.MeshStandardMaterial({
        color: 0x062114,
        roughness: 0.34,
        metalness: 0.35
    });
    const floorDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.045, 64), floorMat);
    floorDisc.position.y = -0.24;
    floorDisc.receiveShadow = true;
    podiumGroup.add(floorDisc);

    // Kolom tiang podium bertingkat (step 2)
    const columnMat = new THREE.MeshStandardMaterial({
        color: 0x0c3c24,
        roughness: 0.28,
        metalness: 0.26
    });
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.37, 0.16, 64), columnMat);
    column.position.y = -0.14;
    column.receiveShadow = true;
    podiumGroup.add(column);

    // Mahkota podium atas (step 3)
    const collarMat = new THREE.MeshStandardMaterial({
        color: 0x145a33,
        roughness: 0.25,
        metalness: 0.22
    });
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.34, 0.055, 64), collarMat);
    collar.position.y = -0.035;
    collar.receiveShadow = true;
    podiumGroup.add(collar);

    // Permukaan atas podium satin emerald gelap
    const topDeckMat = new THREE.MeshStandardMaterial({
        color: 0x163d28,
        roughness: 0.42,
        metalness: 0.16
    });
    const topDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.365, 0.372, 0.014, 64), topDeckMat);
    topDeck.position.y = -0.004;
    topDeck.receiveShadow = true;
    podiumGroup.add(topDeck);

    // Cincin LED Halo atas interaktif (stabil tanpa kedip)
    const glowRingMat = new THREE.MeshStandardMaterial({
        color: 0x86efac,
        emissive: 0x4ade80,
        emissiveIntensity: 0.85,
        roughness: 0.22,
        metalness: 0.12
    });
    const glowRing = new THREE.Mesh(new THREE.TorusGeometry(0.388, 0.011, 16, 72), glowRingMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = -0.008;
    podiumGroup.add(glowRing);

    // Cincin LED aksen bawah
    const baseRingMat = new THREE.MeshStandardMaterial({
        color: 0x7aca37,
        emissive: 0x22c55e,
        emissiveIntensity: 0.6,
        roughness: 0.24,
        metalness: 0.2
    });
    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.445, 0.008, 12, 72), baseRingMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -0.255;
    podiumGroup.add(baseRing);

    return { podiumGroup, glowRingMat, baseRingMat };
}

function createSpotPoolTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const c = size / 2;
    const grad = ctx.createRadialGradient(c, c, 6, c, c, c);
    grad.addColorStop(0, 'rgba(255, 253, 232, 0.95)');
    grad.addColorStop(0.38, 'rgba(212, 252, 226, 0.52)');
    grad.addColorStop(0.72, 'rgba(74, 222, 128, 0.16)');
    grad.addColorStop(1, 'rgba(74, 222, 128, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function buildInteractiveSpotlightRig(scene) {
    // 1. Real 3D SpotLight solid lurus vertikal di atas pusat podium (tidak mengikuti kursor & tidak goyang)
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, 0.08, 0);
    scene.add(spotTarget);

    const spotLight = new THREE.SpotLight(0xfff4dd, 0.0, 4.8, Math.PI * 0.23, 0.85, 2.0);
    spotLight.position.set(0, 1.48, 0);
    spotLight.target = spotTarget;
    spotLight.castShadow = false;
    scene.add(spotLight);

    // 2. Lingkaran sorotan lembut statis di pusat permukaan podium
    const poolMat = new THREE.MeshBasicMaterial({
        map: createSpotPoolTexture(),
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const floorPool = new THREE.Mesh(new THREE.CircleGeometry(0.355, 48), poolMat);
    floorPool.rotation.x = -Math.PI / 2;
    floorPool.position.set(0, 0.005, 0);
    floorPool.renderOrder = 4;
    scene.add(floorPool);

    return {
        spotLight,
        poolMat
    };
}

function initSnackTrioShowcase() {
    const container = document.getElementById('snackTrio3DViewer');
    if (!container) return;

    const parentCard = container.closest('.cat-card');

    try {
        const scene = new THREE.Scene();

        const initW = Math.max(1, container.clientWidth || 280);
        const initH = Math.max(1, container.clientHeight || 320);
        const initAspect = initW / initH;

        const camera = new THREE.PerspectiveCamera(38, initAspect, 0.01, 50);

        const baseDir = new THREE.Vector3(0.42, 0.30, 0.86).normalize();
        const targetVec = new THREE.Vector3(0, 0.03, 0);

        // Hitung jarak kamera presisi berdasarkan bounding sphere (0.60) agar seluruh podium & 3 pack snack tidak pernah kepotong
        const calcFitDistance = (aspect) => {
            const vFovRad = THREE.MathUtils.degToRad(camera.fov);
            const halfV = Math.tan(vFovRad / 2);
            const halfH = halfV * Math.max(0.45, aspect);
            const limitingHalf = Math.min(halfV, halfH);
            return 0.60 / limitingHalf;
        };

        let defaultDist = calcFitDistance(initAspect);
        camera.position.copy(targetVec).addScaledVector(baseDir, defaultDist);

        const getOptimalDpr = () => Math.min(window.devicePixelRatio || 1, window.innerWidth <= 768 ? 1.25 : 1.5);

        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        renderer.setSize(initW, initH);
        renderer.setPixelRatio(getOptimalDpr());
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 0.88;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        container.appendChild(renderer.domElement);

        // Pencahayaan studio natural terkontrol (selaras dengan Ayam 3D, tanpa silau putih)
        const hemiLight = new THREE.HemisphereLight(0xe6faed, 0x0b2a19, 0.62);
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.08);
        keyLight.position.set(1.4, 2.2, 1.6);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(512, 512);
        keyLight.shadow.bias = -0.0005;
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xa7f3d0, 0.42);
        fillLight.position.set(-1.5, 0.9, -1.2);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0xdcfce7, 0.48);
        rimLight.position.set(0, 1.1, -1.8);
        scene.add(rimLight);

        // Podium 3D Pameran + Trio 3 Pack Snack Ritel (skala proporsional 0.76 tepat di atas podium)
        const { podiumGroup, glowRingMat, baseRingMat } = buildInteractivePodium();
        scene.add(podiumGroup);

        const productGroup = buildSnackTrioGroup();
        productGroup.scale.setScalar(0.76);
        productGroup.position.y = 0.018;
        scene.add(productGroup);

        // Rig Lampu Sorot 3D Solid Vertikal
        const spotRig = buildInteractiveSpotlightRig(scene);

        // OrbitControls penuh: Putar 360° + Zoom In & Zoom Out via scroll/pinch
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.enableZoom = true;
        controls.zoomSpeed = 0.85;
        controls.enablePan = false;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.65;
        controls.minDistance = defaultDist * 0.48;
        controls.maxDistance = defaultDist * 1.65;
        controls.minPolarAngle = Math.PI * 0.14;
        controls.maxPolarAngle = Math.PI * 0.54;
        controls.target.copy(targetVec);
        controls.update();

        // Status interaksi lampu sorot (solid & statis — hanya aktif saat masuk/klik, tidak mengikuti kursor)
        const hoverTarget = parentCard || container;
        let isHovered = false;
        let isPressed = false;
        let clickPulse = 0;
        let pressFlashTimer = null;

        const triggerSpotlightPulse = () => {
            clickPulse = 1.0;
            if (parentCard) {
                parentCard.classList.add('is-spot-pressed');
                if (pressFlashTimer) clearTimeout(pressFlashTimer);
                pressFlashTimer = setTimeout(() => {
                    if (!isPressed) {
                        parentCard.classList.remove('is-spot-pressed');
                    }
                }, 360);
            }
        };

        hoverTarget.addEventListener('pointerenter', () => {
            isHovered = true;
            if (parentCard) parentCard.classList.add('is-spot-active');
        });
        hoverTarget.addEventListener('pointerleave', () => {
            isHovered = false;
            if (parentCard) parentCard.classList.remove('is-spot-active');
        });

        const releasePress = () => {
            if (!isPressed) return;
            isPressed = false;
            if (parentCard) {
                if (pressFlashTimer) clearTimeout(pressFlashTimer);
                pressFlashTimer = setTimeout(() => {
                    if (!isPressed) {
                        parentCard.classList.remove('is-spot-pressed');
                    }
                }, 320);
            }
        };
        window.addEventListener('pointerup', releasePress);
        window.addEventListener('pointercancel', releasePress);

        // Bedakan drag putar 3D vs klik untuk buka modal detail + nyalakan sorotan penuh saat dipencet
        let downX = 0;
        let downY = 0;
        renderer.domElement.addEventListener('pointerdown', (e) => {
            downX = e.clientX;
            downY = e.clientY;
            isHovered = true;
            isPressed = true;
            if (parentCard) parentCard.classList.add('is-spot-active');
            triggerSpotlightPulse();
        });
        renderer.domElement.addEventListener('pointerup', (e) => {
            const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
            if (dist > 6 && parentCard) {
                parentCard.dataset.skipNextClick = '1';
                setTimeout(() => {
                    if (parentCard.dataset.skipNextClick === '1') {
                        parentCard.dataset.skipNextClick = '';
                    }
                }, 120);
            }
        });

        // Responsive sizing ter-debounce rAF + update batas zoom & framing secara proporsional
        let resizeRaf = null;
        const updateSize = () => {
            resizeRaf = null;
            const w = Math.max(1, container.clientWidth);
            const h = Math.max(1, container.clientHeight);
            const nextAspect = w / h;
            const prevDefault = defaultDist;
            defaultDist = calcFitDistance(nextAspect);
            camera.aspect = nextAspect;

            const currentOffset = camera.position.clone().sub(controls.target);
            const ratio = prevDefault > 0 ? currentOffset.length() / prevDefault : 1;
            controls.minDistance = defaultDist * 0.48;
            controls.maxDistance = defaultDist * 1.65;
            currentOffset.setLength(THREE.MathUtils.clamp(defaultDist * ratio, controls.minDistance, controls.maxDistance));
            camera.position.copy(controls.target).add(currentOffset);

            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            renderer.setPixelRatio(getOptimalDpr());
            controls.update();
        };
        const scheduleResize = () => {
            if (resizeRaf === null) {
                resizeRaf = window.requestAnimationFrame(updateSize);
            }
        };

        if ('ResizeObserver' in window) {
            const ro = new ResizeObserver(scheduleResize);
            ro.observe(container);
        } else {
            window.addEventListener('resize', scheduleResize, { passive: true });
        }

        if (parentCard) parentCard.classList.add('has-3d-ready');
        container.classList.add('is-ready');

        const clock = new THREE.Clock();
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) controls.autoRotate = false;

        let hoverLift = 0;
        let currentGlow = 0.85;
        let spotPower = 0;
        let isVisible = true;
        let rafId = null;
        let lastRenderTime = 0;
        let boostUntil = 0;

        controls.addEventListener('start', () => { boostUntil = performance.now() + 900; });
        controls.addEventListener('end', () => { boostUntil = performance.now() + 650; });
        renderer.domElement.addEventListener('wheel', () => { boostUntil = performance.now() + 650; }, { passive: true });

        const animate = (now) => {
            rafId = null;
            if (!isVisible || document.hidden) return;
            rafId = window.requestAnimationFrame(animate);

            const targetSpot = (isHovered ? 1.0 : 0.0) + (isPressed ? 0.45 : clickPulse * 0.45);
            const isActiveState = isHovered || isPressed || clickPulse > 0.005 || Math.abs(targetSpot - spotPower) > 0.005 || now < boostUntil;

            if (!isActiveState && lastRenderTime && (now - lastRenderTime) < 31) {
                return;
            }
            lastRenderTime = now;

            const delta = Math.min(clock.getDelta(), 0.06);

            if (isPressed) {
                clickPulse = Math.min(1, clickPulse + delta * 5.0);
            } else if (clickPulse > 0) {
                clickPulse = Math.max(0, clickPulse - delta * 2.2);
                if (clickPulse === 0 && parentCard) {
                    parentCard.classList.remove('is-spot-pressed');
                }
            }

            const smoothRate = 1 - Math.pow(0.9, delta * 60);
            spotPower += (targetSpot - spotPower) * smoothRate;

            const clampedHover = Math.min(1, spotPower);
            const surgeBoost = Math.max(0, spotPower - 1.0);

            spotRig.spotLight.intensity = clampedHover * 1.15 + surgeBoost * 0.85;
            spotRig.poolMat.opacity = clampedHover * 0.2 + surgeBoost * 0.14;

            keyLight.intensity = THREE.MathUtils.lerp(1.08, 0.86, Math.min(1, spotPower / 1.45));
            fillLight.intensity = THREE.MathUtils.lerp(0.42, 0.32, Math.min(1, spotPower / 1.45));
            rimLight.intensity = 0.48 + clampedHover * 0.16 + surgeBoost * 0.12;

            const targetLift = isHovered || isPressed ? 0.014 : 0;
            const targetGlow = 0.85 + clampedHover * 0.55 + surgeBoost * 0.45;
            hoverLift += (targetLift - hoverLift) * 0.1;
            currentGlow += (targetGlow - currentGlow) * 0.1;

            glowRingMat.emissiveIntensity = currentGlow;
            baseRingMat.emissiveIntensity = 0.6 + clampedHover * 0.3 + surgeBoost * 0.25;
            controls.autoRotateSpeed = isPressed ? 1.0 : (isHovered ? 2.0 : 1.65);

            productGroup.position.y = 0.018 + hoverLift;
            controls.update();
            renderer.render(scene, camera);
        };

        const startLoop = () => {
            if (rafId !== null || !isVisible || document.hidden) return;
            clock.getDelta();
            lastRenderTime = 0;
            rafId = window.requestAnimationFrame(animate);
        };

        const stopLoop = () => {
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            }
        };

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver(
                (entries) => {
                    isVisible = entries.some((entry) => entry.isIntersecting);
                    if (isVisible) startLoop();
                    else stopLoop();
                },
                { threshold: 0.01 }
            );
            io.observe(container);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopLoop();
            else if (isVisible) startLoop();
        });

        startLoop();
    } catch (err) {
        if (parentCard) parentCard.classList.add('has-3d-error');
        console.warn('[Amanmart 3D Snack Showcase] Fallback ke gambar standar:', err);
    }
}

function mountSnackShowcaseWhenNear() {
    const container = document.getElementById('snackTrio3DViewer');
    if (!container) return;
    let mounted = false;
    const mount = () => {
        if (mounted) return;
        mounted = true;
        window.setTimeout(initSnackTrioShowcase, 110);
    };
    if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    obs.disconnect();
                    mount();
                }
            },
            { rootMargin: '280px 0px' }
        );
        obs.observe(container);
    } else {
        mount();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountSnackShowcaseWhenNear);
} else {
    mountSnackShowcaseWhenNear();
}
