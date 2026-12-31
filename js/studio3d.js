/* ==========================================================================
   LI TAO PORTFOLIO — 3D STUDIO ENGINE (Dark Symmetrical Space + Overhead God-Ray)
   Assets (./models/):
   - studio.hdr         : Subtle IBL metallic reflection (PMREM)
   - computer_desk.glb  : Centered hero desk anchor (casts shadows onto dark carpet)
   - macbook.glb        : Centered MacBook Pro (30% desk width, 1:1 cover portal screen)
   - lamp.glb           : Warm tungsten accent desk lamp (cool/warm cinema contrast)
   Native Procedural Architecture (zero extra GLB weight):
   - Matte noise-textured dark carpet floor + suspended T-bar ceiling grid
   - Centered emissive square LED ceiling panel + vertical #e6f7f5 SpotLight
   - Dual-layer GLSL Fresnel Tyndall volumetric God-Ray beam (Additive, non-blocking)
   - Symmetrical low-poly dark workstation silhouettes receding into #03090a FogExp2
   ========================================================================== */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

/* ---------- Easing Helpers ---------- */
function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function easeInCubic(t) {
  const x = clamp(t, 0, 1);
  return x * x * x;
}

function easeOutCubic(t) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/* ---------- Live MacBook Retina Screen Canvas Fallback ---------- */
function createMacScreenCanvas() {
  const W = 2048;
  const H = 1024;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");

  function redraw(coverAssets) {
    g.clearRect(0, 0, W, H);
    g.fillStyle = "#06070a";
    g.fillRect(0, 0, W, H);

    const drawRadial = (cx, cy, r, col0, col1) => {
      const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, col0);
      grad.addColorStop(1, col1);
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
    };

    drawRadial(110, 120, 740, "rgba(22, 26, 128, 0.88)", "rgba(22, 26, 128, 0)");
    drawRadial(160, 560, 680, "rgba(18, 92, 98, 0.62)", "rgba(18, 92, 98, 0)");
    drawRadial(260, 960, 760, "rgba(18, 122, 86, 0.72)", "rgba(18, 122, 86, 0)");
    drawRadial(1080, 420, 820, "rgba(104, 82, 28, 0.42)", "rgba(104, 82, 28, 0)");
    drawRadial(1910, 560, 780, "rgba(132, 34, 16, 0.76)", "rgba(132, 34, 16, 0)");
    drawRadial(1024, 512, 1240, "rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0.36)");

    const navY = 66;
    const topBarGrad = g.createLinearGradient(0, 0, 0, 96);
    topBarGrad.addColorStop(0, "rgba(4, 4, 7, 0.78)");
    topBarGrad.addColorStop(1, "rgba(4, 4, 7, 0.0)");
    g.fillStyle = topBarGrad;
    g.fillRect(0, 0, W, 96);

    g.fillStyle = "#f0ce22";
    g.beginPath();
    g.arc(178, navY, 5, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = "#ffffff";
    g.font = "italic 900 14px Montserrat, -apple-system, sans-serif";
    g.fillText("THE DESIGNER RESUME WORK", 194, navY + 5);

    g.fillStyle = "rgba(255,255,255,0.68)";
    g.font = "600 14px 'Noto Sans SC', 'PingFang SC', sans-serif";
    g.fillText("|   李涛 · 那些图", 432, navY + 5);

    g.fillStyle = "rgba(255,255,255,0.88)";
    g.font = "600 15px 'Noto Sans SC', 'PingFang SC', sans-serif";
    g.fillText("十年履历", 720, navY + 5);
    g.fillText("作品合集", 815, navY + 5);
    g.fillStyle = "#f0ce22";
    g.font = "800 11px Montserrat, sans-serif";
    g.fillText("679", 880, navY - 3);
    g.fillStyle = "rgba(255,255,255,0.88)";
    g.font = "600 15px 'Noto Sans SC', 'PingFang SC', sans-serif";
    g.fillText("联系方式", 930, navY + 5);

    const drawPill = (px, py, pw, ph, fill, stroke, txt, txtCol) => {
      g.save();
      g.beginPath();
      g.roundRect(px, py, pw, ph, ph * 0.5);
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.4; g.stroke(); }
      g.fillStyle = txtCol;
      g.font = "700 13px 'Noto Sans SC', 'PingFang SC', sans-serif";
      g.textAlign = "center";
      g.fillText(txt, px + pw * 0.5, py + ph * 0.5 + 4.5);
      g.restore();
    };

    drawPill(1340, navY - 17, 132, 34, "rgba(255,255,255,0.06)", "rgba(255,255,255,0.24)", "返回 3D 桌面", "rgba(255,255,255,0.92)");
    drawPill(1486, navY - 17, 184, 34, "rgba(255,255,255,0.06)", "rgba(255,255,255,0.24)", "⬇ 下载完整版 PDF 作品集", "rgba(255,255,255,0.92)");
    drawPill(1684, navY - 17, 174, 34, "#e9c420", null, "微信 / 137 6749 4334", "#09090c");

    const drawLockup = (key, dx, dy, targetW) => {
      const im = coverAssets && coverAssets[key];
      if (im && im.complete && im.naturalWidth > 0) {
        const targetH = targetW * (im.naturalHeight / im.naturalWidth);
        g.drawImage(im, dx, dy, targetW, targetH);
        return true;
      }
      return false;
    };

    if (!drawLockup("tl", 200, 148, 286)) {
      g.fillStyle = "#ffffff";
      g.font = "italic 900 28px Montserrat, sans-serif";
      g.fillText("THE DESIGNER", 200, 178);
      g.fillText("RESUME WORK", 200, 210);
    }
    if (!drawLockup("tr", 1710, 148, 126)) {
      g.fillStyle = "#ffffff";
      g.font = "800 40px Montserrat, sans-serif";
      g.fillText("2026", 1710, 184);
      g.font = "800 20px Montserrat, sans-serif";
      g.fillText("WORDS", 1718, 212);
    }
    if (!drawLockup("title", 200, 326, 780)) {
      g.fillStyle = "#ffffff";
      g.font = "900 116px 'Noto Sans SC', 'PingFang SC', sans-serif";
      g.fillText("设计作品合集", 200, 446);
      g.fillText("那些图", 200, 588);
    }
    if (!drawLockup("sig", 1310, 560, 400)) {
      g.fillStyle = "rgba(255,255,255,0.9)";
      g.font = "800 24px 'Noto Sans SC', sans-serif";
      g.fillText("简 历 X 作 品 集 X 经 验", 1380, 686);
    }
    if (!drawLockup("bl", 200, 884, 396)) {
      g.fillStyle = "#ffffff";
      g.font = "800 22px 'Noto Sans SC', sans-serif";
      g.fillText("设 计 榨 汁 机 系 列", 200, 916);
    }
    if (!drawLockup("br", 1796, 796, 30)) {
      g.fillStyle = "#f0ce22";
      g.font = "900 24px 'Noto Sans SC', sans-serif";
      g.fillText("李", 1796, 904);
      g.fillText("涛", 1796, 936);
    }

    drawPill(896, 886, 214, 44, "rgba(240,206,34,0.14)", "rgba(240,206,34,0.62)", "查看履历与全量作品  ↓", "#fff5c0");
    drawPill(1126, 886, 148, 44, "rgba(255,255,255,0.06)", "rgba(255,255,255,0.24)", "随机抽选作品", "rgba(255,255,255,0.92)");
  }

  return { canvas: c, redraw };
}

