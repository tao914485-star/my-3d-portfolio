/* ==========================================================================
   LI TAO PORTFOLIO — 3D STUDIO ENGINE (Three.js + Real GLB/HDRI Assets)
   Assets (./models/):
   - studio.hdr         : HDRI studio environment reflection (PMREM, envIntensity 0.55)
   - computer_desk.glb  : Real desk anchor model (width-normalized base reference)
   - macbook.glb        : Real MacBook Pro model (auto-scaled ~30% desk width, custom cover screen)
   - lamp.glb           : Real architect desk lamp (warm SpotLight inside shade, penumbra 1.0)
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

/* ---------- Live MacBook Retina Screen Canvas (Full-Bleed Cover Style) ---------- */
function createMacScreenCanvas() {
  const W = 2048;
  const H = 1024;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");

  function redraw(coverAssets) {
    g.clearRect(0, 0, W, H);

    // 1. Deep Obsidian Base + Rich Iridescent Cover Aurora Gradients
    g.fillStyle = "#06070a";
    g.fillRect(0, 0, W, H);

    const drawRadial = (cx, cy, r, col0, col1) => {
      const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, col0);
      grad.addColorStop(1, col1);
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
    };

    // Deep royal-indigo top-left corner
    drawRadial(110, 120, 740, "rgba(22, 26, 128, 0.88)", "rgba(22, 26, 128, 0)");
    // Soft cerulean-teal left mid
    drawRadial(160, 560, 680, "rgba(18, 92, 98, 0.62)", "rgba(18, 92, 98, 0)");
    // Emerald bottom-left glow
    drawRadial(260, 960, 760, "rgba(18, 122, 86, 0.72)", "rgba(18, 122, 86, 0)");
    // Warm olive-amber center
    drawRadial(1080, 420, 820, "rgba(104, 82, 28, 0.42)", "rgba(104, 82, 28, 0)");
    // Deep crimson-rust right glow
    drawRadial(1910, 560, 780, "rgba(132, 34, 16, 0.76)", "rgba(132, 34, 16, 0)");
    // Subtle dark vignette keeping typography crisp
    drawRadial(1024, 512, 1240, "rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0.36)");

    // 2. Top Minimal Translucent Navigation Bar (clear below top edge)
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
    g.fillText("680", 880, navY - 3);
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

    // 3. Exact PDF Cover Typography Lockups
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

/* ---------- Soft Radial Contact Shadow Plane Texture ---------- */
function createContactShadowTexture(innerAlpha = 0.62) {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(S * 0.5, S * 0.5, 0, S * 0.5, S * 0.5, S * 0.5);
  grad.addColorStop(0.0, `rgba(0, 0, 0, ${innerAlpha})`);
  grad.addColorStop(0.45, `rgba(0, 0, 0, ${(innerAlpha * 0.58).toFixed(3)})`);
  grad.addColorStop(0.75, `rgba(0, 0, 0, ${(innerAlpha * 0.22).toFixed(3)})`);
  grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addContactShadow(scene, x, y, z, width, depth, innerAlpha = 0.58) {
  const geo = new THREE.PlaneGeometry(width, depth);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(innerAlpha),
    transparent: true,
    depthWrite: false,
    opacity: 1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.renderOrder = 1;
  scene.add(mesh);
  return mesh;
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

  // Renderer: ACESFilmic tone mapping, crisp Retina DPR, antialias enabled everywhere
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
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Scene: dark charcoal studio background (HDRI used strictly for reflections/IBL!)
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0c10);
  scene.environmentIntensity = 0.48;

  // Camera
  const FOV = 36;
  const camera = new THREE.PerspectiveCamera(
    FOV,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.05,
    40
  );

  // OrbitControls (360° free orbit + zoom limits + smooth damping)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 0.65;
  controls.maxDistance = 6.5;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.minPolarAngle = 0.12;
  controls.enabled = false; // Unlocked after opening animation completes

  // Subtle base studio fill & neutral rim (start at 0 so the entire studio fades gracefully out of darkness!)
  const AMBIENT_TARGET = 0.22;
  const RIM_TARGET = 0.50;
  const FILL_TARGET = 0.24;
  const ENV_TARGET = 0.42;
  const LAMP_TARGET = 2.2;

  const ambientLight = new THREE.AmbientLight(0xb8c2d0, 0.0);
  scene.add(ambientLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 0.0);
  rimLight.position.set(2.4, 2.2, -2.0);
  scene.add(rimLight);

  const frontFill = new THREE.DirectionalLight(0xffffff, 0.0);
  frontFill.position.set(0.6, 1.8, 2.4);
  scene.add(frontFill);
  scene.environmentIntensity = 0.0;

  // Default Hero Framing & Intro Dolly Start
  const HERO_CAM_POS = new THREE.Vector3(-0.62, 1.38, 2.25);
  const HERO_TARGET = new THREE.Vector3(0.02, 0.96, 0.02);
  const INTRO_CAM_POS = new THREE.Vector3(-1.18, 1.68, 3.05);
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
    lampSpot: null,
    deskTopY: 0.75,
    macCenter: new THREE.Vector3(0.12, 0.96, 0.04),
    macSize: new THREE.Vector3(0.78, 0.52, 0.52),
    lidPivot: null,
    lidClosedRotX: 1.92,
    mixer: null,
    openAction: null,
  };

  const INTRO_PAUSE_S = 0.50;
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
    // Compute the screen's fixed intrinsic aspect ratio from local geometry (NEVER dependent on lid tilt!)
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
  screenTexture.flipY = true; // Matches macbook.glb screen mesh UV orientation (right-side up!)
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
        console.log("[studio3d] Loaded ./models/screen_cover.png (" + screenImgAspect.toFixed(2) + ")");
      },
      (evt) => {
        if (evt && evt.lengthComputable) {
          reportAssetBytes("screen", evt.loaded, evt.total);
        }
      },
      () => {
        markAssetDone("screen");
        console.warn("[studio3d] ./models/screen_cover.png failed to load; using fallback CanvasTexture.");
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

  /* ---------- 1. Load HDRI Environment (./models/studio.hdr) & Staged Asset Priority ---------- */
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

  /* ---------- 2. Staged Loading Order: Stage 1 (HDR + Desk + MacBook) -> Stage 2 (Lamp + Screen Cover) ---------- */
  const deskPromise = loadGLB("./models/computer_desk.glb?v=opt1", "desk");
  const macPromise = loadGLB("./models/macbook.glb?v=opt2", "mac");

  // Trigger secondary assets (lamp + screen cover) as soon as HDR lands so mobile bandwidth isn't choked at t=0
  const lampPromise = hdrPromise.then(() => {
    startScreenTextureLoad();
    return loadGLB("./models/lamp.glb?v=opt1", "lamp");
  });

  Promise.all([hdrPromise, deskPromise, macPromise, lampPromise])
    .then(([, deskGltf, macGltf, lampGltf]) => {
      // --- A. Desk Anchor (computer_desk.glb) ---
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

      // Enable shadow receiving on the desk surface & soften overly glossy desk specular so warm lamp pool reads velvety
      deskRoot.traverse((child) => {
        if (child.isMesh) {
          child.receiveShadow = true;
          if (/desk_top|tabletop/i.test(child.name) && child.material && typeof child.material.roughness === "number") {
            const dm = child.material.clone();
            dm.roughness = Math.max(dm.roughness, 0.72);
            dm.metalness = Math.min(dm.metalness || 0, 0.15);
            child.material = dm;
          }
        }
      });

      // Compute exact tabletop surface height (prefer comp_desk_top_2 if present)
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

      console.info("[studio3d] Desk assembled:", {
        deskWidth: deskWidth.toFixed(3),
        deskDepth: deskDepth.toFixed(3),
        deskTopY: deskTopY.toFixed(3),
      });

      // --- B. MacBook Pro (macbook.glb) — 30% of desk width ---
      const macRoot = macGltf.scene;
      scene.add(macRoot);

      const macMeshNames = [];
      let detectedScreenMesh = null;
      let detectedLidGroup = null;

      macRoot.traverse((child) => {
        if (!detectedLidGroup && (child.name === "VCQqxpxkUlzqcJI_62" || /lid|top_cover/i.test(child.name))) {
          detectedLidGroup = child;
        }
        if (child.isMesh) {
          const matName = child.material ? child.material.name || "" : "";
          const hasEmissiveMap = !!(child.material && child.material.emissiveMap);
          macMeshNames.push({
            name: child.name || "(unnamed)",
            material: matName,
            hasEmissiveMap,
          });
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
      console.log("[studio3d] macbook.glb meshes:", macMeshNames);
      console.log("[studio3d] macbook.glb animations:", macGltf.animations?.length || 0);

      // Normalize MacBook scale to 30% of desk width (within 28% ~ 32%)
      const macRawBox = new THREE.Box3().setFromObject(macRoot);
      const macRawSize = macRawBox.getSize(new THREE.Vector3());
      const macTargetW = deskWidth * 0.30;
      const macScale = macTargetW / Math.max(0.001, macRawSize.x);
      macRoot.scale.setScalar(macScale);
      macRoot.updateMatrixWorld(true);

      // Position flush near the center of the desk (generous breathing room from front edge!)
      const macBox1 = new THREE.Box3().setFromObject(macRoot);
      const macCenter1 = macBox1.getCenter(new THREE.Vector3());
      const macPosX = deskCenterXZ.x + deskWidth * 0.02;
      const macPosZ = deskCenterXZ.z - deskDepth * 0.14;
      macRoot.position.set(
        macPosX - macCenter1.x,
        deskTopY - macBox1.min.y + 0.001,
        macPosZ - macCenter1.z
      );
      macRoot.rotation.y = -0.14;
      macRoot.updateMatrixWorld(true);

      const macFinalBox = new THREE.Box3().setFromObject(macRoot);
      state.macCenter = macFinalBox.getCenter(new THREE.Vector3());
      state.macSize = macFinalBox.getSize(new THREE.Vector3());

      // Soft Contact Shadow under MacBook base
      addContactShadow(
        scene,
        state.macCenter.x,
        deskTopY + 0.0018,
        state.macCenter.z,
        state.macSize.x * 1.32,
        state.macSize.z * 1.28,
        0.58
      );

      // --- B2. Opening Lid Animation Setup (AnimationMixer if present, else real Hinge Pivot on VCQqxpxkUlzqcJI_62) ---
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
        // Wrap lid group in a precision pivot placed right at the Sketchfab hinge seam (0, -12.1, 0)
        const lidParent = detectedLidGroup.parent;
        const pivot = new THREE.Group();
        pivot.name = "macLidPivot";
        pivot.position.set(0, -12.1, 0.0);
        lidParent.add(pivot);
        detectedLidGroup.position.set(0, 12.1, 0.0);
        pivot.add(detectedLidGroup);
        pivot.rotation.x = state.lidClosedRotX; // Start closed flat against keyboard deck!
        state.lidPivot = pivot;
        macRoot.updateMatrixWorld(true);
      }

      // --- C. Replace macbook.glb Screen Texture with Exact 1:1 Unlit Color-Matched MeshBasicMaterial ---
      if (detectedScreenMesh) {
        console.log("[studio3d] Detected MacBook screen mesh:", detectedScreenMesh.name, detectedScreenMesh.material?.name);
        const screenMat = new THREE.MeshBasicMaterial({
          map: screenTexture,
          color: new THREE.Color(0x000000), // Starts pure black, lerps smoothly to 0xffffff during lid opening
          toneMapped: false,                // Exact 1:1 sRGB match with HTML webpage (zero glare, zero color shift!)
          side: THREE.DoubleSide,
        });
        detectedScreenMesh.material = screenMat;
        state.screenMesh = detectedScreenMesh;
        state.screenMat = screenMat;
      } else {
        console.warn("[studio3d] Could not detect screen mesh in macbook.glb");
      }

      // Enable castShadow & receiveShadow on MacBook chassis/lid & tame metallic edge glare
      macRoot.traverse((child) => {
        if (child.isMesh && child !== detectedScreenMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.material && child.material.isMeshStandardMaterial) {
            const mm = child.material.clone();
            mm.envMapIntensity = 0.9;
            if (mm.metalness >= 0.45 && mm.roughness < 0.34) {
              mm.roughness = Math.max(mm.roughness, 0.32);
            }
            child.material = mm;
          }
        }
      });

      // --- D. Architect Desk Lamp (lamp.glb) — left/front-left of MacBook, height matched ---
      const lampRoot = lampGltf.scene;
      scene.add(lampRoot);

      const lampRawBox = new THREE.Box3().setFromObject(lampRoot);
      const lampRawSize = lampRawBox.getSize(new THREE.Vector3());
      const lampTargetH = Math.max(0.48, state.macSize.y * 1.06);
      const lampScale = lampTargetH / Math.max(0.001, lampRawSize.y);
      lampRoot.scale.setScalar(lampScale);
      lampRoot.updateMatrixWorld(true);

      const lampBox1 = new THREE.Box3().setFromObject(lampRoot);
      const lampCenter1 = lampBox1.getCenter(new THREE.Vector3());
      const lampPosX = state.macCenter.x - state.macSize.x * 0.90;
      const lampPosZ = state.macCenter.z - state.macSize.z * 0.06;
      lampRoot.position.set(
        lampPosX - lampCenter1.x,
        deskTopY - lampBox1.min.y + 0.001,
        lampPosZ - lampCenter1.z
      );
      // Keep circular base 100% flat on desk while arm extends cleanly rightward toward MacBook!
      lampRoot.rotation.y = -0.18;
      lampRoot.rotation.z = 0.0;
      lampRoot.updateMatrixWorld(true);

      const lampFinalBox = new THREE.Box3().setFromObject(lampRoot);
      const lampFinalCenter = lampFinalBox.getCenter(new THREE.Vector3());
      const lampFinalSize = lampFinalBox.getSize(new THREE.Vector3());

      // Locate shade/bulb/neck nodes inside lamp.glb, print all child names & tilt head upward toward MacBook!
      const lampNodeNames = [];
      let lampShadeNode = null;
      let lampBulbNode = null;
      let lampNeckNode = null;
      lampRoot.traverse((child) => {
        if (child.name) lampNodeNames.push(child.name);
        if (child.name === "Cylinder005") lampShadeNode = child;
        if (child.name === "Sphere020") lampBulbNode = child;
        if (child.name === "Object014") lampNeckNode = child;
      });
      console.log("[studio3d] lamp.glb nodes:", lampNodeNames);

      // Independently lift the lamp head (shade + bulb) upward at the neck joint to aim at MacBook screen/keyboard
      // while keeping the circular base & lower arms 100% flat and grounded on the desk!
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

        // Tilt lamp shade & bulb ~54° upward (original +24° + extra +30°) toward the MacBook screen & keyboard (base stays 100% flat!)
        headPivot.rotation.z = 0.42 + Math.PI / 6;
        lampRoot.updateMatrixWorld(true);
      }

      // Locate exact glowing bulb center (Sphere020_05, NOT Sphere020_Ceramic_0!) for SpotLight origin
      let bulbWorldPos = null;
      let ceramicFallbackPos = null;
      lampRoot.traverse((child) => {
        if (child.isMesh) {
          const isShadeOrBulb = /cylinder005|sphere020|bulb|ceramic/i.test(child.name);
          child.castShadow = !isShadeOrBulb;
          child.receiveShadow = false;
        }
        if (child.isMesh && /sphere020_05/i.test(child.name)) {
          const b = new THREE.Box3().setFromObject(child);
          if (!b.isEmpty()) {
            bulbWorldPos = b.getCenter(new THREE.Vector3());
          }
          if (child.material) {
            const bm = child.material.clone();
            bm.emissive = new THREE.Color(0xffdcb0);
            bm.emissiveIntensity = 1.85;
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

      // Soft Contact Shadow under Lamp Base
      addContactShadow(
        scene,
        lampFinalCenter.x - lampFinalSize.x * 0.12,
        deskTopY + 0.0018,
        lampFinalCenter.z,
        Math.max(0.28, lampFinalSize.x * 0.58),
        Math.max(0.28, lampFinalSize.z * 0.58),
        0.52
      );

      // Compute MacBook keyboard & trackpad center target (sloping right-forward from bulb to C-surface/desk junction)
      const lampTargetPos = new THREE.Vector3(
        state.macCenter.x + state.macSize.x * 0.08,
        deskTopY + 0.012,
        macFinalBox.max.z - state.macSize.z * 0.28
      );

      // Nudge SpotLight slightly forward from bulb center into the emitting mouth of the shade
      const bulbToTargetDir = new THREE.Vector3().subVectors(lampTargetPos, bulbWorldPos).normalize();
      const spotOrigin = bulbWorldPos.clone().addScaledVector(bulbToTargetDir, 0.032);

      // Physically tuned neutral-warm SpotLight (penumbra 0.88, decay 2, clean #fff8ee, soft shadow casting)
      const lampSpot = new THREE.SpotLight(0xfff8ee, 0.0, 6.5, Math.PI / 3.6, 0.88, 2);
      lampSpot.position.copy(spotOrigin);
      lampSpot.target.position.copy(lampTargetPos);
      lampSpot.castShadow = true;
      lampSpot.shadow.mapSize.set(1024, 1024);
      lampSpot.shadow.camera.near = 0.08;
      lampSpot.shadow.camera.far = 6.0;
      lampSpot.shadow.bias = -0.0004;
      lampSpot.shadow.normalBias = 0.015;
      lampSpot.shadow.radius = 4;
      scene.add(lampSpot);
      scene.add(lampSpot.target);
      state.lampSpot = lampSpot;

      // Responsive Hero Camera Framing based on viewport aspect (Desktop / Tablet / Mobile Portrait)
      function applyResponsiveFraming(snapCamera) {
        const aspect = window.innerWidth / Math.max(1, window.innerHeight);
        let fov = 36;
        let distScale = 1.0;
        let elev = 0.24;
        let targetXOff = -0.10;
        let horizOff = -0.24;

        if (aspect < 1.0) {
          // Mobile portrait: widen FOV (56°), center target & pull back further so MacBook + lamp never clip on right!
          fov = 56;
          distScale = clamp(1.75 * (0.74 / Math.max(0.36, aspect)), 1.85, 2.85);
          elev = 0.32;
          targetXOff = -0.06;
          horizOff = -0.10;
        } else if (aspect < 1.5) {
          // Narrow desktop / tablet landscape
          fov = 42;
          distScale = 1.24;
          elev = 0.26;
          targetXOff = -0.12;
          horizOff = -0.20;
        }

        camera.fov = fov;
        camera.aspect = aspect;
        camera.updateProjectionMatrix();

        HERO_TARGET.set(state.macCenter.x + targetXOff, state.macCenter.y + 0.02, state.macCenter.z);
        const dist = Math.max(1.55, state.macSize.x * 2.55) * distScale;
        HERO_CAM_POS.set(
          HERO_TARGET.x + dist * horizOff,
          HERO_TARGET.y + dist * elev,
          HERO_TARGET.z + dist * 0.94
        );
        INTRO_CAM_POS.set(
          HERO_TARGET.x + dist * (horizOff - 0.16),
          HERO_TARGET.y + dist * (elev + 0.12),
          HERO_TARGET.z + dist * 1.32
        );

        controls.minDistance = state.macSize.x * 0.72;
        controls.maxDistance = deskWidth * 3.2;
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

      // Pre-warm shaders & upload GPU textures silently while canvas is still opacity: 0 (eliminates first-frame pop!)
      renderer.render(scene, camera);

      state.ready = true;
      state.fadeInDone = false;
      state.animStartTime = 0; // Anchored cleanly to first post-prewarm RAF `now` timestamp!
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

  /* ---------- Exact Mathematical Screen-Fill Dive-In Pose (True Triangle Normal — Zero Trapezoid Skew!) ---------- */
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

    // 1. Compute TRUE geometric face normal directly from world-space vertices (macbook.glb screen is tilted inside local space!)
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

    // 2. Compute true world centroid of the screen mesh
    const center = new THREE.Vector3();
    const tmpV = new THREE.Vector3();
    for (let i = 0; i < posAttr.count; i++) {
      tmpV.fromBufferAttribute(posAttr, i).applyMatrix4(matW);
      center.add(tmpV);
    }
    center.divideScalar(Math.max(1, posAttr.count));

    // Ensure normal strictly points outward toward front camera side
    const toFront = new THREE.Vector3(0, 0, 1);
    const worldQuat = new THREE.Quaternion();
    state.screenMesh.getWorldQuaternion(worldQuat);
    const toCam = camera.position.clone().sub(center);
    if (nAvg.lengthSq() < 0.01) nAvg.copy(toFront);
    if (nAvg.dot(toCam) < 0) nAvg.negate();
    nAvg.normalize();

    // 3. Build exact orthonormal screen basis (right, up, normal) aligned to MacBook's horizontal top edge!
    const worldUpRef = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(worldUpRef, nAvg).normalize();
    const up = new THREE.Vector3().crossVectors(nAvg, right).normalize();

    // 4. Project every vertex onto (right, up) to get the EXACT true tilted screen width & height (NOT padded AABB!)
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
    // Re-center precisely on the projected rectangle midpoint
    center.addScaledVector(right, (minX + maxX) * 0.5);
    center.addScaledVector(up, (minY + maxY) * 0.5);

    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const tanHalf = Math.tan(fovRad * 0.5);
    const distV = (screenHeight * 0.5) / tanHalf;
    const distH = (screenWidth * 0.5) / (tanHalf * Math.max(0.4, aspect));
    // Exact 100% viewport fill (Math.min) so BOTH height & width cover the window with zero black/bezel bars
    // and top/bottom navbar rows align symmetrically with the real 100vh HTML #coverHero!
    const distance = Math.min(distV, distH);

    return {
      target: center,
      pos: center.clone().addScaledVector(nAvg, distance),
      up,
      screenAspect,
    };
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
    // Immediately disable OrbitControls & stop damping momentum
    controls.enabled = false;
    window.scrollTo(0, 0);

    // Ensure canvas fade-in completes cleanly if double-clicked very early
    canvas.style.opacity = "1";
    canvas.style.transform = "scale(1) translateZ(0)";
    overlay.style.opacity = "1";
    scene.environmentIntensity = ENV_TARGET;
    ambientLight.intensity = AMBIENT_TARGET;
    rimLight.intensity = RIM_TARGET;
    frontFill.intensity = FILL_TARGET;
    if (state.lampSpot) state.lampSpot.intensity = LAMP_TARGET;

    state.savedPos.copy(camera.position);
    state.savedTarget.copy(controls.target);
    state.savedUp.copy(camera.up);
    state.enterScreenStartScalar = state.screenMat ? state.screenMat.color.r : 1;

    // If user double-clicked mid-opening, measure the TRUE open-lid dive pose once, then animate lid open smoothly during push!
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

    // Prepare HTML layer hidden at EXACT 1:1 scale (transform: none) behind overlay so zero snap occurs on swap!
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
    state.transStartTime = 0; // Anchored to first RAF `now` timestamp for zero frame-1 jump!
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

    // Ensure 3D screen color matches HTML cover 1:1 (zero flash/glare)
    if (state.screenMat) {
      state.screenMat.color.setRGB(1, 1, 1);
    }

    // Align 3D camera EXACTLY to screen portal pose (zero jump!)
    const dive = getScreenDivePose();
    state.exitStartPos.copy(dive.pos);
    state.exitStartTarget.copy(dive.target);
    state.savedUp.copy(dive.up);
    camera.position.copy(dive.pos);
    controls.target.copy(dive.target);
    camera.up.copy(dive.up);
    camera.lookAt(dive.target);

    // Pre-render this exact full-screen portal frame BEFORE revealing overlay (true 0ms hard swap, zero dark frame!)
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
    state.transStartTime = 0; // Anchored to first RAF `now`
    state.crossfadeTriggered = false;
  }

  overlay.addEventListener("dblclick", (e) => {
    if (e.target.closest("#studioReplayBtn")) return;
    triggerEnterWebsite();
  });
  if (enterBtn) enterBtn.addEventListener("click", triggerEnterWebsite);

  // Immediately hand camera control to the user on their very first left-click drag or wheel scroll
  // (capture phase guarantees OrbitControls sees enabled=true on that exact same click — zero dead drag!)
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

  /* ---------- Render Loop (0ms Frame-Exact Hard Swap — Zero Dark Dip, Zero Ghosting!) ---------- */
  const FADE_IN_DUR_S = 8.00;  // Smooth 8.0s serene emergence out of pure #0a0c10
  const ENTER_PUSH_MS = 850;   // Focused clean push while HTML stays 100% hidden
  const EXIT_PULLBACK_MS = 800; // Smooth 0.8s easeOutCubic pullback from exact screen pose

  function animate(now) {
    requestAnimationFrame(animate);
    if (state.mode === "website") return;

    if (state.ready && state.mode === "studio" && !state.introCompleted) {
      if (state.animStartTime === 0) state.animStartTime = now;
      const elapsedS = Math.max(0, (now - state.animStartTime) / 1000);

      // 1. Slow 5.0s cinematic fade-in from pure #0a0c10 (zero harsh pop-in!)
      const fadeT = easeOutCubic(clamp(elapsedS / FADE_IN_DUR_S, 0, 1));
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

      // 2. Slow cinematic camera dolly-in & lid opening (0.5s pause -> 4.0s easeOutCubic)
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

      // 3. Smooth fade-in of MacBook screen from pure black -> exact 1:1 cover once lid passes ~20% open
      const wakeT = lidEase < 0.2 ? 0.0 : easeOutCubic(clamp((lidEase - 0.2) / 0.8, 0, 1));
      if (state.screenMat) {
        state.screenMat.color.setScalar(wakeT);
      }
      if (state.lampSpot) {
        state.lampSpot.intensity = easeOutCubic(clamp(elapsedS / 6.8, 0, 1)) * LAMP_TARGET;
      }

      // Unlock OrbitControls right when camera & lid finish (4.5s), don't leave a 3.5s dead zone waiting for fadeInDone (8.0s)!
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
      // Mirror curve of exit's easeOutCubic: accelerates smoothly into the glass so the 0ms swap feels effortless!
      const ep = easeInCubic(p);
      const dive = state.enterDivePose;

      // Keep HTML strictly hidden (opacity: 0) & 3D 100% solid throughout the entire push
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

      if (p < 1) {
        overlay.style.opacity = "1";
        canvas.style.opacity = "1";
        canvas.style.transform = "scale(1) translateZ(0)";
        if (mainEl) mainEl.style.opacity = "0";
        if (navEl) navEl.style.opacity = "0";
      } else {
        // EXACT p === 1.0 FRAME: Instant 0ms hard swap — zero dark dip, zero ghosting!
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
      // 0ms reverse hard swap already happened in triggerExitToStudio(); smoothly pull back over 0.8s easeOutCubic!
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

      if (pullT >= 1) {
        state.mode = "studio";
        camera.up.set(0, 1, 0);
        overlay.classList.remove("is-exiting");
        clearPortalInlineStyles();
        canvas.style.opacity = "1";
        canvas.style.transform = "scale(1) translateZ(0)";
        controls.enabled = true;
      }
    } else if (controls.enabled) {
      controls.update();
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
