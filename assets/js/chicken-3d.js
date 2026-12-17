/**
 * Amanmart 3D Product Showcase — Ayam Utuh Segar (Kategori Unggulan: Fresh)
 * Procedural PBR Three.js showcase renderer:
 * - Sculpted Whole Chicken (goosbumps bump + warm skin gradient + moist clearcoat)
 * - Rounded Extrude Retail Tray + Transparent Glossy Stretch Wrap (IOR 1.48)
 * - Halal 1.2 kg Retail Barcode Sticker + Soft Studio Shadow Catcher
 * - Smooth 360° auto-rotation + drag-to-spin without hijacking page scroll
 * - Auto-pause via IntersectionObserver & graceful fallback to 2D image on error
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

function createChickenTextures() {
    const size = 256;
    const colorCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');
    colorCanvas.width = bumpCanvas.width = size;
    colorCanvas.height = bumpCanvas.height = size;

    const cCtx = colorCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    const grad = cCtx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#dd927b');
    grad.addColorStop(0.5, '#cf7d65');
    grad.addColorStop(1, '#df9c80');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 80; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 10 + Math.random() * 24;
        const g = cCtx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(
            0,
            Math.random() > 0.45 ? 'rgba(232, 148, 132, 0.14)' : 'rgba(252, 224, 194, 0.16)'
        );
        g.addColorStop(1, 'rgba(243, 193, 178, 0)');
        cCtx.fillStyle = g;
        cCtx.beginPath();
        cCtx.arc(x, y, r, 0, Math.PI * 2);
        cCtx.fill();
    }

    const step = 8;
    for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
            const jitterX = x + (Math.random() - 0.5) * 4;
            const jitterY = y + (Math.random() - 0.5) * 4;
            const rad = 1.0 + Math.random() * 0.8;

            const bGrad = bCtx.createRadialGradient(jitterX, jitterY, 0.2, jitterX, jitterY, rad * 1.5);
            bGrad.addColorStop(0, 'rgba(235, 235, 235, 0.85)');
            bGrad.addColorStop(0.7, 'rgba(155, 155, 155, 0.4)');
            bGrad.addColorStop(1, 'rgba(128, 128, 128, 0)');
            bCtx.fillStyle = bGrad;
            bCtx.beginPath();
            bCtx.arc(jitterX, jitterY, rad * 1.5, 0, Math.PI * 2);
            bCtx.fill();

            cCtx.fillStyle = 'rgba(255, 236, 226, 0.28)';
            cCtx.beginPath();
            cCtx.arc(jitterX, jitterY, rad * 0.9, 0, Math.PI * 2);
            cCtx.fill();
        }
    }

    const map = new THREE.CanvasTexture(colorCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(3, 3);

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(3, 3);

    return { map, bumpMap };
}

function createRoundedRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
}

function createHalalLabelTexture() {
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 512;
    labelCanvas.height = 340;
    const ctx = labelCanvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 340);

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 44px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('AYAM UTUH', 28, 62);
    ctx.fillText('SEGAR', 28, 110);

    ctx.fillStyle = '#4b5563';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('FRESH WHOLE CHICKEN', 28, 146);

    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(28, 166, 456, 3);

    const bars = [4, 2, 6, 2, 4, 8, 2, 4, 2, 6, 4, 2, 8, 2, 4, 6, 2, 4, 2, 6, 4];
    let bx = 28;
    ctx.fillStyle = '#111827';
    bars.forEach((w, idx) => {
        if (idx % 2 === 0) ctx.fillRect(bx, 186, w * 2.2, 68);
        bx += w * 2.2 + 3;
    });

    ctx.font = 'bold 34px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('1.2 kg', 255, 232);

    ctx.strokeStyle = '#1E8838';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(432, 224, 42, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#1E8838';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('حلال', 432, 222);
    ctx.font = 'bold 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('HALAL', 432, 242);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6b7280';
    ctx.font = '600 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('AMANMART FRESH POULTRY', 28, 304);

    const labelTex = new THREE.CanvasTexture(labelCanvas);
    labelTex.colorSpace = THREE.SRGBColorSpace;
    labelTex.anisotropy = 4;
    return labelTex;
}

function buildChickenProductGroup() {
    const productGroup = new THREE.Group();

    const { map: skinMap, bumpMap: skinBump } = createChickenTextures();

    const chickenMat = new THREE.MeshPhysicalMaterial({
        map: skinMap,
        bumpMap: skinBump,
        bumpScale: 0.008,
        roughness: 0.5,
        metalness: 0.0,
        clearcoat: 0.22,
        clearcoatRoughness: 0.34,
        sheen: 0.18,
        sheenRoughness: 0.7,
        sheenColor: new THREE.Color(0xf2bda8)
    });

    const knuckleMat = new THREE.MeshPhysicalMaterial({
        color: 0xeccbc0,
        roughness: 0.48,
        clearcoat: 0.18
    });

    // Nampan styrofoam putih lembut bersudut membulat
    const trayMat = new THREE.MeshStandardMaterial({
        color: 0xe9edf2,
        roughness: 0.62,
        metalness: 0.02
    });

    const baseShape = createRoundedRectShape(0.66, 0.46, 0.055);
    const trayBaseGeo = new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.015,
        bevelSegments: 4
    });
    trayBaseGeo.rotateX(Math.PI / 2);
    const trayBase = new THREE.Mesh(trayBaseGeo, trayMat);
    trayBase.position.y = 0.055;
    trayBase.castShadow = true;
    trayBase.receiveShadow = true;
    productGroup.add(trayBase);

    const outerRim = createRoundedRectShape(0.72, 0.52, 0.065);
    outerRim.holes.push(createRoundedRectShape(0.64, 0.44, 0.05));
    const rimGeo = new THREE.ExtrudeGeometry(outerRim, {
        depth: 0.01,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.006,
        bevelSegments: 3
    });
    rimGeo.rotateX(Math.PI / 2);
    const trayRim = new THREE.Mesh(rimGeo, trayMat);
    trayRim.position.y = 0.072;
    trayRim.castShadow = true;
    trayRim.receiveShadow = true;
    productGroup.add(trayRim);

    // Anatomi ayam utuh sculpted (bodi + keel ridge, paha, drumstick, knuckle, sayap)
    const chickenGroup = new THREE.Group();
    productGroup.add(chickenGroup);

    const bodyGeo = new THREE.SphereGeometry(1, 64, 42);
    const bPos = bodyGeo.attributes.position;
    for (let i = 0; i < bPos.count; i++) {
        let x = bPos.getX(i);
        let y = bPos.getY(i);
        let z = bPos.getZ(i);

        const taperX = x > 0 ? 1 - 0.22 * Math.pow(x, 1.3) : 1 - 0.06 * Math.abs(x);
        z *= taperX;

        if (y > 0) {
            const ridge = Math.exp(-Math.pow(z * 3.4, 2)) * 0.16 * (1 - Math.abs(x) * 0.4);
            y += ridge;
        } else {
            y *= 0.62;
        }

        bPos.setXYZ(i, x * 0.285, y * 0.138, z * 0.185);
    }
    bodyGeo.computeVertexNormals();

    const bodyMesh = new THREE.Mesh(bodyGeo, chickenMat);
    bodyMesh.position.set(-0.01, 0.132, 0);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    chickenGroup.add(bodyMesh);

    [-1, 1].forEach((side) => {
        const thigh = new THREE.Mesh(new THREE.SphereGeometry(1, 38, 28), chickenMat);
        thigh.scale.set(0.148, 0.086, 0.088);
        thigh.position.set(-0.085, 0.128, side * 0.162);
        thigh.rotation.set(side * 0.08, side * -0.28, side * -0.14);
        thigh.castShadow = true;
        thigh.receiveShadow = true;
        chickenGroup.add(thigh);

        const drumGeo = new THREE.SphereGeometry(1, 34, 24);
        const dPos = drumGeo.attributes.position;
        for (let i = 0; i < dPos.count; i++) {
            let x = dPos.getX(i);
            let y = dPos.getY(i);
            let z = dPos.getZ(i);
            const scaleTail = x < 0 ? 1 - 0.35 * Math.abs(x) : 1 + 0.1 * x;
            dPos.setXYZ(i, x * 0.135, y * 0.056 * scaleTail, z * 0.056 * scaleTail);
        }
        drumGeo.computeVertexNormals();

        const drumstick = new THREE.Mesh(drumGeo, chickenMat);
        drumstick.position.set(-0.205, 0.162, side * 0.132);
        drumstick.rotation.set(0, side * 0.34, -0.24);
        drumstick.castShadow = true;
        drumstick.receiveShadow = true;
        chickenGroup.add(drumstick);

        const knuckle = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), knuckleMat);
        knuckle.scale.set(0.032, 0.028, 0.03);
        knuckle.position.set(-0.312, 0.192, side * 0.088);
        knuckle.castShadow = true;
        chickenGroup.add(knuckle);

        const wing = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 22), chickenMat);
        wing.scale.set(0.122, 0.054, 0.046);
        wing.position.set(0.125, 0.118, side * 0.152);
        wing.rotation.set(side * 0.24, side * 0.44, 0.12);
        wing.castShadow = true;
        wing.receiveShadow = true;
        chickenGroup.add(wing);
    });

    // Plastik stretch wrap transparan mengilap (IOR 1.48)
    const wrapGeo = new THREE.PlaneGeometry(0.71, 0.51, 56, 42);
    wrapGeo.rotateX(-Math.PI / 2);
    const wPos = wrapGeo.attributes.position;

    for (let i = 0; i < wPos.count; i++) {
        const x = wPos.getX(i);
        const z = wPos.getZ(i);
        const nx = x / 0.34;
        const nz = z / 0.24;
        const radial = Math.min(1, Math.sqrt(nx * nx * 0.85 + nz * nz * 0.95));
        const dome = Math.pow(Math.cos(radial * (Math.PI / 2)), 1.35);

        const chickenContour =
            0.195 * dome +
            0.018 * Math.exp(-Math.pow((x + 0.18) * 7, 2)) * Math.exp(-Math.pow(z * 5, 2));

        const wrinkle = 0.0018 * Math.sin(x * 48 + z * 22) * Math.sin(radial * Math.PI);
        wPos.setY(i, 0.073 + Math.max(0, chickenContour + wrinkle));
    }
    wrapGeo.computeVertexNormals();

    const plasticMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.11,
        roughness: 0.14,
        metalness: 0.0,
        ior: 1.48,
        reflectivity: 0.55,
        clearcoat: 0.6,
        clearcoatRoughness: 0.14,
        depthWrite: false,
        side: THREE.DoubleSide
    });
    productGroup.add(new THREE.Mesh(wrapGeo, plasticMat));

    // Stiker label halal & barcode 1.2 kg
    const labelMat = new THREE.MeshStandardMaterial({
        map: createHalalLabelTexture(),
        roughness: 0.35,
        metalness: 0.02
    });
    const labelMesh = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.003, 0.116), labelMat);
    labelMesh.position.set(0.195, 0.155, 0.125);
    labelMesh.rotation.set(0.24, -0.22, -0.34);
    productGroup.add(labelMesh);

    return productGroup;
}

function buildInteractivePodium() {
    const podiumGroup = new THREE.Group();

    // Lantai piringan dasar lebar (step 1)
    const floorMat = new THREE.MeshStandardMaterial({
        color: 0x062114,
        roughness: 0.34,
        metalness: 0.35
    });
    const floorDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.045, 64), floorMat);
    floorDisc.position.y = -0.24;
    floorDisc.receiveShadow = true;
    podiumGroup.add(floorDisc);

    // Kolom tiang podium bertingkat (step 2 — tinggi & tegas seperti podium pameran)
    const columnMat = new THREE.MeshStandardMaterial({
        color: 0x0c3c24,
        roughness: 0.28,
        metalness: 0.26
    });
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.37, 0.16, 64), columnMat);
    column.position.y = -0.14;
    column.receiveShadow = true;
    podiumGroup.add(column);

    // Mahkota podium atas (step 3 — platform melingkar untuk ayam 3D)
    const collarMat = new THREE.MeshStandardMaterial({
        color: 0x145a33,
        roughness: 0.25,
        metalness: 0.22
    });
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.34, 0.055, 64), collarMat);
    collar.position.y = -0.035;
    collar.receiveShadow = true;
    podiumGroup.add(collar);

    // Permukaan atas podium satin emerald gelap (kontras elegan dengan nampan & ayam)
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
        emissiveIntensity: 0.9,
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
        emissiveIntensity: 0.65,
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
    // 1. Real 3D SpotLight solid tepat lurus vertikal di atas pusat podium (tidak mengikuti kursor & tidak goyang)
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, 0.04, 0);
    scene.add(spotTarget);

    const spotLight = new THREE.SpotLight(0xfff4dd, 0.0, 4.5, Math.PI * 0.22, 0.85, 2.0);
    spotLight.position.set(0, 1.35, 0);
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

function initFreshChickenShowcase() {
    const container = document.getElementById('freshChicken3DViewer');
    if (!container) return;

    const parentCard = container.closest('.cat-card');

    try {
        const scene = new THREE.Scene();

        const initW = Math.max(1, container.clientWidth || 280);
        const initH = Math.max(1, container.clientHeight || 320);
        const initAspect = initW / initH;

        const camera = new THREE.PerspectiveCamera(38, initAspect, 0.01, 50);

        const baseDir = new THREE.Vector3(0.54, 0.42, 0.78).normalize();
        const targetVec = new THREE.Vector3(0, -0.02, 0);

        // Hitung jarak kamera presisi berdasarkan bounding sphere (0.58) agar seluruh podium & ayam utuh tidak pernah kepotong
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

        // Pencahayaan studio natural terkontrol (tanpa pantulan putih berlebih agar tekstur kulit ayam & stiker halal tajam)
        const hemiLight = new THREE.HemisphereLight(0xe6faed, 0x0b2a19, 0.56);
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(0xfff2e2, 1.05);
        keyLight.position.set(1.4, 2.2, 1.6);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(512, 512);
        keyLight.shadow.bias = -0.0005;
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0x9ee6b8, 0.34);
        fillLight.position.set(-1.5, 0.9, -1.2);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0x4ade80, 0.36);
        rimLight.position.set(0, 1.1, -1.8);
        scene.add(rimLight);

        // Podium 3D Pameran + Ayam Utuh Segar (skala proporsional 0.8 di atas podium)
        const { podiumGroup, glowRingMat, baseRingMat } = buildInteractivePodium();
        scene.add(podiumGroup);

        const productGroup = buildChickenProductGroup();
        productGroup.scale.setScalar(0.8);
        productGroup.position.y = 0.025;
        scene.add(productGroup);

        // Rig Lampu Sorot 3D Interaktif (Real SpotLight + Kerucut Volumetrik + Sorotan Podium)
        const spotRig = buildInteractiveSpotlightRig(scene);

        // OrbitControls penuh: Putar 360° + Zoom In & Zoom Out (scroll/pinch + tombol +/-)
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.enableZoom = true;
        controls.zoomSpeed = 0.85;
        controls.enablePan = false;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.85;
        controls.minDistance = defaultDist * 0.45;
        controls.maxDistance = defaultDist * 1.65;
        controls.minPolarAngle = Math.PI * 0.14;
        controls.maxPolarAngle = Math.PI * 0.54;
        controls.target.copy(targetVec);
        controls.update();

        // Status interaksi lampu sorot (solid di posisi tetap — hanya aktif saat masuk/klik, tidak mengikuti gerak kursor)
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

            spotRig.spotLight.intensity = clampedHover * 1.1 + surgeBoost * 0.85;
            spotRig.poolMat.opacity = clampedHover * 0.2 + surgeBoost * 0.14;

            keyLight.intensity = THREE.MathUtils.lerp(1.05, 0.82, Math.min(1, spotPower / 1.45));
            fillLight.intensity = THREE.MathUtils.lerp(0.34, 0.25, Math.min(1, spotPower / 1.45));
            rimLight.intensity = 0.36 + clampedHover * 0.18 + surgeBoost * 0.14;

            const targetLift = isHovered || isPressed ? 0.014 : 0;
            const targetGlow = 0.85 + clampedHover * 0.55 + surgeBoost * 0.45;
            hoverLift += (targetLift - hoverLift) * 0.1;
            currentGlow += (targetGlow - currentGlow) * 0.1;

            glowRingMat.emissiveIntensity = currentGlow;
            baseRingMat.emissiveIntensity = 0.6 + clampedHover * 0.3 + surgeBoost * 0.25;
            controls.autoRotateSpeed = isPressed ? 1.0 : (isHovered ? 2.0 : 1.65);

            productGroup.position.y = 0.022 + hoverLift;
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
        console.warn('[Amanmart 3D Showcase] Fallback ke gambar standar:', err);
    }
}

function mountChickenShowcaseWhenNear() {
    const container = document.getElementById('freshChicken3DViewer');
    if (!container) return;
    let mounted = false;
    const mount = () => {
        if (mounted) return;
        mounted = true;
        window.setTimeout(initFreshChickenShowcase, 55);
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
    document.addEventListener('DOMContentLoaded', mountChickenShowcaseWhenNear);
} else {
    mountChickenShowcaseWhenNear();
}