/* ---------- Soft Radial Contact Shadow & Ceiling Glow Textures ---------- */
function createRadialAlphaTexture(innerCol, outerCol, stops) {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(S * 0.5, S * 0.5, 0, S * 0.5, S * 0.5, S * 0.5);
  for (let i = 0; i < stops.length; i++) {
    grad.addColorStop(stops[i][0], stops[i][1]);
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addContactShadow(scene, x, y, z, width, depth, innerAlpha = 0.58) {
  const geo = new THREE.PlaneGeometry(width, depth);
  geo.rotateX(-Math.PI / 2);
  const tex = createRadialAlphaTexture(null, null, [
    [0.0, `rgba(0, 0, 0, ${innerAlpha})`],
    [0.45, `rgba(0, 0, 0, ${(innerAlpha * 0.58).toFixed(3)})`],
    [0.75, `rgba(0, 0, 0, ${(innerAlpha * 0.22).toFixed(3)})`],
    [1.0, "rgba(0, 0, 0, 0)"],
  ]);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.renderOrder = 1;
  mesh.raycast = () => {};
  scene.add(mesh);
  return mesh;
}

/* ---------- Procedural Matte Carpet Micro-Noise Textures (Zero Network Weight) ---------- */
function createCarpetTextures() {
  const S = 256;
  const diffCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  diffCanvas.width = bumpCanvas.width = S;
  diffCanvas.height = bumpCanvas.height = S;
  const dg = diffCanvas.getContext("2d");
  const bg = bumpCanvas.getContext("2d");

  const dImg = dg.createImageData(S, S);
  const bImg = bg.createImageData(S, S);
  // Deterministic PRNG for clean tileable-looking dark teal-slate carpet weave
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const idx = (y * S + x) * 4;
      const weave = ((x % 4 === 0 ? 4 : 0) + (y % 4 === 0 ? 4 : 0)) * 0.6;
      const n = (rand() - 0.5) * 18 + weave;
      // Subtle dark teal-charcoal carpet albedo (catches a clear centered pool under #e6f7f5 spotlight)
      dImg.data[idx] = clamp(Math.round(22 + n * 0.55), 10, 44);
      dImg.data[idx + 1] = clamp(Math.round(35 + n * 0.72), 16, 62);
      dImg.data[idx + 2] = clamp(Math.round(37 + n * 0.76), 18, 66);
      dImg.data[idx + 3] = 255;

      const bVal = clamp(Math.round(128 + n * 3.2), 40, 220);
      bImg.data[idx] = bVal;
      bImg.data[idx + 1] = bVal;
      bImg.data[idx + 2] = bVal;
      bImg.data[idx + 3] = 255;
    }
  }
  dg.putImageData(dImg, 0, 0);
  bg.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(diffCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(30, 30);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(30, 30);

  return { map, bumpMap };
}

/* ---------- Native Dark Symmetrical Space Builder (Floor + Grid Ceiling + Silhouette Desks + God-Ray) ---------- */
function buildDarkSymmetricalArchitecture(scene, centerZ, ceilY) {
  const archGroup = new THREE.Group();
  archGroup.name = "darkSymmetricalArchitecture";

  // 1. Matte Dark Carpet Floor (y = 0, receives real desk & chair shadows)
  const carpet = createCarpetTextures();
  const floorGeo = new THREE.PlaneGeometry(38, 38);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    map: carpet.map,
    bumpMap: carpet.bumpMap,
    bumpScale: 0.016,
    roughnessMap: carpet.bumpMap,
    roughness: 0.96,
    metalness: 0.02,
    envMapIntensity: 0.0, // Prevent asymmetrical HDRI color cast on floor; lit purely by centered spotlight!
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.set(0, 0, centerZ - 1.5);
  floorMesh.receiveShadow = true;
  floorMesh.raycast = () => {};
  archGroup.add(floorMesh);

  // 2. Suspended Grid Ceiling (CEIL_Y) + Central Square Emissive Flat Panel
  const TILE = 0.98;
  const HALF_COUNT = 7; // 15 x 15 tiles (~14.7m span, outer edges dissolve seamlessly into #03090a FogExp2)
  const GRID_SPAN = (HALF_COUNT * 2 + 1) * TILE;

  // Recessed matte dark acoustic ceiling slab just above the T-bar grid
  const ceilSlabGeo = new THREE.PlaneGeometry(GRID_SPAN + 4, GRID_SPAN + 4);
  ceilSlabGeo.rotateX(Math.PI / 2);
  const ceilSlabMat = new THREE.MeshStandardMaterial({
    color: 0x061012,
    roughness: 0.95,
    metalness: 0.04,
    envMapIntensity: 0.0,
  });
  const ceilSlab = new THREE.Mesh(ceilSlabGeo, ceilSlabMat);
  ceilSlab.position.set(0, ceilY + 0.018, centerZ - TILE);
  ceilSlab.raycast = () => {};
  archGroup.add(ceilSlab);

  // T-bar grid rails (2 lightweight InstancedMeshes: X-bars & Z-bars, neutral cool slate-gray)
  const barMat = new THREE.MeshStandardMaterial({
    color: 0x223336,
    emissive: 0x0b1719,
    emissiveIntensity: 0.85,
    roughness: 0.68,
    metalness: 0.22,
    envMapIntensity: 0.0,
  });
  const lineCount = (HALF_COUNT + 1) * 2; // 16 lines per axis enclosing 15 tiles
  const xBarGeo = new THREE.BoxGeometry(GRID_SPAN, 0.022, 0.028);
  const zBarGeo = new THREE.BoxGeometry(0.028, 0.022, GRID_SPAN);
  const xBars = new THREE.InstancedMesh(xBarGeo, barMat, lineCount);
  const zBars = new THREE.InstancedMesh(zBarGeo, barMat, lineCount);
  xBars.raycast = () => {};
  zBars.raycast = () => {};

  const dummy = new THREE.Object3D();
  for (let i = 0; i < lineCount; i++) {
    const offset = (i - HALF_COUNT - 0.5) * TILE;
    // X-running bar at z = centerZ + offset
    dummy.position.set(0, ceilY, centerZ + offset);
    dummy.updateMatrix();
    xBars.setMatrixAt(i, dummy.matrix);

    // Z-running bar at x = offset
    dummy.position.set(offset, ceilY, centerZ);
    dummy.updateMatrix();
    zBars.setMatrixAt(i, dummy.matrix);
  }
  xBars.instanceMatrix.needsUpdate = true;
  zBars.instanceMatrix.needsUpdate = true;
  archGroup.add(xBars);
  archGroup.add(zBars);

  // Central Square LED Flat Light Panel (embedded flush in the center ceiling tile x=0, z=centerZ)
  const panelBezelGeo = new THREE.BoxGeometry(TILE - 0.02, 0.036, TILE - 0.02);
  const panelBezelMat = new THREE.MeshStandardMaterial({
    color: 0x162629,
    roughness: 0.45,
    metalness: 0.5,
  });
  const panelBezel = new THREE.Mesh(panelBezelGeo, panelBezelMat);
  panelBezel.position.set(0, ceilY + 0.004, centerZ);
  panelBezel.raycast = () => {};
  archGroup.add(panelBezel);

  const diffuserGeo = new THREE.PlaneGeometry(TILE - 0.10, TILE - 0.10);
  diffuserGeo.rotateX(Math.PI / 2);
  const diffuserMat = new THREE.MeshBasicMaterial({
    color: 0x000000, // Animated smoothly up to #e8faf8 during studio fade-in
    fog: false,
  });
  const diffuserMesh = new THREE.Mesh(diffuserGeo, diffuserMat);
  diffuserMesh.position.set(0, ceilY - 0.015, centerZ);
  diffuserMesh.raycast = () => {};
  archGroup.add(diffuserMesh);

  // Soft overhead ceiling halo spill around the LED panel so adjacent grid bars catch atmospheric glow
  const haloTex = createRadialAlphaTexture(null, null, [
    [0.0, "rgba(218, 248, 244, 0.42)"],
    [0.35, "rgba(180, 235, 230, 0.16)"],
    [0.72, "rgba(120, 195, 190, 0.04)"],
    [1.0, "rgba(0, 0, 0, 0)"],
  ]);
  const haloGeo = new THREE.PlaneGeometry(TILE * 3.4, TILE * 3.4);
  haloGeo.rotateX(Math.PI / 2);
  const haloMat = new THREE.MeshBasicMaterial({
    map: haloTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0,
    fog: false,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.set(0, ceilY - 0.018, centerZ);
  haloMesh.raycast = () => {};
  archGroup.add(haloMesh);

  // 3. Symmetrical Low-Poly Dark Silhouette Workstations (Left / Right / Rear Depth)
  const silMat = new THREE.MeshStandardMaterial({
    color: 0x0a1618,
    emissive: 0x03090a,
    emissiveIntensity: 0.5,
    roughness: 0.86,
    metalness: 0.14,
    envMapIntensity: 0.04,
  });
  const silScreenMat = new THREE.MeshStandardMaterial({
    color: 0x050c0e,
    roughness: 0.65,
    metalness: 0.20,
    envMapIntensity: 0.04,
  });

  // Shared primitive geometries for all background silhouette desks
  const sTopGeo = new THREE.BoxGeometry(1.95, 0.045, 0.88);
  const sLegGeo = new THREE.BoxGeometry(0.045, 0.73, 0.045);
  const sMonGeo = new THREE.BoxGeometry(0.62, 0.38, 0.024);
  const sStandGeo = new THREE.BoxGeometry(0.05, 0.14, 0.05);
  const sChairBackGeo = new THREE.BoxGeometry(0.46, 0.52, 0.045);
  const sChairSeatGeo = new THREE.BoxGeometry(0.48, 0.05, 0.46);
  const sChairStemGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.44, 8);

  function createSilhouetteDesk(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const top = new THREE.Mesh(sTopGeo, silMat);
    top.position.set(0, 0.74, 0);
    g.add(top);

    const lx = 0.88;
    const lz = 0.36;
    for (const [sx, sz] of [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]]) {
      const leg = new THREE.Mesh(sLegGeo, silMat);
      leg.position.set(sx, 0.365, sz);
      g.add(leg);
    }

    // Minimalist dark monitor silhouette on desk
    const mon = new THREE.Mesh(sMonGeo, silScreenMat);
    mon.position.set(0, 1.03, -0.14);
    g.add(mon);
    const stand = new THREE.Mesh(sStandGeo, silMat);
    stand.position.set(0, 0.81, -0.15);
    g.add(stand);

    // Minimalist office chair silhouette tucked cleanly on the far/operator side
    const seat = new THREE.Mesh(sChairSeatGeo, silMat);
    seat.position.set(0, 0.46, -0.58);
    g.add(seat);
    const back = new THREE.Mesh(sChairBackGeo, silMat);
    back.position.set(0, 0.74, -0.79);
    back.rotation.x = -0.08;
    g.add(back);
    const stem = new THREE.Mesh(sChairStemGeo, silMat);
    stem.position.set(0, 0.23, -0.58);
    g.add(stem);

    g.traverse((c) => {
      if (c.isMesh) {
        c.raycast = () => {};
      }
    });
    return g;
  }

  // Strictly symmetrical pairs flanking left/right and receding deep behind the central stage
  const silhouettePlacements = [
    [-3.75, centerZ - 1.15, 0],
    [3.75, centerZ - 1.15, 0],
    [-2.55, centerZ - 4.10, 0],
    [2.55, centerZ - 4.10, 0],
    [-5.85, centerZ - 4.10, 0],
    [5.85, centerZ - 4.10, 0],
    [0.0, centerZ - 7.10, 0],
    [-3.75, centerZ - 7.10, 0],
    [3.75, centerZ - 7.10, 0],
  ];
  for (const [sx, sz, srot] of silhouettePlacements) {
    archGroup.add(createSilhouetteDesk(sx, sz, srot));
  }

  // 4. Dual-Layer Tyndall Volumetric God-Ray Beam (Custom Fresnel + Vertical Attenuation GLSL Shader)
  const beamHeight = ceilY - 0.02;
  const godRayVertexShader = /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormalView;
    varying vec3 vViewDir;
    void main() {
      vUv = uv;
      vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
      vNormalView = normalize(normalMatrix * normal);
      vViewDir = normalize(-mvPos.xyz);
      gl_Position = projectionMatrix * mvPos;
    }
  `;

  const godRayFragmentShader = /* glsl */ `
    uniform vec3 uColor;
    uniform float uOpacity;
    uniform float uTime;
    uniform float uFresnelPow;
    varying vec2 vUv;
    varying vec3 vNormalView;
    varying vec3 vViewDir;

    void main() {
      // vUv.y: 1.0 at ceiling light panel -> 0.0 at floor
      float h = clamp(vUv.y, 0.0, 1.0);

      // Brighter near ceiling emitter, smoothly attenuating downward with zero hard cut at floor or diffuser
      float topFeather = smoothstep(1.0, 0.95, h);
      float bottomFade = smoothstep(0.0, 0.08, h);
      float verticalFalloff = (0.20 + 0.80 * pow(h, 1.15)) * topFeather * bottomFade;

      // View-space Fresnel limb softening: completely eliminates geometric cone edges from every 360° angle
      float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
      float edgeSoft = pow(clamp(ndotv, 0.0, 1.0), uFresnelPow);

      // Subtle slow atmospheric dust-veil shimmer
      float shimmer = 0.96 + 0.04 * sin(vUv.x * 18.8495 + uTime * 0.55) * sin(h * 9.0 - uTime * 0.35);

      float alpha = uOpacity * verticalFalloff * edgeSoft * shimmer;
      // NOTE: THREE.AdditiveBlending uses SrcAlpha * gl_FragColor.rgb + Dst, so do NOT pre-multiply uColor by alpha!
      gl_FragColor = vec4(uColor, alpha);
    }
  `;

  function createVolumetricCone(topRadius, bottomRadius, baseOpacity, fresnelPow) {
    const geo = new THREE.CylinderGeometry(topRadius, bottomRadius, beamHeight, 56, 1, true);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0xdcf5f2) },
        uOpacity: { value: 0.0 },
        uTime: { value: 0.0 },
        uFresnelPow: { value: fresnelPow },
      },
      vertexShader: godRayVertexShader,
      fragmentShader: godRayFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, beamHeight * 0.5, centerZ);
    mesh.renderOrder = 4;
    mesh.raycast = () => {}; // Never block pointer/mouse OrbitControls or double-click!
    mesh.userData.baseOpacity = baseOpacity;
    return mesh;
  }

  // Outer wide soft Tyndall mist + inner focused core beam under the square panel
  const outerBeam = createVolumetricCone(0.56, 1.86, 0.095, 2.25);
  const innerBeam = createVolumetricCone(0.38, 1.16, 0.075, 1.75);
  archGroup.add(outerBeam);
  archGroup.add(innerBeam);

  // Subtle floating Tyndall dust motes drifting lazily inside the light beam (72 particles, 0 raycast)
  const MOTE_COUNT = 72;
  const motePositions = new Float32Array(MOTE_COUNT * 3);
  const moteSeeds = new Float32Array(MOTE_COUNT * 3);
  let mSeed = 4242;
  const mRand = () => {
    mSeed = (mSeed * 16807) % 2147483647;
    return (mSeed - 1) / 2147483646;
  };
  for (let i = 0; i < MOTE_COUNT; i++) {
    const hFrac = 0.12 + mRand() * 0.82;
    const maxR = THREE.MathUtils.lerp(1.35, 0.45, hFrac) * Math.sqrt(mRand());
    const theta = mRand() * Math.PI * 2;
    motePositions[i * 3] = Math.cos(theta) * maxR;
    motePositions[i * 3 + 1] = hFrac * beamHeight;
    motePositions[i * 3 + 2] = centerZ + Math.sin(theta) * maxR;
    moteSeeds[i * 3] = mRand() * Math.PI * 2;
    moteSeeds[i * 3 + 1] = 0.25 + mRand() * 0.45;
    moteSeeds[i * 3 + 2] = motePositions[i * 3 + 1];
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
  const moteTex = createRadialAlphaTexture(null, null, [
    [0.0, "rgba(235, 255, 252, 0.95)"],
    [0.4, "rgba(210, 248, 244, 0.42)"],
    [1.0, "rgba(0, 0, 0, 0)"],
  ]);
  const moteMat = new THREE.PointsMaterial({
    map: moteTex,
    color: 0xe6f7f5,
    size: 0.032,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0.0,
    fog: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  motes.raycast = () => {};
  archGroup.add(motes);

  scene.add(archGroup);

  return {
    diffuserMat,
    haloMat,
    beams: [outerBeam, innerBeam],
    motes,
    moteMat,
    moteSeeds,
    beamHeight,
  };
}

/* ---------- Main Three.js Studio Controller ---------- */
function initStudio3D() {
  const overlay = document.getElementById("studio3dOverlay");
  const canvas = document.getElementById("studio3dCanvas");
  const replayBtn = document.getElementById("studioReplayBtn");
  const enterBtn = document.getElementById("studioEnterBtn");
  const exitFloatingBtn = document.getElementById("exitTo3dBtn");
  const studioHint = document.getElementById("studioHintText");
  const mainEl = document.querySelector("main");
  const navEl = document.querySelector(".site-nav");

  function clearPortalInlineStyles() {
    overlay.style.opacity = "";
    canvas.style.opacity = "";
    canvas.style.transform = "";
    if (mainEl) {
      mainEl.style.opacity = "";
      mainEl.style.transform = "";
    }
    if (navEl) {
      navEl.style.opacity = "";
      navEl.style.transform = "";
    }
  }

  if (!overlay || !canvas) return;

  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") ||
    (window.matchMedia && window.matchMedia("(max-width: 768px)").matches);

  function enterWebsiteImmediately() {
    overlay.hidden = true;
    overlay.classList.remove("is-entering", "is-exiting", "is-exiting-prep");
    document.body.classList.remove("in-3d-studio", "is-portfolio-revealing");
    clearPortalInlineStyles();
    window.scrollTo(0, 0);
  }

  // Renderer: ACESFilmic tone mapping, antialias: true, capped mobile DPR (<=1.5) & desktop DPR (<=2)
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: isMobile ? "default" : "high-performance",
    });
  } catch (err) {
    console.error("[studio3d] Failed to initialize WebGLRenderer:", err);
    document.body.classList.add("in-3d-studio");
    if (studioHint) {
      studioHint.textContent = "当前浏览器加载较慢，可点右上角在 Safari 打开或直接点击下方按钮进入";
    }
    if (enterBtn) enterBtn.addEventListener("click", enterWebsiteImmediately);
    overlay.addEventListener("dblclick", (e) => {
      if (e.target.closest("#studioReplayBtn")) return;
      enterWebsiteImmediately();
    });
    return;
  }

  const getMaxDpr = () => {
    const mobile =
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") ||
      (window.matchMedia && window.matchMedia("(max-width: 768px)").matches);
    return mobile ? 1.5 : 2;
  };
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getMaxDpr()));
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      console.warn("[studio3d] WebGL context lost.");
      if (studioHint) {
        studioHint.textContent = "当前浏览器加载较慢，可点右上角在 Safari 打开或直接点击下方按钮进入";
      }
    },
    false
  );
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Scene: Deep cyan-black / dark emerald void (#03090a) + FogExp2 dissolving background into darkness
  const BG_HEX = 0x03090a;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG_HEX);
  scene.fog = new THREE.FogExp2(BG_HEX, 0.118);
  scene.environmentIntensity = 0.0;

  // Camera
  const FOV = 44;
  const camera = new THREE.PerspectiveCamera(
    FOV,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.05,
    45
  );

  // OrbitControls (360° free orbit + zoom limits + smooth damping, constrained above carpet floor)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 0.65;
  controls.maxDistance = 10.5;
  controls.maxPolarAngle = Math.PI * 0.492;
  controls.minPolarAngle = 0.14;
  controls.enabled = false;

  // Atmospheric dark-room base lighting targets (kept intentionally low so the central overhead spotlight commands the stage!)
  const CEIL_Y = 3.05;
  const AMBIENT_TARGET = 0.11;
  const RIM_TARGET = 0.16;
  const FILL_TARGET = 0.09;
  const ENV_TARGET = 0.14;
  const OVERHEAD_TARGET = 28.0; // Cool cyan-white (#e6f7f5) vertical hero SpotLight (decay: 2)
  const LAMP_TARGET = 0.95;     // Subtle localized warm tungsten accent on desk lamp

  const ambientLight = new THREE.AmbientLight(0x6d969a, 0.0);
  scene.add(ambientLight);

  const rimLight = new THREE.DirectionalLight(0xcfeae8, 0.0);
  rimLight.position.set(0.0, 2.8, -3.2);
  scene.add(rimLight);

  const frontFill = new THREE.DirectionalLight(0xe6f4f3, 0.0);
  frontFill.position.set(0.0, 1.5, 3.2);
  scene.add(frontFill);

  // Centered Symmetrical Hero Framing & Intro Dolly Start
  const HERO_CAM_POS = new THREE.Vector3(0.0, 1.18, 4.15);
  const HERO_TARGET = new THREE.Vector3(0.0, 1.34, -0.08);
  const INTRO_CAM_POS = new THREE.Vector3(0.0, 1.26, 5.25);
  camera.position.copy(INTRO_CAM_POS);
  controls.target.copy(HERO_TARGET);
  controls.update();

  // State Machine
  const state = {
    mode: "studio", // "studio" | "entering" | "website" | "exiting"
    ready: false,
    animStartTime: 0,
    transStartTime: 0,
    transDuration: 1000,
    crossfadeTriggered: false,
    savedPos: new THREE.Vector3(),
    savedTarget: new THREE.Vector3(),
    enterDivePose: null,
    enterLidStartRotX: 0,
    enterScreenStartScalar: 1,
    exitStartPos: new THREE.Vector3(),
    exitStartTarget: new THREE.Vector3(),
    savedUp: new THREE.Vector3(0, 1, 0),
    exitRevealTriggered: false,
    introCompleted: false,
    userTookControl: false,
    fadeInDone: false,
    screenMesh: null,
    screenMat: null,
    overheadSpot: null,
    lampSpot: null,
    arch: null,
    deskTopY: 0.75,
    macCenter: new THREE.Vector3(0.0, 0.96, -0.08),
    macSize: new THREE.Vector3(0.78, 0.52, 0.52),
    lidPivot: null,
    lidClosedRotX: 1.92,
    mixer: null,
    openAction: null,
  };

  const INTRO_PAUSE_S = 0.45;
  const INTRO_DUR_S = 4.00;

  document.body.classList.add("in-3d-studio");

  if (studioHint) {
    studioHint.textContent = "正在加载 3D 工作室资产… 0%";
  }

  let assetsLoadFinished = false;
  let lastProgressPct = 0;
  let slowWarningShown = false;

  const ASSET_WEIGHTS = {
    hdr: 394890,
    desk: 489020,
    mac: 1233220,
    lamp: 404428,
    screen: 1076873,
  };
  const TOTAL_ASSET_BYTES =
    ASSET_WEIGHTS.hdr +
    ASSET_WEIGHTS.desk +
    ASSET_WEIGHTS.mac +
    ASSET_WEIGHTS.lamp +
    ASSET_WEIGHTS.screen;
  const loadedBytesMap = {
    hdr: 0,
    desk: 0,
    mac: 0,
    lamp: 0,
    screen: 0,
  };

  function updateLoadProgress(pct, force) {
    const clamped = Math.max(force ? 0 : lastProgressPct, Math.min(100, Math.round(pct)));
    lastProgressPct = clamped;
    if (assetsLoadFinished || state.mode !== "studio" || !studioHint) return;
    if (slowWarningShown) {
      studioHint.textContent = `当前浏览器加载较慢（${clamped}%），可点右上角在 Safari 打开或直接点击下方按钮进入`;
    } else {
      studioHint.textContent = `正在加载 3D 工作室资产… ${clamped}%`;
    }
  }

  function reportAssetBytes(key, loaded, total) {
    const weight = ASSET_WEIGHTS[key] || 0;
    if (!weight) return;
    const ratio = total > 0 ? clamp(loaded / total, 0, 1) : 0;
    loadedBytesMap[key] = ratio * weight;
    const sum =
      loadedBytesMap.hdr +
      loadedBytesMap.desk +
      loadedBytesMap.mac +
      loadedBytesMap.lamp +
      loadedBytesMap.screen;
    updateLoadProgress((sum / TOTAL_ASSET_BYTES) * 99);
  }

  function markAssetDone(key) {
    if (ASSET_WEIGHTS[key]) {
      loadedBytesMap[key] = ASSET_WEIGHTS[key];
      const sum =
        loadedBytesMap.hdr +
        loadedBytesMap.desk +
        loadedBytesMap.mac +
        loadedBytesMap.lamp +
        loadedBytesMap.screen;
      updateLoadProgress((sum / TOTAL_ASSET_BYTES) * 99);
    }
  }

  const loadingManager = new THREE.LoadingManager();
  loadingManager.onProgress = (_url, itemsLoaded, itemsTotal) => {
    if (itemsTotal > 0) {
      const mgrPct = (itemsLoaded / itemsTotal) * 99;
      if (mgrPct > lastProgressPct) {
        updateLoadProgress(mgrPct);
      }
    }
  };
  loadingManager.onError = (url) => {
    console.warn("[studio3d] LoadingManager resource error:", url);
  };

  const SLOW_LOAD_TIMEOUT_MS = 8000;
  const slowLoadTimer = window.setTimeout(() => {
    if (!assetsLoadFinished && state.mode === "studio" && studioHint) {
      slowWarningShown = true;
      studioHint.textContent = `当前浏览器加载较慢（${lastProgressPct}%），可点右上角在 Safari 打开或直接点击下方按钮进入`;
    }
  }, SLOW_LOAD_TIMEOUT_MS);

  /* ---------- Screen Cover Texture (Deferred to Stage 2 so hero GLBs load first!) ---------- */
  const texLoader = new THREE.TextureLoader(loadingManager);
  let screenImgAspect = 1920 / 1200;
  function applyScreenCoverUV(tex) {
    if (!tex || !state.screenMesh) return;
    const geo = state.screenMesh.geometry;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const lSize = geo.boundingBox.getSize(new THREE.Vector3());
    const intrinsicW = lSize.x;
    const intrinsicH = Math.hypot(lSize.y, lSize.z);
    const screenAspect = intrinsicH > 0.001 ? intrinsicW / intrinsicH : 1.6;
    let rx = 1, ry = 1;
    if (screenImgAspect > screenAspect) {
      rx = screenAspect / screenImgAspect;
    } else {
      ry = screenImgAspect / screenAspect;
    }
    tex.repeat.set(rx, ry);
    tex.offset.set((1 - rx) * 0.5, (1 - ry) * 0.5);
    tex.needsUpdate = true;
  }

  let screenTexture = new THREE.Texture();
  screenTexture.flipY = true;
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  screenTexture.wrapS = THREE.ClampToEdgeWrapping;
  screenTexture.wrapT = THREE.ClampToEdgeWrapping;

  let screenLoadStarted = false;
  function startScreenTextureLoad() {
    if (screenLoadStarted) return;
    screenLoadStarted = true;
    const loadedTex = texLoader.load(
      "./models/screen_cover.png?v=2",
      (loaded) => {
        markAssetDone("screen");
        if (loaded.image && loaded.image.width && loaded.image.height) {
          screenImgAspect = loaded.image.width / loaded.image.height;
        }
        loaded.flipY = true;
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        loaded.wrapS = THREE.ClampToEdgeWrapping;
        loaded.wrapT = THREE.ClampToEdgeWrapping;
        screenTexture = loaded;
        if (state.screenMat) {
          state.screenMat.map = loaded;
          state.screenMat.needsUpdate = true;
        }
        applyScreenCoverUV(loaded);
      },
      (evt) => {
        if (evt && evt.lengthComputable) {
          reportAssetBytes("screen", evt.loaded, evt.total);
        }
      },
      () => {
        markAssetDone("screen");
        const fallback = createMacScreenCanvas();
        fallback.redraw({});
        const fbTex = new THREE.CanvasTexture(fallback.canvas);
        fbTex.flipY = true;
        fbTex.colorSpace = THREE.SRGBColorSpace;
        screenTexture = fbTex;
        if (state.screenMat) {
          state.screenMat.map = fbTex;
          state.screenMat.needsUpdate = true;
        }
      }
    );
    loadedTex.flipY = true;
    loadedTex.colorSpace = THREE.SRGBColorSpace;
    loadedTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    loadedTex.wrapS = THREE.ClampToEdgeWrapping;
    loadedTex.wrapT = THREE.ClampToEdgeWrapping;
    screenTexture = loadedTex;
    if (state.screenMat) {
      state.screenMat.map = loadedTex;
      state.screenMat.needsUpdate = true;
    }
  }

  /* ---------- 1. Load HDRI Environment & Staged GLB Priority ---------- */
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const rgbeLoader = new RGBELoader(loadingManager);
  const gltfLoader = new GLTFLoader(loadingManager);
  gltfLoader.setMeshoptDecoder(MeshoptDecoder);

  const hdrPromise = new Promise((resolve) => {
    rgbeLoader.load(
      "./models/studio.hdr?v=opt1",
      (hdrTex) => {
        markAssetDone("hdr");
        const envMap = pmrem.fromEquirectangular(hdrTex).texture;
        scene.environment = envMap;
        hdrTex.dispose();
        pmrem.dispose();
        resolve(true);
      },
      (evt) => {
        if (evt && evt.lengthComputable) {
          reportAssetBytes("hdr", evt.loaded, evt.total);
        }
      },
      (err) => {
        markAssetDone("hdr");
        console.warn("[studio3d] Failed to load studio.hdr:", err);
        resolve(false);
      }
    );
  });

  const loadGLB = (url, weightKey) =>
    new Promise((resolve, reject) => {
      gltfLoader.load(
        url,
        (gltf) => {
          markAssetDone(weightKey);
          resolve(gltf);
        },
        (evt) => {
          if (evt && evt.lengthComputable) {
            reportAssetBytes(weightKey, evt.loaded, evt.total);
          }
        },
        reject
      );
    });

  const deskPromise = loadGLB("./models/computer_desk.glb?v=opt1", "desk");
  const macPromise = loadGLB("./models/macbook.glb?v=opt2", "mac");
  const lampPromise = hdrPromise.then(() => {
    startScreenTextureLoad();
    return loadGLB("./models/lamp.glb?v=opt1", "lamp");
  });

  Promise.all([hdrPromise, deskPromise, macPromise, lampPromise])
    .then(([, deskGltf, macGltf, lampGltf]) => {
      // --- A. Centered Hero Desk (computer_desk.glb) grounded on y = 0 carpet ---
      const deskRoot = deskGltf.scene;
      scene.add(deskRoot);

      const deskRawBox = new THREE.Box3().setFromObject(deskRoot);
      const deskRawSize = deskRawBox.getSize(new THREE.Vector3());
      const DESK_TARGET_W = 2.6;
      const deskScale = DESK_TARGET_W / Math.max(0.001, deskRawSize.x);
      deskRoot.scale.setScalar(deskScale);
      deskRoot.updateMatrixWorld(true);

      const deskScaledBox = new THREE.Box3().setFromObject(deskRoot);
      const deskCenter = deskScaledBox.getCenter(new THREE.Vector3());
      deskRoot.position.set(-deskCenter.x, -deskScaledBox.min.y, -deskCenter.z);
      deskRoot.updateMatrixWorld(true);

      // Desk casts real shadows onto the dark carpet floor AND receives MacBook shadows
      deskRoot.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (/desk_top|tabletop/i.test(child.name) && child.material && typeof child.material.roughness === "number") {
            const dm = child.material.clone();
            dm.roughness = Math.max(dm.roughness, 0.78);
            dm.metalness = Math.min(dm.metalness || 0, 0.10);
            dm.envMapIntensity = 0.15;
            child.material = dm;
          }
        }
      });

      let tabletopObj = null;
      deskRoot.traverse((child) => {
        if (child.name && /desk_top|tabletop/i.test(child.name)) {
          tabletopObj = child;
        }
      });
      const tabletopBox = tabletopObj
        ? new THREE.Box3().setFromObject(tabletopObj)
        : new THREE.Box3().setFromObject(deskRoot);
      const deskTopY = tabletopBox.max.y;
      const deskWidth = tabletopBox.getSize(new THREE.Vector3()).x || DESK_TARGET_W;
      const deskDepth = tabletopBox.getSize(new THREE.Vector3()).z || 1.2;
      const deskCenterXZ = tabletopBox.getCenter(new THREE.Vector3());
      state.deskTopY = deskTopY;

      // Grounding contact shadow beneath the desk on the carpet floor
      addContactShadow(scene, 0, 0.002, deskCenterXZ.z, deskWidth * 1.12, deskDepth * 1.25, 0.65);

      // --- B. Centered MacBook Pro (macbook.glb) — Strictly on x = 0 Central Axis! ---
      const macRoot = macGltf.scene;
      scene.add(macRoot);

      let detectedScreenMesh = null;
      let detectedLidGroup = null;

      macRoot.traverse((child) => {
        if (!detectedLidGroup && (child.name === "VCQqxpxkUlzqcJI_62" || /lid|top_cover/i.test(child.name))) {
          detectedLidGroup = child;
        }
        if (child.isMesh) {
          const matName = child.material ? child.material.name || "" : "";
          const hasEmissiveMap = !!(child.material && child.material.emissiveMap);
          if (!detectedScreenMesh) {
            if (
              /screen|display|glass|lcd|oled|panel/i.test(child.name) ||
              /screen|display|sfCQkHOWyrsLmor/i.test(matName) ||
              hasEmissiveMap ||
              child.name === "Object_123"
            ) {
              detectedScreenMesh = child;
            }
          }
        }
      });

      const macRawBox = new THREE.Box3().setFromObject(macRoot);
      const macRawSize = macRawBox.getSize(new THREE.Vector3());
      const macTargetW = deskWidth * 0.30;
      const macScale = macTargetW / Math.max(0.001, macRawSize.x);
      macRoot.scale.setScalar(macScale);
      macRoot.updateMatrixWorld(true);

      // Strictly centered on X = 0 facing straight forward (rotation.y = 0) to anchor the central visual axis!
      const macBox1 = new THREE.Box3().setFromObject(macRoot);
      const macCenter1 = macBox1.getCenter(new THREE.Vector3());
      const macPosX = 0.0;
      const macPosZ = deskCenterXZ.z - deskDepth * 0.10;
      macRoot.position.set(
        macPosX - macCenter1.x,
        deskTopY - macBox1.min.y + 0.001,
        macPosZ - macCenter1.z
      );
      macRoot.rotation.y = 0.0;
      macRoot.updateMatrixWorld(true);

      const macFinalBox = new THREE.Box3().setFromObject(macRoot);
      state.macCenter = macFinalBox.getCenter(new THREE.Vector3());
      state.macSize = macFinalBox.getSize(new THREE.Vector3());

      addContactShadow(
        scene,
        state.macCenter.x,
        deskTopY + 0.0018,
        state.macCenter.z,
        state.macSize.x * 1.32,
        state.macSize.z * 1.28,
        0.58
      );

      // Opening Lid Animation Setup
      if (macGltf.animations && macGltf.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(macRoot);
        const clip = macGltf.animations[0];
        const action = mixer.clipAction(clip);
        action.clampWhenFinished = true;
        action.setLoop(THREE.LoopOnce, 1);
        action.timeScale = Math.max(0.1, clip.duration / INTRO_DUR_S);
        action.play();
        state.mixer = mixer;
        state.openAction = action;
      } else if (detectedLidGroup && detectedLidGroup.parent) {
        const lidParent = detectedLidGroup.parent;
        const pivot = new THREE.Group();
        pivot.name = "macLidPivot";
        pivot.position.set(0, -12.1, 0.0);
        lidParent.add(pivot);
        detectedLidGroup.position.set(0, 12.1, 0.0);
        pivot.add(detectedLidGroup);
        pivot.rotation.x = state.lidClosedRotX;
        state.lidPivot = pivot;
        macRoot.updateMatrixWorld(true);
      }

      // Unlit 1:1 sRGB Screen Material (fog: false so FogExp2 never tints the cover portal!)
      if (detectedScreenMesh) {
        const screenMat = new THREE.MeshBasicMaterial({
          map: screenTexture,
          color: new THREE.Color(0x000000),
          toneMapped: false,
          fog: false,
          side: THREE.DoubleSide,
        });
        detectedScreenMesh.material = screenMat;
        state.screenMesh = detectedScreenMesh;
        state.screenMat = screenMat;
      }

      macRoot.traverse((child) => {
        if (child.isMesh && child !== detectedScreenMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.material && child.material.isMeshStandardMaterial) {
            const mm = child.material.clone();
            mm.envMapIntensity = 0.88;
            if (mm.metalness >= 0.45 && mm.roughness < 0.34) {
              mm.roughness = Math.max(mm.roughness, 0.32);
            }
            child.material = mm;
          }
        }
      });

      // --- C. Build Native Symmetrical Dark Space + Grid Ceiling + Central Panel + Tyndall God-Ray ---
      const axisZ = state.macCenter.z;
      state.arch = buildDarkSymmetricalArchitecture(scene, axisZ, CEIL_Y);

      // Vertical Overhead Cool-Cyan SpotLight (#e6f7f5, penumbra 0.85, decay 2, casting soft shadows)
      const overheadSpot = new THREE.SpotLight(0xe6f7f5, 0.0, 9.5, Math.PI / 4.4, 0.85, 2);
      overheadSpot.position.set(0.0, CEIL_Y - 0.025, axisZ);
      overheadSpot.target.position.set(0.0, 0.0, axisZ);
      overheadSpot.castShadow = true;
      overheadSpot.shadow.mapSize.set(1024, 1024);
      overheadSpot.shadow.camera.near = 0.45;
      overheadSpot.shadow.camera.far = 5.5;
      overheadSpot.shadow.bias = -0.00035;
      overheadSpot.shadow.normalBias = 0.014;
      overheadSpot.shadow.radius = 4;
      scene.add(overheadSpot);
      scene.add(overheadSpot.target);
      state.overheadSpot = overheadSpot;

      // --- D. Architect Desk Lamp (lamp.glb) — Subtle Warm Tungsten Accent on Left ---
      const lampRoot = lampGltf.scene;
      scene.add(lampRoot);

      const lampRawBox = new THREE.Box3().setFromObject(lampRoot);
      const lampRawSize = lampRawBox.getSize(new THREE.Vector3());
      const lampTargetH = Math.max(0.46, state.macSize.y * 1.04);
      const lampScale = lampTargetH / Math.max(0.001, lampRawSize.y);
      lampRoot.scale.setScalar(lampScale);
      lampRoot.updateMatrixWorld(true);

      const lampBox1 = new THREE.Box3().setFromObject(lampRoot);
      const lampCenter1 = lampBox1.getCenter(new THREE.Vector3());
      const lampPosX = state.macCenter.x - state.macSize.x * 0.96;
      const lampPosZ = state.macCenter.z - state.macSize.z * 0.04;
      lampRoot.position.set(
        lampPosX - lampCenter1.x,
        deskTopY - lampBox1.min.y + 0.001,
        lampPosZ - lampCenter1.z
      );
      lampRoot.rotation.y = -0.16;
      lampRoot.rotation.z = 0.0;
      lampRoot.updateMatrixWorld(true);

      const lampFinalBox = new THREE.Box3().setFromObject(lampRoot);
      const lampFinalCenter = lampFinalBox.getCenter(new THREE.Vector3());
      const lampFinalSize = lampFinalBox.getSize(new THREE.Vector3());

      let lampShadeNode = null;
      let lampBulbNode = null;
      let lampNeckNode = null;
      lampRoot.traverse((child) => {
        if (child.name === "Cylinder005") lampShadeNode = child;
        if (child.name === "Sphere020") lampBulbNode = child;
        if (child.name === "Object014") lampNeckNode = child;
      });

      if (lampShadeNode && lampShadeNode.parent) {
        const neckPosLocal = new THREE.Vector3();
        if (lampNeckNode) {
          const nb = new THREE.Box3().setFromObject(lampNeckNode);
          const nWorld = nb.getCenter(new THREE.Vector3());
          lampShadeNode.parent.worldToLocal(nWorld);
          neckPosLocal.copy(nWorld);
        } else {
          const sb = new THREE.Box3().setFromObject(lampShadeNode);
          const sWorld = sb.getCenter(new THREE.Vector3());
          lampShadeNode.parent.worldToLocal(sWorld);
          neckPosLocal.copy(sWorld);
        }

        const headPivot = new THREE.Group();
        headPivot.name = "lampHeadPivot";
        headPivot.position.copy(neckPosLocal);
        lampShadeNode.parent.add(headPivot);
        headPivot.attach(lampShadeNode);
        if (lampBulbNode) headPivot.attach(lampBulbNode);

        headPivot.rotation.z = 0.42 + Math.PI / 6;
        lampRoot.updateMatrixWorld(true);
      }

      let bulbWorldPos = null;
      let ceramicFallbackPos = null;
      lampRoot.traverse((child) => {
        if (child.isMesh) {
          const isShadeOrBulb = /cylinder005|sphere020|bulb|ceramic/i.test(child.name);
          child.castShadow = !isShadeOrBulb;
          child.receiveShadow = true;
        }
        if (child.isMesh && /sphere020_05/i.test(child.name)) {
          const b = new THREE.Box3().setFromObject(child);
          if (!b.isEmpty()) {
            bulbWorldPos = b.getCenter(new THREE.Vector3());
          }
          if (child.material) {
            const bm = child.material.clone();
            bm.emissive = new THREE.Color(0xffc98c);
            bm.emissiveIntensity = 1.45;
            child.material = bm;
          }
        } else if (child.isMesh && /sphere020|bulb|ceramic/i.test(child.name)) {
          const b = new THREE.Box3().setFromObject(child);
          if (!b.isEmpty()) {
            ceramicFallbackPos = b.getCenter(new THREE.Vector3());
          }
        }
      });
      if (!bulbWorldPos) {
        bulbWorldPos =
          ceramicFallbackPos ||
          new THREE.Vector3(
            lampFinalCenter.x + lampFinalSize.x * 0.24,
            lampFinalBox.max.y - lampFinalSize.y * 0.16,
            lampFinalCenter.z
          );
      }

      addContactShadow(
        scene,
        lampFinalCenter.x - lampFinalSize.x * 0.12,
        deskTopY + 0.0018,
        lampFinalCenter.z,
        Math.max(0.28, lampFinalSize.x * 0.58),
        Math.max(0.28, lampFinalSize.z * 0.58),
        0.48
      );

      // Localized warm accent SpotLight (contrasts gently with cool #e6f7f5 overhead beam without stealing focus)
      const lampTargetPos = new THREE.Vector3(
        state.macCenter.x - state.macSize.x * 0.08,
        deskTopY + 0.012,
        macFinalBox.max.z - state.macSize.z * 0.28
      );
      const bulbToTargetDir = new THREE.Vector3().subVectors(lampTargetPos, bulbWorldPos).normalize();
      const spotOrigin = bulbWorldPos.clone().addScaledVector(bulbToTargetDir, 0.032);

      const lampSpot = new THREE.SpotLight(0xffcf96, 0.0, 3.4, Math.PI / 3.8, 0.88, 2);
      lampSpot.position.copy(spotOrigin);
      lampSpot.target.position.copy(lampTargetPos);
      lampSpot.castShadow = false; // Single primary overhead shadow map keeps mobile 60fps clean!
      scene.add(lampSpot);
      scene.add(lampSpot.target);
      state.lampSpot = lampSpot;

      // --- E. Strictly Centered Symmetrical Wide Low-Angle Camera Framing ---
      function applyResponsiveFraming(snapCamera) {
        const aspect = window.innerWidth / Math.max(1, window.innerHeight);
        let fov = 45;
        let camY = deskTopY + 0.54;    // Slightly low eye-level perspective (~1.29m) showing carpet pool & ceiling panel!
        let targetY = deskTopY + 0.58; // Vertical midpoint linking carpet -> desk/MacBook -> God-Ray -> ceiling panel!
        let camDist = 4.78;

        if (aspect < 1.0) {
          // Mobile portrait: widen FOV & pull Z back dynamically so BOTH top ceiling light panel AND full desk + carpet fit!
          fov = 56;
          const tanHalfV = Math.tan(THREE.MathUtils.degToRad(fov * 0.5));
          const tanHalfH = tanHalfV * Math.max(0.36, aspect);
          const distForWidth = 1.50 / tanHalfH;
          const distForHeight = 2.05 / tanHalfV;
          camDist = clamp(Math.max(distForWidth, distForHeight), 4.9, 7.2);
          camY = deskTopY + 0.56;
          targetY = deskTopY + 0.66;
        } else if (aspect < 1.45) {
          // Narrow desktop / tablet landscape
          fov = 48;
          camDist = 5.05;
          camY = deskTopY + 0.54;
          targetY = deskTopY + 0.60;
        }

        camera.fov = fov;
        camera.aspect = aspect;
        camera.updateProjectionMatrix();

        // Strictly X = 0.0 symmetry: ceiling panel -> volumetric shaft -> MacBook screen -> floor pool!
        HERO_TARGET.set(0.0, targetY, axisZ);
        HERO_CAM_POS.set(0.0, camY, axisZ + camDist);
        INTRO_CAM_POS.set(0.0, camY + 0.10, axisZ + camDist * 1.24);

        controls.minDistance = state.macSize.x * 0.72;
        controls.maxDistance = 10.5;
        if (snapCamera) {
          camera.position.copy(HERO_CAM_POS);
          controls.target.copy(HERO_TARGET);
          controls.update();
        }
      }
      state.applyResponsiveFraming = applyResponsiveFraming;

      applyResponsiveFraming(false);
      applyScreenCoverUV(screenTexture);
      camera.position.copy(INTRO_CAM_POS);
      controls.target.copy(HERO_TARGET);
      controls.update();

      // Pre-warm shaders (including volumetric GLSL God-Ray) while canvas is still opacity: 0
      renderer.render(scene, camera);

      state.ready = true;
      state.fadeInDone = false;
      state.animStartTime = 0;
      updateLoadProgress(100);
      assetsLoadFinished = true;
      window.clearTimeout(slowLoadTimer);
      if (studioHint) {
        studioHint.textContent = "360° 拖拽自由旋转 · 滚轮自由缩放 · 双击画面进入作品集";
      }
    })
    .catch((err) => {
      console.error("[studio3d] Failed to load 3D studio assets:", err);
      assetsLoadFinished = true;
      window.clearTimeout(slowLoadTimer);
      if (studioHint) {
        studioHint.textContent = "当前浏览器加载较慢，可点右上角在 Safari 打开或直接点击下方按钮进入";
      }
      controls.enabled = true;
    });

  /* ---------- Exact Mathematical Screen-Fill Dive-In Pose ---------- */
  function getScreenDivePose() {
    if (!state.screenMesh) {
      return {
        target: state.macCenter.clone(),
        pos: state.macCenter.clone().add(new THREE.Vector3(0, 0.08, 0.85)),
        up: new THREE.Vector3(0, 1, 0),
      };
    }

    state.screenMesh.updateMatrixWorld(true);
    const geo = state.screenMesh.geometry;
    const posAttr = geo.attributes.position;
    const matW = state.screenMesh.matrixWorld;

    const nAvg = new THREE.Vector3();
    const normAttr = geo.attributes.normal;
    if (normAttr && normAttr.count > 0) {
      const normalMat = new THREE.Matrix3().getNormalMatrix(matW);
      const tmpN = new THREE.Vector3();
      const step = Math.max(1, Math.floor(normAttr.count / 64));
      for (let i = 0; i < normAttr.count; i += step) {
        tmpN.fromBufferAttribute(normAttr, i).applyMatrix3(normalMat).normalize();
        nAvg.add(tmpN);
      }
      nAvg.normalize();
    } else if (posAttr.count >= 3) {
      const v0 = new THREE.Vector3().fromBufferAttribute(posAttr, 0).applyMatrix4(matW);
      const v1 = new THREE.Vector3().fromBufferAttribute(posAttr, 1).applyMatrix4(matW);
      const v2 = new THREE.Vector3().fromBufferAttribute(posAttr, 2).applyMatrix4(matW);
      nAvg.subVectors(v1, v0).cross(new THREE.Vector3().subVectors(v2, v0)).normalize();
    }

    const center = new THREE.Vector3();
    const tmpV = new THREE.Vector3();
    for (let i = 0; i < posAttr.count; i++) {
      tmpV.fromBufferAttribute(posAttr, i).applyMatrix4(matW);
      center.add(tmpV);
    }
    center.divideScalar(Math.max(1, posAttr.count));

    const toFront = new THREE.Vector3(0, 0, 1);
    const toCam = camera.position.clone().sub(center);
    if (nAvg.lengthSq() < 0.01) nAvg.copy(toFront);
    if (nAvg.dot(toCam) < 0) nAvg.negate();
    nAvg.normalize();

    const worldUpRef = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(worldUpRef, nAvg).normalize();
    const up = new THREE.Vector3().crossVectors(nAvg, right).normalize();

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < posAttr.count; i++) {
      tmpV.fromBufferAttribute(posAttr, i).applyMatrix4(matW).sub(center);
      const px = tmpV.dot(right);
      const py = tmpV.dot(up);
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }

    const screenWidth = Math.max(0.01, maxX - minX);
    const screenHeight = Math.max(0.01, maxY - minY);
    const screenAspect = screenWidth / screenHeight;
    center.addScaledVector(right, (minX + maxX) * 0.5);
    center.addScaledVector(up, (minY + maxY) * 0.5);

    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const tanHalf = Math.tan(fovRad * 0.5);
    const distV = (screenHeight * 0.5) / tanHalf;
    const distH = (screenWidth * 0.5) / (tanHalf * Math.max(0.4, aspect));
    const distance = Math.min(distV, distH);

    return {
      target: center,
      pos: center.clone().addScaledVector(nAvg, distance),
      up,
      screenAspect,
    };
  }

  function setVolumetricProgress(lightFactor, timeSec) {
    if (!state.arch) return;
    const f = clamp(lightFactor, 0, 1);
    // Crisp cyan-white emissive ceiling LED panel (#e6f7f5)
    state.arch.diffuserMat.color.setRGB(0.90 * f, 0.97 * f, 0.96 * f);
    state.arch.haloMat.opacity = f;
    for (const beam of state.arch.beams) {
      beam.material.uniforms.uOpacity.value = beam.userData.baseOpacity * f;
      if (typeof timeSec === "number") {
        beam.material.uniforms.uTime.value = timeSec;
      }
    }
    if (state.arch.moteMat) {
      state.arch.moteMat.opacity = 0.46 * f;
      if (typeof timeSec === "number" && state.arch.motes) {
        const posAttr = state.arch.motes.geometry.attributes.position;
        const arr = posAttr.array;
        const seeds = state.arch.moteSeeds;
        const bh = state.arch.beamHeight;
        for (let i = 0; i < seeds.length; i += 3) {
          const phase = seeds[i];
          const spd = seeds[i + 1];
          const baseY = seeds[i + 2];
          let y = baseY + Math.sin(timeSec * spd + phase) * 0.09;
          y = clamp(y, 0.12, bh - 0.12);
          arr[i + 1] = y;
        }
        posAttr.needsUpdate = true;
      }
    }
  }

  /* ---------- Double-Click Synchronized RAF Portal Enter & Exit ---------- */
  function triggerEnterWebsite() {
    if (state.mode !== "studio") return;
    if (!state.ready) {
      assetsLoadFinished = true;
      window.clearTimeout(slowLoadTimer);
      state.mode = "website";
      state.introCompleted = true;
      controls.enabled = false;
      enterWebsiteImmediately();
      return;
    }
    controls.enabled = false;
    window.scrollTo(0, 0);

    canvas.style.opacity = "1";
    canvas.style.transform = "scale(1) translateZ(0)";
    overlay.style.opacity = "1";
    scene.environmentIntensity = ENV_TARGET;
    ambientLight.intensity = AMBIENT_TARGET;
    rimLight.intensity = RIM_TARGET;
    frontFill.intensity = FILL_TARGET;
    if (state.overheadSpot) state.overheadSpot.intensity = OVERHEAD_TARGET;
    if (state.lampSpot) state.lampSpot.intensity = LAMP_TARGET;

    state.savedPos.copy(camera.position);
    state.savedTarget.copy(controls.target);
    state.savedUp.copy(camera.up);
    state.enterScreenStartScalar = state.screenMat ? state.screenMat.color.r : 1;

    if (state.lidPivot) {
      state.enterLidStartRotX = state.lidPivot.rotation.x;
      state.lidPivot.rotation.x = 0;
      state.lidPivot.updateMatrixWorld(true);
      state.enterDivePose = getScreenDivePose();
      state.lidPivot.rotation.x = state.enterLidStartRotX;
      state.lidPivot.updateMatrixWorld(true);
    } else {
      state.enterLidStartRotX = 0;
      state.enterDivePose = getScreenDivePose();
    }

    if (mainEl) {
      mainEl.style.opacity = "0";
      mainEl.style.transform = "none";
    }
    if (navEl) {
      navEl.style.opacity = "0";
      navEl.style.transform = "none";
    }

    overlay.classList.remove("is-exiting", "is-exiting-prep");
    overlay.classList.add("is-entering");
    document.body.classList.add("is-portfolio-revealing");

    state.mode = "entering";
    state.transStartTime = 0;
    state.crossfadeTriggered = false;
  }

  function triggerExitToStudio() {
    if (state.mode !== "website") return;
    if (!state.ready) {
      state.mode = "studio";
      overlay.hidden = false;
      overlay.style.opacity = "1";
      document.body.classList.add("in-3d-studio");
      return;
    }
    controls.enabled = false;

    if (state.screenMat) {
      state.screenMat.color.setRGB(1, 1, 1);
    }
    // Keep God-Ray at 0 right at the screen glass so the 0ms reverse swap has zero additive tint!
    setVolumetricProgress(0);

    const dive = getScreenDivePose();
    state.exitStartPos.copy(dive.pos);
    state.exitStartTarget.copy(dive.target);
    state.savedUp.copy(dive.up);
    camera.position.copy(dive.pos);
    controls.target.copy(dive.target);
    camera.up.copy(dive.up);
    camera.lookAt(dive.target);

    renderer.render(scene, camera);

    overlay.hidden = false;
    overlay.style.opacity = "1";
    canvas.style.opacity = "1";
    canvas.style.transform = "scale(1) translateZ(0)";
    overlay.classList.remove("is-entering", "is-exiting-prep");
    overlay.classList.add("is-exiting");
    document.body.classList.add("in-3d-studio");
    document.body.classList.remove("is-portfolio-revealing");

    state.mode = "exiting";
    state.transStartTime = 0;
    state.crossfadeTriggered = false;
  }

  overlay.addEventListener("dblclick", (e) => {
    if (e.target.closest("#studioReplayBtn")) return;
    triggerEnterWebsite();
  });
  if (enterBtn) enterBtn.addEventListener("click", triggerEnterWebsite);

  function unlockControlsOnUserInput() {
    if (!state.ready || state.mode !== "studio" || state.introCompleted) return;
    if (!controls.enabled || !state.userTookControl) {
      state.userTookControl = true;
      controls.enabled = true;
    }
  }
  canvas.addEventListener("pointerdown", unlockControlsOnUserInput, { capture: true, passive: true });
  canvas.addEventListener("wheel", unlockControlsOnUserInput, { capture: true, passive: true });

  if (replayBtn) {
    replayBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!state.ready) return;
      controls.enabled = false;
      state.userTookControl = false;
      camera.position.copy(INTRO_CAM_POS);
      controls.target.copy(HERO_TARGET);
      controls.update();
      if (state.lidPivot) {
        state.lidPivot.rotation.x = state.lidClosedRotX;
      }
      if (state.screenMat) {
        state.screenMat.color.setRGB(0, 0, 0);
      }
      if (state.openAction) {
        state.openAction.reset().play();
      }
      setVolumetricProgress(0, 0);
      if (state.overheadSpot) state.overheadSpot.intensity = 0;
      if (state.lampSpot) state.lampSpot.intensity = 0;
      state.introCompleted = false;
      state.fadeInDone = false;
      state.animStartTime = 0;
      canvas.style.opacity = "0";
      canvas.style.transform = "scale(1.025) translateZ(0)";
    });
  }

  document.addEventListener("dblclick", (e) => {
    if (state.mode !== "website") return;
    const lb = document.getElementById("lightbox");
    const qm = document.getElementById("qrModal");
    if ((lb && !lb.hidden) || (qm && !qm.hidden)) return;
    if (e.target.closest("button, a, input, .work-card, .filter-panel, #studio3dOverlay")) {
      return;
    }
    window.getSelection && window.getSelection().removeAllRanges();
    triggerExitToStudio();
  });

  if (exitFloatingBtn) exitFloatingBtn.addEventListener("click", triggerExitToStudio);

  window.addEventListener(
    "resize",
    () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getMaxDpr()));
      renderer.setSize(w, h, false);
      if (state.applyResponsiveFraming) {
        state.applyResponsiveFraming(state.mode === "studio" && state.introCompleted);
      } else {
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
      }
      applyScreenCoverUV(screenTexture);
    },
    { passive: true }
  );

  /* ---------- Render Loop ---------- */
  const FADE_IN_DUR_S = 6.20;
  const ENTER_PUSH_MS = 850;
  const EXIT_PULLBACK_MS = 800;

  function animate(now) {
    requestAnimationFrame(animate);
    if (state.mode === "website") return;

    const nowSec = now * 0.001;

    if (state.ready && state.mode === "studio" && !state.introCompleted) {
      if (state.animStartTime === 0) state.animStartTime = now;
      const elapsedS = Math.max(0, (now - state.animStartTime) / 1000);

      // 1. Atmospheric emergence from pure #03090a void + overhead light panel & God-Ray ignition
      const fadeT = easeOutCubic(clamp(elapsedS / FADE_IN_DUR_S, 0, 1));
      const overheadT = easeOutCubic(clamp(elapsedS / 3.8, 0, 1));
      if (!state.fadeInDone) {
        canvas.style.opacity = fadeT.toFixed(4);
        canvas.style.transform = `scale(${(1.025 - 0.025 * fadeT).toFixed(4)}) translateZ(0)`;
        scene.environmentIntensity = ENV_TARGET * fadeT;
        ambientLight.intensity = AMBIENT_TARGET * fadeT;
        rimLight.intensity = RIM_TARGET * fadeT;
        frontFill.intensity = FILL_TARGET * fadeT;
        if (fadeT >= 1) {
          state.fadeInDone = true;
          canvas.style.opacity = "1";
          canvas.style.transform = "scale(1) translateZ(0)";
        }
      }
      if (state.overheadSpot) {
        state.overheadSpot.intensity = OVERHEAD_TARGET * overheadT;
      }
      setVolumetricProgress(overheadT, nowSec);

      // 2. Symmetrical straight-axis camera dolly-in & MacBook lid opening
      const t = clamp((elapsedS - INTRO_PAUSE_S) / INTRO_DUR_S, 0, 1);
      const ep = easeInOutCubic(t);
      const lidEase = easeOutCubic(t);
      if (state.lidPivot) {
        state.lidPivot.rotation.x = state.lidClosedRotX * (1 - lidEase);
      }
      if (state.mixer && elapsedS >= INTRO_PAUSE_S) {
        state.mixer.setTime(elapsedS - INTRO_PAUSE_S);
      }

      if (!state.userTookControl) {
        camera.position.lerpVectors(INTRO_CAM_POS, HERO_CAM_POS, ep);
        controls.target.copy(HERO_TARGET);
      }

      // 3. MacBook Retina screen & warm accent desk lamp wake-up
      const wakeT = lidEase < 0.2 ? 0.0 : easeOutCubic(clamp((lidEase - 0.2) / 0.8, 0, 1));
      if (state.screenMat) {
        state.screenMat.color.setScalar(wakeT);
      }
      if (state.lampSpot) {
        state.lampSpot.intensity = easeOutCubic(clamp((elapsedS - 0.6) / 4.8, 0, 1)) * LAMP_TARGET;
      }

      if (t >= 1 && !controls.enabled) {
        controls.enabled = true;
      }
      if (t >= 1 && state.fadeInDone) {
        state.introCompleted = true;
        controls.enabled = true;
      }
      controls.update();
    } else if (state.mode === "entering") {
      if (state.transStartTime === 0) state.transStartTime = now;
      const elapsedMs = Math.max(0, now - state.transStartTime);
      const p = clamp(elapsedMs / ENTER_PUSH_MS, 0, 1);
      const ep = easeInCubic(p);
      const dive = state.enterDivePose;

      if (dive) {
        camera.position.lerpVectors(state.savedPos, dive.pos, ep);
        controls.target.lerpVectors(state.savedTarget, dive.target, ep);
        camera.up.lerpVectors(state.savedUp, dive.up, ep).normalize();
        camera.lookAt(controls.target);
      }
      if (state.lidPivot && state.enterLidStartRotX > 0.001) {
        state.lidPivot.rotation.x = state.enterLidStartRotX * (1 - ep);
      }
      if (state.screenMat && state.enterScreenStartScalar < 0.999) {
        const s = state.enterScreenStartScalar + (1 - state.enterScreenStartScalar) * ep;
        state.screenMat.color.setScalar(s);
      }
      // Fade out volumetric mist during final half of screen dive so 0ms swap matches HTML cover 1:1
      setVolumetricProgress(1 - clamp((p - 0.35) / 0.60, 0, 1), nowSec);

      if (p < 1) {
        overlay.style.opacity = "1";
        canvas.style.opacity = "1";
        canvas.style.transform = "scale(1) translateZ(0)";
        if (mainEl) mainEl.style.opacity = "0";
        if (navEl) navEl.style.opacity = "0";
      } else {
        state.mode = "website";
        state.introCompleted = true;
        if (state.lidPivot) state.lidPivot.rotation.x = 0;
        if (state.screenMat) state.screenMat.color.setRGB(1, 1, 1);
        overlay.hidden = true;
        overlay.classList.remove("is-entering");
        document.body.classList.remove("in-3d-studio", "is-portfolio-revealing");
        clearPortalInlineStyles();
        camera.up.set(0, 1, 0);
        return;
      }
    } else if (state.mode === "exiting") {
      if (state.transStartTime === 0) state.transStartTime = now;
      const elapsedMs = Math.max(0, now - state.transStartTime);
      const pullT = clamp(elapsedMs / EXIT_PULLBACK_MS, 0, 1);
      const ep = easeOutCubic(pullT);
      const worldUp = new THREE.Vector3(0, 1, 0);

      overlay.style.opacity = "1";
      canvas.style.opacity = "1";
      canvas.style.transform = "scale(1) translateZ(0)";

      camera.position.lerpVectors(state.exitStartPos, HERO_CAM_POS, ep);
      controls.target.lerpVectors(state.exitStartTarget, HERO_TARGET, ep);
      camera.up.lerpVectors(state.savedUp, worldUp, ep).normalize();
      camera.lookAt(controls.target);
      setVolumetricProgress(ep, nowSec);

      if (pullT >= 1) {
        state.mode = "studio";
        camera.up.set(0, 1, 0);
        overlay.classList.remove("is-exiting");
        clearPortalInlineStyles();
        canvas.style.opacity = "1";
        canvas.style.transform = "scale(1) translateZ(0)";
        controls.enabled = true;
      }
    } else {
      setVolumetricProgress(1, nowSec);
      if (controls.enabled) {
        controls.update();
      }
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", initStudio3D);
} else {
  initStudio3D();
}
