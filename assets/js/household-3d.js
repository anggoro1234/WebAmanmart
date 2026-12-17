/**
 * Amanmart 3D Product Showcase — Peralatan Kebersihan Rumah Tangga (Kategori Unggulan: Household)
 * Procedural PBR Three.js showcase renderer (selaras dengan Podium Fresh 3D & Snack 3D):
 * - Trio 3 Alat Kebersihan Tanpa Merek: Sikat Scouring Pad (kiri), Pel Lantai Katun 38 untai (tengah),
 *   dan Sikat Dorong Lantai InstancedMesh Bulu Sikat (kanan)
 * - Tekstur PBR prosedural: serat kayu natural, pilinan tali katun, dan bantalan spons abrasif
 * - Podium pameran 3 tingkat satin emerald + cincin LED halo + lampu sorot vertikal solid
 * - Auto-rotate 360° + drag orbit + zoom in/out via scroll/pinch + fallback otomatis jika WebGL gagal
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

function createWoodTextures() {
    const w = 256;
    const h = 256;
    const cCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = bCanvas.width = w;
    cCanvas.height = bCanvas.height = h;
    const ctx = cCanvas.getContext('2d');
    const btx = bCanvas.getContext('2d');

    ctx.fillStyle = '#cfa26e';
    ctx.fillRect(0, 0, w, h);
    btx.fillStyle = '#808080';
    btx.fillRect(0, 0, w, h);

    for (let x = 0; x < w; x += 2) {
        const wave = Math.sin(x * 0.12) * 10 + Math.cos(x * 0.28) * 4;
        const shade = Math.sin((x + wave) * 0.2);
        ctx.fillStyle = shade > 0 ? 'rgba(154, 102, 52, 0.24)' : 'rgba(232, 194, 142, 0.22)';
        ctx.fillRect(x, 0, 2, h);

        btx.fillStyle = shade > 0 ? 'rgba(105, 105, 105, 0.45)' : 'rgba(155, 155, 155, 0.45)';
        btx.fillRect(x, 0, 2, h);
    }

    for (let i = 0; i < 320; i++) {
        const rx = Math.random() * w;
        const ry = Math.random() * h;
        const len = 10 + Math.random() * 38;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(120, 74, 34, 0.18)' : 'rgba(245, 214, 168, 0.16)';
        ctx.fillRect(rx, ry, 1.1, len);
    }

    const map = new THREE.CanvasTexture(cCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(2, 5);

    const bumpMap = new THREE.CanvasTexture(bCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(2, 5);

    return { map, bumpMap };
}

function createCottonRopeTextures() {
    const size = 128;
    const cCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = bCanvas.width = size;
    cCanvas.height = bCanvas.height = size;
    const ctx = cCanvas.getContext('2d');
    const btx = bCanvas.getContext('2d');

    ctx.fillStyle = '#efe9dc';
    ctx.fillRect(0, 0, size, size);
    btx.fillStyle = '#707070';
    btx.fillRect(0, 0, size, size);

    for (let y = -size; y < size * 2; y += 8) {
        ctx.strokeStyle = 'rgba(196, 185, 166, 0.68)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(size, y + size * 0.7);
        ctx.stroke();

        btx.strokeStyle = '#dcdcdc';
        btx.lineWidth = 3.5;
        btx.beginPath();
        btx.moveTo(0, y);
        btx.lineTo(size, y + size * 0.7);
        btx.stroke();
    }

    const map = new THREE.CanvasTexture(cCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(2, 10);

    const bumpMap = new THREE.CanvasTexture(bCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(2, 10);

    return { map, bumpMap };
}

function createScouringPadTextures() {
    const size = 128;
    const cCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = bCanvas.width = size;
    cCanvas.height = bCanvas.height = size;
    const ctx = cCanvas.getContext('2d');
    const btx = bCanvas.getContext('2d');

    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, size, size);
    btx.fillStyle = '#606060';
    btx.fillRect(0, 0, size, size);

    for (let i = 0; i < 650; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 0.8 + Math.random() * 1.6;
        ctx.fillStyle = Math.random() > 0.4 ? 'rgba(34, 197, 94, 0.35)' : 'rgba(6, 40, 22, 0.55)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        btx.fillStyle = Math.random() > 0.4 ? '#e5e5e5' : '#252525';
        btx.beginPath();
        btx.arc(x, y, r, 0, Math.PI * 2);
        btx.fill();
    }

    const map = new THREE.CanvasTexture(cCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(3, 2);

    const bumpMap = new THREE.CanvasTexture(bCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(3, 2);

    return { map, bumpMap };
}

function buildErgonomicTopCap(material, radius = 0.0175) {
    const capGroup = new THREE.Group();

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.1, radius, 0.095, 22), material);
    grip.castShadow = true;
    capGroup.add(grip);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.1, 20, 14), material);
    dome.position.y = 0.048;
    dome.scale.set(1, 0.75, 1);
    capGroup.add(dome);

    const hookRing = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0034, 10, 22), material);
    hookRing.position.y = 0.065;
    capGroup.add(hookRing);

    return capGroup;
}

function buildHouseholdTrioGroup() {
    const productGroup = new THREE.Group();

    const woodTex = createWoodTextures();
    const cottonTex = createCottonRopeTextures();
    const scourTex = createScouringPadTextures();

    const MATS = {
        woodPole: new THREE.MeshStandardMaterial({
            map: woodTex.map,
            bumpMap: woodTex.bumpMap,
            bumpScale: 0.0025,
            roughness: 0.54,
            metalness: 0.02
        }),
        greenPlastic: new THREE.MeshPhysicalMaterial({
            color: 0x16a34a,
            roughness: 0.3,
            metalness: 0.05,
            clearcoat: 0.38,
            clearcoatRoughness: 0.24
        }),
        yellowPlastic: new THREE.MeshPhysicalMaterial({
            color: 0xfacc15,
            roughness: 0.3,
            metalness: 0.06,
            clearcoat: 0.4,
            clearcoatRoughness: 0.22
        }),
        yellowMetalPole: new THREE.MeshPhysicalMaterial({
            color: 0xeab308,
            roughness: 0.28,
            metalness: 0.14,
            clearcoat: 0.45,
            clearcoatRoughness: 0.2
        }),
        whiteCollar: new THREE.MeshStandardMaterial({
            color: 0xe9eef2,
            roughness: 0.45,
            metalness: 0.02
        }),
        cottonStrand: new THREE.MeshStandardMaterial({
            map: cottonTex.map,
            bumpMap: cottonTex.bumpMap,
            bumpScale: 0.006,
            roughness: 0.88,
            metalness: 0.0
        }),
        scourPad: new THREE.MeshStandardMaterial({
            map: scourTex.map,
            bumpMap: scourTex.bumpMap,
            bumpScale: 0.008,
            roughness: 0.92,
            metalness: 0.0
        }),
        spongeLayer: new THREE.MeshStandardMaterial({
            color: 0xfef08a,
            roughness: 0.85
        })
    };

    // --- PRODUK TENGAH: PEL LANTAI KATUN (COTTON STRING MOP, dasar tepat di y = 0) ---
    const buildCottonMop = () => {
        const root = new THREE.Group();

        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 0.54, 22), MATS.woodPole);
        pole.position.y = 0.50;
        pole.castShadow = true;
        pole.receiveShadow = true;
        root.add(pole);

        const topGrip = buildErgonomicTopCap(MATS.greenPlastic, 0.0168);
        topGrip.position.y = 0.74;
        root.add(topGrip);

        const collarTop = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.034, 0.055, 24), MATS.greenPlastic);
        collarTop.position.y = 0.245;
        collarTop.castShadow = true;
        root.add(collarTop);

        const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.0048, 10, 24), MATS.greenPlastic);
        collarRing.rotation.x = Math.PI / 2;
        collarRing.position.y = 0.22;
        root.add(collarRing);

        const clothBand = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.036, 24), MATS.whiteCollar);
        clothBand.position.y = 0.20;
        root.add(clothBand);

        // 38 Untai benang katun pilin melengkung natural menyentuh permukaan podium (y ≈ 0)
        const strandCount = 38;
        for (let i = 0; i < strandCount; i++) {
            const ringLayer = i < 22 ? 0 : 1;
            const idxInLayer = ringLayer === 0 ? i : i - 22;
            const totalInLayer = ringLayer === 0 ? 22 : 16;
            const angle = (idxInLayer / totalInLayer) * Math.PI * 2 + ringLayer * 0.2;

            const startR = ringLayer === 0 ? 0.029 : 0.017;
            const spreadR = ringLayer === 0 ? 0.094 + (i % 3) * 0.012 : 0.052 + (i % 2) * 0.01;
            const tipY = 0.004 + (i % 3) * 0.004;

            const curve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(Math.cos(angle) * startR, 0.196, Math.sin(angle) * startR),
                new THREE.Vector3(Math.cos(angle) * (startR + spreadR * 0.45), 0.125, Math.sin(angle) * (startR + spreadR * 0.45)),
                new THREE.Vector3(Math.cos(angle + 0.08) * (startR + spreadR * 0.85), 0.055, Math.sin(angle + 0.08) * (startR + spreadR * 0.85)),
                new THREE.Vector3(Math.cos(angle + 0.14) * (startR + spreadR), tipY, Math.sin(angle + 0.14) * (startR + spreadR))
            ]);

            const tubeGeo = new THREE.TubeGeometry(curve, 10, 0.0056, 6, false);
            const strand = new THREE.Mesh(tubeGeo, MATS.cottonStrand);
            strand.castShadow = true;
            strand.receiveShadow = true;
            root.add(strand);
        }

        return root;
    };

    // --- PRODUK KANAN: SIKAT DORONG LANTAI (FLOOR SCRUBBER + INSTANCED BRISTLES, dasar di y = 0) ---
    const buildFloorScrubber = () => {
        const root = new THREE.Group();

        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.0145, 0.56, 22), MATS.yellowMetalPole);
        pole.position.set(0, 0.36, -0.022);
        pole.rotation.x = -0.11;
        pole.castShadow = true;
        root.add(pole);

        const topGrip = buildErgonomicTopCap(MATS.yellowPlastic, 0.016);
        topGrip.position.set(0, 0.625, -0.052);
        topGrip.rotation.x = -0.11;
        root.add(topGrip);

        const headGroup = new THREE.Group();
        headGroup.position.set(0, 0.072, 0.025);
        root.add(headGroup);

        const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.025, 0.065, 18), MATS.yellowPlastic);
        socket.position.set(0, 0.034, -0.012);
        socket.rotation.x = -0.28;
        socket.castShadow = true;
        headGroup.add(socket);

        const block = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.034, 0.08, 4, 2, 3), MATS.yellowPlastic);
        block.castShadow = true;
        block.receiveShadow = true;
        headGroup.add(block);

        // 288 Helai bulu sikat individual presisi dengan InstancedMesh (1 draw call)
        const rows = 8;
        const cols = 36;
        const totalBristles = rows * cols;
        const bristleGeo = new THREE.CylinderGeometry(0.0016, 0.002, 0.056, 5);
        const bristleMat = new THREE.MeshStandardMaterial({
            color: 0xfde047,
            roughness: 0.44
        });

        const instancedBristles = new THREE.InstancedMesh(bristleGeo, bristleMat, totalBristles);
        instancedBristles.castShadow = true;

        const dummy = new THREE.Object3D();
        let idx = 0;
        for (let r = 0; r < rows; r++) {
            const rz = ((r / (rows - 1)) - 0.5) * 0.062;
            const flareZ = ((r / (rows - 1)) - 0.5) * 0.22;
            for (let c = 0; c < cols; c++) {
                const cx = ((c / (cols - 1)) - 0.5) * 0.232;
                const flareX = ((c / (cols - 1)) - 0.5) * 0.2;

                dummy.position.set(cx, -0.042, rz);
                dummy.rotation.set(flareZ, 0, -flareX);
                dummy.updateMatrix();
                instancedBristles.setMatrixAt(idx++, dummy.matrix);
            }
        }
        instancedBristles.instanceMatrix.needsUpdate = true;
        headGroup.add(instancedBristles);

        return root;
    };

    // --- PRODUK KIRI: SIKAT SPONS SCOURING PAD (ABRASIVE PAD BRUSH, dasar di y = 0) ---
    const buildScouringBrush = () => {
        const root = new THREE.Group();

        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.54, 22), MATS.yellowMetalPole);
        pole.position.set(0, 0.35, -0.018);
        pole.rotation.x = -0.09;
        pole.castShadow = true;
        root.add(pole);

        const topGrip = buildErgonomicTopCap(MATS.yellowPlastic, 0.0155);
        topGrip.position.set(0, 0.61, -0.042);
        topGrip.rotation.x = -0.09;
        root.add(topGrip);

        const headGroup = new THREE.Group();
        headGroup.position.set(0, 0.046, 0.02);
        root.add(headGroup);

        const swivelJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.024, 0.052, 18), MATS.yellowPlastic);
        swivelJoint.position.set(0, 0.036, -0.008);
        swivelJoint.rotation.x = -0.22;
        headGroup.add(swivelJoint);

        const holderGeo = new THREE.CylinderGeometry(0.086, 0.09, 0.025, 32);
        holderGeo.scale(1.36, 1, 0.74);
        const holder = new THREE.Mesh(holderGeo, MATS.yellowPlastic);
        holder.position.y = 0.008;
        holder.castShadow = true;
        headGroup.add(holder);

        const foamGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.016, 32);
        foamGeo.scale(1.37, 1, 0.75);
        const foam = new THREE.Mesh(foamGeo, MATS.spongeLayer);
        foam.position.y = -0.012;
        headGroup.add(foam);

        const padGeo = new THREE.CylinderGeometry(0.089, 0.087, 0.024, 32);
        padGeo.scale(1.39, 1, 0.76);
        const pad = new THREE.Mesh(padGeo, MATS.scourPad);
        pad.position.y = -0.032;
        pad.castShadow = true;
        pad.receiveShadow = true;
        headGroup.add(pad);

        return root;
    };

    // Susunan Trio 3 Alat Kebersihan (Kiri: Scouring Pad • Tengah: Pel Katun • Kanan: Sikat Lantai)
    const trioSpecs = [
        { build: buildScouringBrush, x: -0.295, z: -0.055, rotY: 0.28, scale: 0.94 },
        { build: buildCottonMop, x: 0.0, z: 0.055, rotY: 0.0, scale: 1.0 },
        { build: buildFloorScrubber, x: 0.295, z: -0.055, rotY: -0.28, scale: 0.94 }
    ];

    trioSpecs.forEach((spec) => {
        const unit = spec.build();
        unit.position.set(spec.x, 0, spec.z);
        unit.rotation.y = spec.rotY;
        unit.scale.setScalar(spec.scale);
        productGroup.add(unit);
    });

    return productGroup;
}

function buildInteractivePodium() {
    const podiumGroup = new THREE.Group();

    // Lantai piringan dasar lebar (step 1 — identik dengan Podium Fresh 3D & Snack 3D)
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
    spotTarget.position.set(0, 0.10, 0);
    scene.add(spotTarget);

    const spotLight = new THREE.SpotLight(0xfff4dd, 0.0, 5.0, Math.PI * 0.24, 0.85, 2.0);
    spotLight.position.set(0, 1.58, 0);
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

function initHouseholdKitShowcase() {
    const container = document.getElementById('householdKit3DViewer');
    if (!container) return;

    const parentCard = container.closest('.cat-card');

    try {
        const scene = new THREE.Scene();

        const initW = Math.max(1, container.clientWidth || 280);
        const initH = Math.max(1, container.clientHeight || 320);
        const initAspect = initW / initH;

        const camera = new THREE.PerspectiveCamera(38, initAspect, 0.01, 50);

        const baseDir = new THREE.Vector3(0.46, 0.30, 0.84).normalize();
        const targetVec = new THREE.Vector3(0, 0.08, 0);

        // Hitung jarak kamera presisi berdasarkan bounding sphere (0.62) agar seluruh podium & 3 alat kebersihan tidak terpotong
        const calcFitDistance = (aspect) => {
            const vFovRad = THREE.MathUtils.degToRad(camera.fov);
            const halfV = Math.tan(vFovRad / 2);
            const halfH = halfV * Math.max(0.45, aspect);
            const limitingHalf = Math.min(halfV, halfH);
            return 0.62 / limitingHalf;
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

        // Pencahayaan studio natural terkontrol (selaras dengan Fresh 3D & Snack 3D, tanpa silau putih)
        const hemiLight = new THREE.HemisphereLight(0xe6faed, 0x0b2a19, 0.6);
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.08);
        keyLight.position.set(1.4, 2.2, 1.6);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(512, 512);
        keyLight.shadow.bias = -0.0005;
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xa7f3d0, 0.4);
        fillLight.position.set(-1.5, 0.9, -1.2);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0xdcfce7, 0.46);
        rimLight.position.set(0, 1.2, -1.8);
        scene.add(rimLight);

        // Podium 3D Pameran + Trio Alat Kebersihan Household (skala proporsional 0.58 tepat di atas podium)
        const { podiumGroup, glowRingMat, baseRingMat } = buildInteractivePodium();
        scene.add(podiumGroup);

        const productGroup = buildHouseholdTrioGroup();
        productGroup.scale.setScalar(0.58);
        productGroup.position.y = 0.014;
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

            spotRig.spotLight.intensity = clampedHover * 1.18 + surgeBoost * 0.88;
            spotRig.poolMat.opacity = clampedHover * 0.2 + surgeBoost * 0.14;

            keyLight.intensity = THREE.MathUtils.lerp(1.08, 0.86, Math.min(1, spotPower / 1.45));
            fillLight.intensity = THREE.MathUtils.lerp(0.4, 0.3, Math.min(1, spotPower / 1.45));
            rimLight.intensity = 0.46 + clampedHover * 0.16 + surgeBoost * 0.12;

            const targetLift = isHovered || isPressed ? 0.014 : 0;
            const targetGlow = 0.85 + clampedHover * 0.55 + surgeBoost * 0.45;
            hoverLift += (targetLift - hoverLift) * 0.1;
            currentGlow += (targetGlow - currentGlow) * 0.1;

            glowRingMat.emissiveIntensity = currentGlow;
            baseRingMat.emissiveIntensity = 0.6 + clampedHover * 0.3 + surgeBoost * 0.25;
            controls.autoRotateSpeed = isPressed ? 1.0 : (isHovered ? 2.0 : 1.65);

            productGroup.position.y = 0.014 + hoverLift;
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
        console.warn('[Amanmart 3D Household Showcase] Fallback ke gambar standar:', err);
    }
}

function mountHouseholdShowcaseWhenNear() {
    const container = document.getElementById('householdKit3DViewer');
    if (!container) return;
    let mounted = false;
    const mount = () => {
        if (mounted) return;
        mounted = true;
        window.setTimeout(initHouseholdKitShowcase, 165);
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
    document.addEventListener('DOMContentLoaded', mountHouseholdShowcaseWhenNear);
} else {
    mountHouseholdShowcaseWhenNear();
}
