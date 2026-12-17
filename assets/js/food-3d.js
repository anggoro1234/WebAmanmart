/**
 * Amanmart 3D Product Showcase — Rak & Tray Telur Segar 30 Butir (Kategori Unggulan: Food)
 * Procedural PBR Three.js showcase renderer (selaras dengan Podium Fresh, Snack & Household 3D):
 * - Molded Pulp Egg Tray (5×6 = 30 sel) dengan cekungan mangkuk & puncak kerucut serat pulp
 * - 30 Butir Telur Ayam Negeri Ovoid Organik (3 variasi warna alami + bintik kalsium & pori mikro)
 * - Interaktif raycasting: klik butir telur untuk mengangkat & memutar, drag 360°, scroll/pinch zoom
 * - Podium pameran 3 tingkat satin emerald + cincin LED halo + lampu sorot vertikal solid
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const COLS = 5;
const ROWS = 6;
const PITCH = 0.049;
const TRAY_W = COLS * PITCH + 0.036;
const TRAY_D = ROWS * PITCH + 0.036;

function seededRand(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
}

function createPaperPulpTextures() {
    const size = 256;
    const cCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = bCanvas.width = size;
    cCanvas.height = bCanvas.height = size;
    const ctx = cCanvas.getContext('2d');
    const btx = bCanvas.getContext('2d');

    ctx.fillStyle = '#c2bbb0';
    ctx.fillRect(0, 0, size, size);
    btx.fillStyle = '#808080';
    btx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1100; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 0.6 + Math.random() * 1.8;
        const dark = Math.random() > 0.48;
        ctx.fillStyle = dark ? 'rgba(126, 118, 106, 0.28)' : 'rgba(220, 214, 206, 0.26)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        btx.fillStyle = dark ? 'rgba(75, 75, 75, 0.45)' : 'rgba(195, 195, 195, 0.45)';
        btx.beginPath();
        btx.arc(x, y, r, 0, Math.PI * 2);
        btx.fill();
    }

    for (let i = 0; i < 360; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const ang = Math.random() * Math.PI * 2;
        const len = 3 + Math.random() * 8;
        ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(105, 98, 88, 0.25)' : 'rgba(232, 228, 220, 0.24)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        ctx.stroke();
    }

    const map = new THREE.CanvasTexture(cCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(3, 3);

    const bumpMap = new THREE.CanvasTexture(bCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(3, 3);

    return { map, bumpMap };
}

function createEggShellTextures(config) {
    const size = 256;
    const cCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = bCanvas.width = size;
    cCanvas.height = bCanvas.height = size;
    const ctx = cCanvas.getContext('2d');
    const btx = bCanvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, config.topColor);
    grad.addColorStop(0.5, config.midColor);
    grad.addColorStop(1, config.botColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    btx.fillStyle = '#808080';
    btx.fillRect(0, 0, size, size);

    for (let i = 0; i < 42; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 10 + Math.random() * 24;
        const g = ctx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, config.mottleColor);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 650; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 0.4 + Math.random() * 0.8;
        ctx.fillStyle = 'rgba(255, 248, 240, 0.14)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        btx.fillStyle = Math.random() > 0.5 ? 'rgba(165,165,165,0.45)' : 'rgba(95,95,95,0.45)';
        btx.beginPath();
        btx.arc(x, y, r, 0, Math.PI * 2);
        btx.fill();
    }

    const speckleTotal = Math.round(config.speckleCount * 0.45);
    for (let i = 0; i < speckleTotal; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 0.5 + Math.random() * 1.2;
        ctx.fillStyle = config.speckleColor;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        btx.fillStyle = 'rgba(215, 215, 215, 0.6)';
        btx.beginPath();
        btx.arc(x, y, r * 1.1, 0, Math.PI * 2);
        btx.fill();
    }

    const map = new THREE.CanvasTexture(cCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;

    const bumpMap = new THREE.CanvasTexture(bCanvas);
    bumpMap.anisotropy = 4;

    return { map, bumpMap };
}

function createOvoidEggGeometry(radius = 0.0222, height = 0.058) {
    const geo = new THREE.SphereGeometry(1, 24, 18);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i);
        let z = pos.getZ(i);

        const eggProfile = 1.0 - 0.21 * y - 0.05 * y * y;
        x *= radius * eggProfile;
        z *= radius * eggProfile;
        y *= height * 0.5;

        pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
}

function createMoldedPulpTrayGeometry() {
    const segX = 52;
    const segZ = 62;
    const geo = new THREE.PlaneGeometry(TRAY_W, TRAY_D, segX, segZ);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const startX = -((COLS - 1) * PITCH) / 2;
    const startZ = -((ROWS - 1) * PITCH) / 2;

    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);

        const gx = (x - startX) / PITCH;
        const gz = (z - startZ) / PITCH;

        const nearestCol = Math.max(0, Math.min(COLS - 1, Math.round(gx)));
        const nearestRow = Math.max(0, Math.min(ROWS - 1, Math.round(gz)));
        const dxPocket = gx - nearestCol;
        const dzPocket = gz - nearestRow;
        const distPocket = Math.sqrt(dxPocket * dxPocket + dzPocket * dzPocket);

        const nearestPeakX = Math.max(-0.5, Math.min(COLS - 0.5, Math.floor(gx) + 0.5));
        const nearestPeakZ = Math.max(-0.5, Math.min(ROWS - 0.5, Math.floor(gz) + 0.5));
        const dxPeak = gx - nearestPeakX;
        const dzPeak = gz - nearestPeakZ;
        const distPeak = Math.sqrt(dxPeak * dxPeak + dzPeak * dzPeak);

        const pocketBowl = -0.017 * Math.exp(-Math.pow(distPocket * 2.55, 2));
        const dividerCone = 0.024 * Math.exp(-Math.pow(distPeak * 2.9, 2));

        const edgeRatioX = Math.abs(x) / (TRAY_W / 2);
        const edgeRatioZ = Math.abs(z) / (TRAY_D / 2);
        const edgeMax = Math.max(edgeRatioX, edgeRatioZ);
        const rimDrop = edgeMax > 0.88 ? -0.016 * Math.pow((edgeMax - 0.88) / 0.12, 1.4) : 0;

        const pulpRipple = 0.0006 * Math.sin(x * 140) * Math.cos(z * 140);

        const y = 0.017 + pocketBowl + dividerCone + rimDrop + pulpRipple;
        pos.setY(i, y);
    }

    geo.computeVertexNormals();
    return geo;
}

function buildEggTrayShowcaseGroup() {
    const productGroup = new THREE.Group();

    const pulpTex = createPaperPulpTextures();
    const pulpMat = new THREE.MeshStandardMaterial({
        map: pulpTex.map,
        bumpMap: pulpTex.bumpMap,
        bumpScale: 0.0045,
        roughness: 0.92,
        metalness: 0.0,
        side: THREE.DoubleSide
    });

    const eggVariants = [
        {
            topColor: '#c98253',
            midColor: '#be7344',
            botColor: '#b06437',
            mottleColor: 'rgba(145, 76, 38, 0.14)',
            speckleColor: 'rgba(92, 42, 18, 0.42)',
            speckleCount: 380
        },
        {
            topColor: '#d6976a',
            midColor: '#c98456',
            botColor: '#ba7345',
            mottleColor: 'rgba(166, 94, 48, 0.12)',
            speckleColor: 'rgba(105, 48, 20, 0.36)',
            speckleCount: 300
        },
        {
            topColor: '#b6693d',
            midColor: '#a65930',
            botColor: '#964c26',
            mottleColor: 'rgba(120, 56, 24, 0.15)',
            speckleColor: 'rgba(72, 30, 12, 0.48)',
            speckleCount: 440
        }
    ];

    const eggMaterials = eggVariants.map((v) => {
        const tex = createEggShellTextures(v);
        return new THREE.MeshPhysicalMaterial({
            map: tex.map,
            bumpMap: tex.bumpMap,
            bumpScale: 0.0018,
            roughness: 0.48,
            metalness: 0.0,
            clearcoat: 0.24,
            clearcoatRoughness: 0.36,
            sheen: 0.14,
            sheenColor: new THREE.Color(0xfff7ed)
        });
    });

    const sharedTrayGeo = createMoldedPulpTrayGeometry();
    const sharedEggGeo = createOvoidEggGeometry(0.0222, 0.058);

    // Lapisan dasar tray pulp ekstra agar rak terlihat tebal & berdimensi seperti display toko
    const baseTrayMesh = new THREE.Mesh(sharedTrayGeo, pulpMat);
    baseTrayMesh.position.y = 0.0;
    baseTrayMesh.castShadow = true;
    baseTrayMesh.receiveShadow = true;
    productGroup.add(baseTrayMesh);

    const topTrayGroup = new THREE.Group();
    topTrayGroup.position.y = 0.012;
    productGroup.add(topTrayGroup);

    const topTrayMesh = new THREE.Mesh(sharedTrayGeo, pulpMat);
    topTrayMesh.castShadow = true;
    topTrayMesh.receiveShadow = true;
    topTrayGroup.add(topTrayMesh);

    const startX = -((COLS - 1) * PITCH) / 2;
    const startZ = -((ROWS - 1) * PITCH) / 2;
    const interactiveEggs = [];
    let index = 0;

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const s = 10 + index * 17 + 5;
            const matVariant = eggMaterials[Math.floor(seededRand(s) * eggMaterials.length)];
            const eggMesh = new THREE.Mesh(sharedEggGeo, matVariant);

            const px = startX + c * PITCH;
            const pz = startZ + r * PITCH;
            const scaleJitter = 0.96 + seededRand(s + 1) * 0.09;
            const baseY = 0.027 * scaleJitter;

            eggMesh.position.set(px, baseY, pz);
            eggMesh.scale.set(
                scaleJitter * (0.98 + seededRand(s + 2) * 0.04),
                scaleJitter,
                scaleJitter * (0.98 + seededRand(s + 3) * 0.04)
            );
            eggMesh.rotation.set(
                (seededRand(s + 4) - 0.5) * 0.14,
                seededRand(s + 5) * Math.PI * 2,
                (seededRand(s + 6) - 0.5) * 0.14
            );

            eggMesh.castShadow = true;
            eggMesh.receiveShadow = true;
            eggMesh.userData = {
                isInteractiveEgg: true,
                lifted: false,
                basePos: new THREE.Vector3(px, baseY, pz),
                baseRotY: eggMesh.rotation.y
            };

            topTrayGroup.add(eggMesh);
            interactiveEggs.push(eggMesh);
            index++;
        }
    }

    return { productGroup, interactiveEggs };
}

function buildInteractivePodium() {
    const podiumGroup = new THREE.Group();

    // Lantai piringan dasar lebar (step 1 — identik dengan seluruh podium 3D Amanmart)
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
    spotTarget.position.set(0, 0.05, 0);
    scene.add(spotTarget);

    const spotLight = new THREE.SpotLight(0xfff4dd, 0.0, 4.5, Math.PI * 0.22, 0.85, 2.0);
    spotLight.position.set(0, 1.38, 0);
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

function initFoodEggTrayShowcase() {
    const container = document.getElementById('foodEggTray3DViewer');
    if (!container) return;

    const parentCard = container.closest('.cat-card');

    try {
        const scene = new THREE.Scene();

        const initW = Math.max(1, container.clientWidth || 280);
        const initH = Math.max(1, container.clientHeight || 320);
        const initAspect = initW / initH;

        const camera = new THREE.PerspectiveCamera(38, initAspect, 0.01, 50);

        const baseDir = new THREE.Vector3(0.54, 0.48, 0.72).normalize();
        const targetVec = new THREE.Vector3(0, -0.02, 0);

        // Hitung jarak kamera presisi berdasarkan bounding sphere (0.58) agar podium & tray 30 telur tidak pernah kepotong
        const calcFitDistance = (aspect) => {
            const vFovRad = THREE.MathUtils.degToRad(camera.fov);
            const halfV = Math.tan(vFovRad / 2);
            const halfH = halfV * Math.max(0.45, aspect);
            const limitingHalf = Math.min(halfV, halfH);
            return 0.58 / limitingHalf;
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
        renderer.toneMappingExposure = 0.86;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        container.appendChild(renderer.domElement);

        // Pencahayaan studio hangat natural terkontrol (selaras dengan seluruh podium 3D, tanpa silau)
        const hemiLight = new THREE.HemisphereLight(0xe6faed, 0x0b2a19, 0.58);
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(0xfff3e2, 1.08);
        keyLight.position.set(1.4, 2.2, 1.6);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(512, 512);
        keyLight.shadow.bias = -0.0005;
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0x9ee6b8, 0.36);
        fillLight.position.set(-1.5, 0.9, -1.2);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0xdcfce7, 0.42);
        rimLight.position.set(0, 1.1, -1.8);
        scene.add(rimLight);

        // Podium 3D Pameran + Tray 30 Butir Telur Segar (skala proporsional 1.42 tepat di atas podium)
        const { podiumGroup, glowRingMat, baseRingMat } = buildInteractivePodium();
        scene.add(podiumGroup);

        const { productGroup, interactiveEggs } = buildEggTrayShowcaseGroup();
        productGroup.scale.setScalar(1.42);
        productGroup.position.y = 0.016;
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
        controls.minDistance = defaultDist * 0.45;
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

        // Raycasting klik butir telur untuk mengangkat & memutar, sekaligus bedakan drag 3D vs klik modal
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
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
            if (dist > 6) {
                if (parentCard) {
                    parentCard.dataset.skipNextClick = '1';
                    setTimeout(() => {
                        if (parentCard.dataset.skipNextClick === '1') {
                            parentCard.dataset.skipNextClick = '';
                        }
                    }, 120);
                }
                return;
            }

            // Cek apakah klik tepat mengenai salah satu butir telur untuk diangkat
            const rect = renderer.domElement.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(pointer, camera);
            const hits = raycaster.intersectObjects(interactiveEggs, false);

            if (hits.length > 0) {
                const hitEgg = hits[0].object;
                if (hitEgg.userData && hitEgg.userData.isInteractiveEgg) {
                    hitEgg.userData.lifted = !hitEgg.userData.lifted;
                    if (parentCard) {
                        parentCard.dataset.skipNextClick = '1';
                        setTimeout(() => {
                            if (parentCard.dataset.skipNextClick === '1') {
                                parentCard.dataset.skipNextClick = '';
                            }
                        }, 120);
                    }
                }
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
            controls.minDistance = defaultDist * 0.45;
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
            const hasActiveEgg = interactiveEggs.some((egg) => egg.userData && (egg.userData.lifted || Math.abs(egg.position.y - egg.userData.basePos.y) > 0.001));
            const isActiveState = isHovered || isPressed || clickPulse > 0.005 || Math.abs(targetSpot - spotPower) > 0.005 || hasActiveEgg || now < boostUntil;

            // Saat idle auto-rotate, batasi ~30fps untuk hemat GPU; saat interaksi langsung penuh 60fps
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

            spotRig.spotLight.intensity = clampedHover * 1.12 + surgeBoost * 0.85;
            spotRig.poolMat.opacity = clampedHover * 0.2 + surgeBoost * 0.14;

            keyLight.intensity = THREE.MathUtils.lerp(1.08, 0.85, Math.min(1, spotPower / 1.45));
            fillLight.intensity = THREE.MathUtils.lerp(0.36, 0.26, Math.min(1, spotPower / 1.45));
            rimLight.intensity = 0.42 + clampedHover * 0.16 + surgeBoost * 0.12;

            // Animasi halus butir telur yang sedang diangkat (klik telur)
            for (let i = 0; i < interactiveEggs.length; i++) {
                const egg = interactiveEggs[i];
                const data = egg.userData;
                if (!data) continue;
                if (!data.lifted && Math.abs(egg.position.y - data.basePos.y) < 0.0005 && Math.abs(egg.rotation.y - data.baseRotY) < 0.001) {
                    continue;
                }
                const targetY = data.lifted ? data.basePos.y + 0.075 : data.basePos.y;
                egg.position.y += (targetY - egg.position.y) * 0.14;
                if (data.lifted) {
                    egg.rotation.y += 0.022;
                } else {
                    egg.rotation.y += (data.baseRotY - egg.rotation.y) * 0.12;
                }
            }

            const targetLift = isHovered || isPressed ? 0.014 : 0;
            const targetGlow = 0.85 + clampedHover * 0.55 + surgeBoost * 0.45;
            hoverLift += (targetLift - hoverLift) * 0.1;
            currentGlow += (targetGlow - currentGlow) * 0.1;

            glowRingMat.emissiveIntensity = currentGlow;
            baseRingMat.emissiveIntensity = 0.6 + clampedHover * 0.3 + surgeBoost * 0.25;
            controls.autoRotateSpeed = isPressed ? 1.0 : (isHovered ? 2.0 : 1.65);

            productGroup.position.y = 0.016 + hoverLift;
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

        // Hentikan total rAF saat di luar layar atau tab browser tidak aktif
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
        console.warn('[Amanmart 3D Food Showcase] Fallback ke gambar standar:', err);
    }
}

function mountFoodShowcaseWhenNear() {
    const container = document.getElementById('foodEggTray3DViewer');
    if (!container) return;
    let mounted = false;
    const mount = () => {
        if (mounted) return;
        mounted = true;
        initFoodEggTrayShowcase();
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
    document.addEventListener('DOMContentLoaded', mountFoodShowcaseWhenNear);
} else {
    mountFoodShowcaseWhenNear();
}
