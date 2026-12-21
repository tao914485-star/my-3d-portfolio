/* ==========================================================================
   LI TAO PORTFOLIO — PDF AURORA MOUSE-FOLLOW ENGINE & YEAR-TIMELINE GALLERY
   ========================================================================== */
(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA || { designer: {}, summary: {}, works: [] };
  const ALL_WORKS = Array.isArray(DATA.works) ? DATA.works : [];
  const PAGE_SIZE = 44;

  const state = {
    era: "all",
    year: "all",
    category: "all",
    industry: "all",
    query: "",
    layout: "flat", // 'grouped' | 'flat' (default flat masonry under 全部十年履历)
    filtered: [],
    renderedCount: 0,
    lbList: [],
    lbIndex: 0,
    lbMode: "fit-width",
    autoScrolling: false,
    autoScrollRaf: null,
  };

  const el = {
    siteNav: document.getElementById("siteNav"),
    navTotalCount: document.getElementById("navTotalCount"),
    statTotalWorks: document.getElementById("statTotalWorks"),
    pillarCntPatch: document.getElementById("pillarCntPatch"),
    pillarCntReport: document.getElementById("pillarCntReport"),
    pillarCntAnniv: document.getElementById("pillarCntAnniv"),
    pillarCntBrand: document.getElementById("pillarCntBrand"),

    heroRandomBtn: document.getElementById("heroRandomBtn"),
    eraTabs: document.getElementById("eraTabs"),
    yearPills: document.getElementById("yearPills"),
    categoryTabs: document.getElementById("categoryTabs"),
    industryChips: document.getElementById("industryChips"),
    searchInput: document.getElementById("searchInput"),
    searchClearBtn: document.getElementById("searchClearBtn"),

    filteredCount: document.getElementById("filteredCount"),
    modeYearGroupedBtn: document.getElementById("modeYearGroupedBtn"),
    modeFlatMasonryBtn: document.getElementById("modeFlatMasonryBtn"),
    galleryHost: document.getElementById("galleryHost"),
    emptyState: document.getElementById("emptyState"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    loadMoreZone: document.getElementById("loadMoreZone"),
    loadMoreBtn: document.getElementById("loadMoreBtn"),
    shownCountText: document.getElementById("shownCountText"),
    totalFilteredText: document.getElementById("totalFilteredText"),

    // Lightbox
    lightbox: document.getElementById("lightbox"),
    lightboxBackdrop: document.getElementById("lightboxBackdrop"),
    lightboxProgressBar: document.getElementById("lightboxProgressBar"),
    lightboxStage: document.getElementById("lightboxStage"),
    lbCarouselWings: document.getElementById("lbCarouselWings"),
    lbImage: document.getElementById("lbImage"),
    lbYearPill: document.getElementById("lbYearPill"),
    lbCategory: document.getElementById("lbCategory"),
    lbTitle: document.getElementById("lbTitle"),
    lbDims: document.getElementById("lbDims"),
    lbTags: document.getElementById("lbTags"),
    lbCounter: document.getElementById("lbCounter"),
    lbModeFitScreen: document.getElementById("lbModeFitScreen"),
    lbModeFitWidth: document.getElementById("lbModeFitWidth"),
    lbModeZoom: document.getElementById("lbModeZoom"),
    lbAutoScrollBtn: document.getElementById("lbAutoScrollBtn"),
    lbCloseBtn: document.getElementById("lbCloseBtn"),
    lbPrevBtn: document.getElementById("lbPrevBtn"),
    lbNextBtn: document.getElementById("lbNextBtn"),

    // Contact & QR
    qrModal: document.getElementById("qrModal"),
    qrModalBackdrop: document.getElementById("qrModalBackdrop"),
    openQrModalBtn: document.getElementById("openQrModalBtn"),
    closeQrModalBtn: document.getElementById("closeQrModalBtn"),
    modalCopyBtn: document.getElementById("modalCopyBtn"),
    footerCopyBtn: document.getElementById("footerCopyBtn"),
    backToTopBtn: document.getElementById("backToTopBtn"),
  };

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ==========================================================================
     1. PDF COVER INTERACTIVE MOUSE & FLUID GRADIENT FOLLOW ENGINE
     ========================================================================== */
  function attachAuroraInteractive(sectionId, canvasId, spotlightId, ringId, enableParallax) {
    const section = document.getElementById(sectionId);
    const canvas = document.getElementById(canvasId);
    const spotlight = spotlightId ? document.getElementById(spotlightId) : null;
    const ring = ringId ? document.getElementById(ringId) : null;
    if (!section || !canvas) return;

    const ctx = canvas.getContext("2d");
    const parallaxNodes = enableParallax
      ? Array.from(section.querySelectorAll("[data-parallax]"))
      : [];

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isVisible = true;
    let pointerInside = false;

    // Normalized pointer (0..1), defaults to graceful off-center resting point
    const mouse = { x: 0.36, y: 0.56, px: 0, py: 0 };
    // 3 spring-lagged gradient orbs following mouse at different inertias + 1 cursor ring tracker
    const trail1 = { x: 0.36, y: 0.56 };
    const trail2 = { x: 0.36, y: 0.56 };
    const trail3 = { x: 0.36, y: 0.56 };
    const ringPos = { x: -100, y: -100 };
    const paraPos = { x: 0, y: 0 };

    function resize() {
      const rect = section.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(320, rect.height);
      // Render fluid gradient at 0.5x scale for naturally ultra-silky Gaussian softness & blazing 60fps
      const scale = 0.5 * dpr;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      if (!pointerInside) {
        mouse.px = width * 0.36;
        mouse.py = height * 0.56;
      }
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });

    section.addEventListener(
      "pointermove",
      (e) => {
        const rect = section.getBoundingClientRect();
        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;
        mouse.px = lx;
        mouse.py = ly;
        mouse.x = Math.max(0, Math.min(1, lx / rect.width));
        mouse.y = Math.max(0, Math.min(1, ly / rect.height));
        pointerInside = true;

        if (spotlight) {
          spotlight.style.setProperty("--mx", `${lx.toFixed(1)}px`);
          spotlight.style.setProperty("--my", `${ly.toFixed(1)}px`);
        }
        if (ring) {
          ring.classList.add("active");
          const overInteractive = !!e.target.closest("a, button, h1");
          ring.classList.toggle("hovering", overInteractive);
        }
      },
      { passive: true }
    );

    section.addEventListener("pointerleave", () => {
      pointerInside = false;
      if (ring) ring.classList.remove("active", "hovering");
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0].isIntersecting;
        },
        { threshold: 0.02 }
      );
      io.observe(section);
    }

    function drawOrb(cx, cy, radius, r, g, b, alpha) {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
      grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.48).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    let t = Math.random() * 100;
    let lastNow = performance.now();
    function tick(now) {
      requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, ((now || performance.now()) - lastNow) / 1000));
      lastNow = now || performance.now();
      if (!isVisible || !width || !height) return;
      // Pause heavy 2D aurora gradients while hidden behind the opaque 3D studio overlay
      if (document.body.classList.contains("in-3d-studio") && !document.body.classList.contains("is-portfolio-revealing")) return;

      t += dt * 0.72;

      // Idle gentle autonomous drift when mouse is outside
      const targetX = pointerInside ? mouse.x : 0.34 + Math.sin(t * 0.7) * 0.16;
      const targetY = pointerInside ? mouse.y : 0.58 + Math.cos(t * 0.55) * 0.14;

      // Frame-rate-independent exponential easeOutExpo damping
      const k1 = 1 - Math.exp(-dt * 7.5);
      const k2 = 1 - Math.exp(-dt * 3.8);
      const k3 = 1 - Math.exp(-dt * 1.85);
      trail1.x += (targetX - trail1.x) * k1;
      trail1.y += (targetY - trail1.y) * k1;
      trail2.x += (targetX - trail2.x) * k2;
      trail2.y += (targetY - trail2.y) * k2;
      trail3.x += (targetX - trail3.x) * k3;
      trail3.y += (targetY - trail3.y) * k3;

      // Clear to deep obsidian black (#040407) matching PDF cover center
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#040407";
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = "screen";
      const diag = Math.hypot(width, height);

      // --- A. Iconic PDF Cover Perimeter Aurora Spectrum (Breathing) ---
      // 1. Top-Left & Left Deep Indigo / Royal Blue
      drawOrb(
        width * (0.06 + Math.sin(t * 0.5) * 0.03),
        height * (0.18 + Math.cos(t * 0.4) * 0.04),
        diag * 0.44,
        38,
        45,
        175,
        0.66
      );
      // 2. Bottom-Left Luminous Emerald / Viridian Green
      drawOrb(
        width * (0.2 + Math.cos(t * 0.45) * 0.04),
        height * (0.95 + Math.sin(t * 0.55) * 0.03),
        diag * 0.42,
        24,
        162,
        96,
        0.64
      );
      // 3. Top-Center-Right Golden Olive Glow
      drawOrb(
        width * (0.62 + Math.sin(t * 0.38) * 0.04),
        height * (0.04 + Math.cos(t * 0.5) * 0.03),
        diag * 0.38,
        152,
        122,
        28,
        0.52
      );
      // 4. Bottom-Center-Right Warm Amber Ochre
      drawOrb(
        width * (0.64 + Math.cos(t * 0.42) * 0.04),
        height * (0.96 + Math.sin(t * 0.48) * 0.03),
        diag * 0.4,
        166,
        104,
        24,
        0.56
      );
      // 5. Right Edge Deep Crimson / Burnt Sienna
      drawOrb(
        width * (0.96 + Math.sin(t * 0.46) * 0.02),
        height * (0.52 + Math.cos(t * 0.36) * 0.05),
        diag * 0.44,
        134,
        28,
        14,
        0.64
      );

      // --- B. Interactive Mouse-Following 3-Orb Prismatic Fluid Wake ---
      const boost = pointerInside ? 1.0 : 0.45;
      // Slow warm amber-crimson wake
      drawOrb(
        trail3.x * width,
        trail3.y * height,
        diag * 0.3,
        215,
        125,
        28,
        0.34 * boost
      );
      // Medium electric indigo-blue ribbon
      drawOrb(
        trail2.x * width,
        trail2.y * height,
        diag * 0.25,
        68,
        86,
        245,
        0.4 * boost
      );
      // Fast emerald-gold cursor core
      drawOrb(
        trail1.x * width,
        trail1.y * height,
        diag * 0.19,
        42,
        208,
        132,
        0.42 * boost
      );

      // Soft dark vignette in the inner center so cover headline maintains high-contrast PDF depth
      ctx.globalCompositeOperation = "source-over";
      const centerMask = ctx.createRadialGradient(
        width * 0.46,
        height * 0.48,
        diag * 0.04,
        width * 0.46,
        height * 0.48,
        diag * 0.48
      );
      centerMask.addColorStop(0, "rgba(4, 4, 7, 0.56)");
      centerMask.addColorStop(0.65, "rgba(4, 4, 7, 0.22)");
      centerMask.addColorStop(1, "rgba(4, 4, 7, 0)");
      ctx.fillStyle = centerMask;
      ctx.fillRect(0, 0, width, height);

      // Update magnetic cursor ring & subtle 3D typography parallax with exponential easing
      if (ring && pointerInside) {
        const kr = 1 - Math.exp(-dt * 14.0);
        ringPos.x += (mouse.px - ringPos.x) * kr;
        ringPos.y += (mouse.py - ringPos.y) * kr;
        ring.style.transform = `translate3d(${ringPos.x.toFixed(1)}px, ${ringPos.y.toFixed(1)}px, 0)`;
      }

      if (parallaxNodes.length) {
        const nx = pointerInside ? (mouse.x - 0.5) * 2 : 0;
        const ny = pointerInside ? (mouse.y - 0.5) * 2 : 0;
        const kp = 1 - Math.exp(-dt * 5.2);
        paraPos.x += (nx - paraPos.x) * kp;
        paraPos.y += (ny - paraPos.y) * kp;
        for (let i = 0; i < parallaxNodes.length; i++) {
          const node = parallaxNodes[i];
          const depth = parseFloat(node.dataset.parallax || "0.5");
          const tx = (paraPos.x * 14 * depth).toFixed(2);
          const ty = (paraPos.y * 10 * depth).toFixed(2);
          node.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        }
      }
    }

    requestAnimationFrame(tick);
  }

  /* ==========================================================================
     2. INITIALIZE SUMMARY COUNTS, YEAR PILLS & INDUSTRY CHIPS
     ========================================================================== */
  function initCountsAndControls() {
    const total = ALL_WORKS.length;
    const featuredCnt = ALL_WORKS.filter((w) => w.featured).length;
    const byCat = {};
    const byInd = {};
    ALL_WORKS.forEach((w) => {
      byCat[w.category] = (byCat[w.category] || 0) + 1;
      byInd[w.industry] = (byInd[w.industry] || 0) + 1;
    });

    if (el.navTotalCount) el.navTotalCount.textContent = total;
    if (el.statTotalWorks) el.statTotalWorks.textContent = total;

    const setTxt = (id, v) => {
      const n = document.getElementById(id);
      if (n) n.textContent = v;
    };
    setTxt("cntFeatured", featuredCnt);
    setTxt("cntAll", total);
    setTxt("cntAnniversary", byCat.anniversary || 0);
    setTxt("cntPoster", byCat.poster || 0);
    setTxt("cntReport", byCat.report || 0);
    setTxt("cntPatch", byCat.patch || 0);
    setTxt("cntBrandCase", byCat.brand_case || 0);

    if (el.pillarCntPatch) el.pillarCntPatch.textContent = `${byCat.patch || 0} 张单图 →`;
    if (el.pillarCntReport) el.pillarCntReport.textContent = `${(byCat.report || 0) + (byCat.poster || 0)} 张单图 →`;
    if (el.pillarCntAnniv) el.pillarCntAnniv.textContent = `${byCat.anniversary || 0} 张单图 →`;
    if (el.pillarCntBrand) el.pillarCntBrand.textContent = `${byCat.brand_case || 0} 张单图 →`;

    renderYearPills();
    renderIndustryChips(byInd, total);
  }

  function renderYearPills() {
    if (!el.yearPills) return;
    // Filter years belonging to currently selected Era so timeline hierarchy feels natural
    const scopeWorks =
      state.era === "all" ? ALL_WORKS : ALL_WORKS.filter((w) => w.era === state.era);
    const yrCounts = {};
    scopeWorks.forEach((w) => {
      yrCounts[w.year] = (yrCounts[w.year] || 0) + 1;
    });
    const sortedYears = Object.keys(yrCounts).sort((a, b) => Number(b) - Number(a));

    let html = `<button type="button" class="year-pill ${state.year === "all" ? "active" : ""}" data-year="all">全部年份 <em>${scopeWorks.length}</em></button>`;
    sortedYears.forEach((yr) => {
      const act = state.year === yr ? "active" : "";
      html += `<button type="button" class="year-pill ${act}" data-year="${escapeHtml(yr)}">${escapeHtml(yr)}年 <em>${yrCounts[yr]}</em></button>`;
    });
    el.yearPills.innerHTML = html;
  }

  function renderIndustryChips(byInd, total) {
    if (!el.industryChips) return;
    const order = [
      "主号与大促专场",
      "美妆个护",
      "家居生活",
      "美食与健康快消",
      "品牌全案与空间",
      "轻奢珠宝",
      "服饰穿搭",
      "数码潮玩与萌宠",
      "亲子母婴",
      "运动户外",
    ].filter((k) => byInd[k]);

    let html = `<button type="button" class="ind-chip active" data-ind="all">全部赛道 (${total})</button>`;
    order.forEach((ind) => {
      html += `<button type="button" class="ind-chip" data-ind="${escapeHtml(ind)}">${escapeHtml(ind)} (${byInd[ind]})</button>`;
    });
    el.industryChips.innerHTML = html;
  }

  /* ==========================================================================
     3. CHRONOLOGICAL & MULTI-DIMENSIONAL GALLERY RENDERER
     ========================================================================== */
  function setActiveInGroup(container, selector, matchAttr, val) {
    if (!container) return;
    container.querySelectorAll(selector).forEach((btn) => {
      btn.classList.toggle("active", btn.dataset[matchAttr] === val);
    });
  }

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function applyFilters() {
    const q = state.query.trim().toLowerCase();

    state.filtered = ALL_WORKS.filter((item) => {
      if (state.era !== "all" && item.era !== state.era) return false;
      if (state.year !== "all" && item.year !== state.year) return false;

      if (state.category !== "all") {
        if (item.category !== state.category) return false;
      }

      if (state.industry !== "all" && item.industry !== state.industry) return false;

      if (q) {
        const hay = `${item.title} ${item.brand} ${item.year} ${item.eraLabel} ${item.industry} ${item.categoryLabel} ${item.date}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Randomize display order on every load and every tab/category/era switch!
    shuffleArray(state.filtered);

    state.renderedCount = 0;
    if (el.galleryHost) el.galleryHost.innerHTML = "";

    const total = state.filtered.length;
    if (el.filteredCount) el.filteredCount.textContent = total;
    if (el.totalFilteredText) el.totalFilteredText.textContent = total;

    if (total === 0) {
      if (el.emptyState) el.emptyState.hidden = false;
      if (el.loadMoreZone) el.loadMoreZone.hidden = true;
      return;
    }

    if (el.emptyState) el.emptyState.hidden = true;
    renderNextBatch();
  }

  function cardHtml(item) {
    const badgesHtml = item.isLong
      ? `<div class="work-card__badges"><span class="card-long-tag">长图 1:${item.origRatio.toFixed(1)}</span></div>`
      : "";
    return `
      <article class="work-card" data-work-id="${escapeHtml(item.id)}" tabindex="0" role="button" aria-label="查看 ${escapeHtml(item.year)}年作品：${escapeHtml(item.title)}">
        <div class="work-card__media">
          <img
            src="./${escapeHtml(item.thumb)}"
            alt="${escapeHtml(item.title)}"
            width="${item.thumbW}"
            height="${item.thumbH}"
            loading="lazy"
            decoding="async"
          />
          ${badgesHtml}
        </div>
        <div class="work-card__info">
          <h3 class="work-card__title">${escapeHtml(item.title)}</h3>
          <div class="work-card__meta">
            <span>${escapeHtml(item.categoryLabel)}</span>
            <span>${escapeHtml(item.date)}</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderNextBatch() {
    if (!el.galleryHost) return;
    const total = state.filtered.length;
    if (state.renderedCount >= total) {
      if (el.loadMoreZone) el.loadMoreZone.hidden = true;
      return;
    }

    const slice = state.filtered.slice(state.renderedCount, state.renderedCount + PAGE_SIZE);

    // Always render every filtered result as continuous flat masonry (no year section headers)
    let masonry = el.galleryHost.querySelector(".works-masonry--flat");
    if (!masonry) {
      masonry = document.createElement("div");
      masonry.className = "works-masonry works-masonry--flat";
      el.galleryHost.appendChild(masonry);
    }
    masonry.insertAdjacentHTML("beforeend", slice.map(cardHtml).join(""));

    state.renderedCount += slice.length;
    if (el.shownCountText) el.shownCountText.textContent = state.renderedCount;
    if (el.loadMoreZone) {
      el.loadMoreZone.hidden = state.renderedCount >= total;
    }
  }

  /* ==========================================================================
     4. LIGHTBOX & 3+3 CASCADING BLURRED POSTER CAROUSEL
     ========================================================================== */
  const wingNodeMap = new Map();

  function clearCarouselWings() {
    wingNodeMap.clear();
    if (el.lbCarouselWings) el.lbCarouselWings.innerHTML = "";
  }

  function updateCarouselWings(delta) {
    if (!el.lbCarouselWings) return;
    const N = state.lbList.length;
    if (N < 2) {
      clearCarouselWings();
      return;
    }

    // Build desired slot mapping [-3, -2, -1, 0, +1, +2, +3] -> unique list index
    const activeSlots = new Map();
    const slotOrder = [0, -1, 1, -2, 2, -3, 3];
    for (let i = 0; i < slotOrder.length; i++) {
      const sl = slotOrder[i];
      if (Math.abs(sl) >= N) continue;
      const wIdx = ((state.lbIndex + sl) % N + N) % N;
      if (!activeSlots.has(wIdx)) {
        activeSlots.set(wIdx, sl);
      }
    }

    // Slide out & remove cards that left the [-3..+3] window
    wingNodeMap.forEach((node, wIdx) => {
      if (!activeSlots.has(wIdx)) {
        wingNodeMap.delete(wIdx);
        node.dataset.slot = delta < 0 ? "4" : delta > 0 ? "-4" : "4";
        setTimeout(() => {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 660);
      }
    });

    // Update existing cards & mount incoming outer cards with directional entry
    activeSlots.forEach((slot, wIdx) => {
      const item = state.lbList[wIdx];
      if (!item) return;
      let node = wingNodeMap.get(wIdx);
      if (node) {
        node.dataset.slot = String(slot);
      } else {
        node = document.createElement("div");
        node.className = "lb-wing-card";
        node.dataset.widx = String(wIdx);
        const startSlot =
          delta < 0 ? "-4" : delta > 0 ? "4" : String(slot);
        node.dataset.slot = startSlot;
        node.title = item.title;
        node.innerHTML = `<img src="./${escapeHtml(item.thumb)}" data-hd="./${escapeHtml(item.hd)}" alt="${escapeHtml(item.title)}" />`;
        // Upgrade preview image to crisp HD once loaded
        const imgEl = node.querySelector("img");
        const hdPre = new Image();
        hdPre.onload = () => {
          if (imgEl) imgEl.src = hdPre.src;
        };
        hdPre.src = `./${item.hd}`;

        el.lbCarouselWings.appendChild(node);
        wingNodeMap.set(wIdx, node);

        if (startSlot !== String(slot)) {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              node.dataset.slot = String(slot);
            });
          });
        }
      }
    });
  }

  function openLightboxById(workId, listOverride, opts) {
    const list = Array.isArray(listOverride) && listOverride.length ? listOverride : state.filtered;
    let idx = list.findIndex((w) => w.id === workId);
    if (idx === -1) {
      state.lbList = ALL_WORKS;
      idx = ALL_WORKS.findIndex((w) => w.id === workId);
    } else {
      state.lbList = list;
    }
    if (idx === -1) return;

    clearCarouselWings();
    state.lbIndex = idx;
    el.lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    renderLightboxItem(0, opts);
  }

  function closeLightbox() {
    stopAutoScroll();
    clearCarouselWings();
    el.lightbox.hidden = true;
    el.lbImage.src = "";
    el.lbImage.classList.remove("slide-from-left", "slide-from-right");
    document.body.style.overflow = "";
  }

  function setLightboxMode(mode) {
    if (mode === "fit-screen") {
      stopAutoScroll();
      el.lightboxStage.scrollTop = 0;
      el.lightboxStage.scrollLeft = 0;
    }
    state.lbMode = mode;
    el.lightboxStage.classList.remove("mode-fit-screen", "mode-fit-width", "mode-zoom");
    el.lightboxStage.classList.add(`mode-${mode}`);
    if (el.lbCarouselWings) {
      el.lbCarouselWings.classList.toggle("wings-wide", mode !== "fit-screen");
    }
    el.lbModeFitScreen.classList.toggle("active", mode === "fit-screen");
    el.lbModeFitWidth.classList.toggle("active", mode === "fit-width");
    el.lbModeZoom.classList.toggle("active", mode === "zoom");
    updateReadingProgress();
  }

  function renderLightboxItem(delta, opts) {
    stopAutoScroll();
    const item = state.lbList[state.lbIndex];
    if (!item) return;

    const preferFitScreen = opts && opts.preferFitScreen;
    if (preferFitScreen) {
      setLightboxMode("fit-screen");
      el.lbAutoScrollBtn.hidden = !item.isLong;
    } else if (item.isLong) {
      setLightboxMode("fit-width");
      el.lbAutoScrollBtn.hidden = false;
    } else {
      setLightboxMode("fit-screen");
      el.lbAutoScrollBtn.hidden = true;
    }

    el.lightboxStage.scrollTop = 0;
    el.lightboxStage.scrollLeft = 0;
    updateReadingProgress();

    // Directional slide animation on center active poster
    el.lbImage.classList.remove("slide-from-left", "slide-from-right");
    if (delta < 0) {
      void el.lbImage.offsetWidth;
      el.lbImage.classList.add("slide-from-left");
    } else if (delta > 0) {
      void el.lbImage.offsetWidth;
      el.lbImage.classList.add("slide-from-right");
    }

    el.lbImage.onerror = () => {
      if (el.lbImage.dataset.fallbackApplied === "1") return;
      if (item.thumb) {
        el.lbImage.dataset.fallbackApplied = "1";
        el.lbImage.src = `./${item.thumb}`;
      }
    };
    el.lbImage.dataset.fallbackApplied = "0";
    el.lbImage.src = `./${item.hd}`;
    el.lbImage.alt = item.title;
    el.lbYearPill.textContent = `${item.year}年`;
    el.lbCategory.textContent = item.categoryLabel;
    el.lbTitle.textContent = item.title;

    const longTxt = item.isLong ? ` · 长图 1:${item.origRatio.toFixed(1)}` : "";
    el.lbDims.textContent = `${item.origW} × ${item.origH} px${longTxt}`;

    el.lbTags.innerHTML = [item.eraLabel, item.industry, item.brand]
      .filter((v, i, a) => v && a.indexOf(v) === i)
      .map((t) => `<span>${escapeHtml(t)}</span>`)
      .join("");

    el.lbCounter.textContent = `${state.lbIndex + 1} / ${state.lbList.length}`;

    updateCarouselWings(delta || 0);
  }

  function stepLightbox(delta) {
    if (!state.lbList.length || !delta) return;
    const N = state.lbList.length;
    state.lbIndex = ((state.lbIndex + delta) % N + N) % N;
    // Keep fit-screen if user was already browsing in fit-screen coverflow mode!
    const keepFit = state.lbMode === "fit-screen";
    renderLightboxItem(delta, { preferFitScreen: keepFit });
  }

  function updateReadingProgress() {
    const st = el.lightboxStage;
    const maxScroll = st.scrollHeight - st.clientHeight;
    const pct = maxScroll > 10 ? Math.min(100, Math.round((st.scrollTop / maxScroll) * 100)) : 100;
    if (el.lightboxProgressBar) el.lightboxProgressBar.style.width = `${pct}%`;
  }

  function toggleAutoScroll() {
    if (state.autoScrolling) {
      stopAutoScroll();
      return;
    }
    state.autoScrolling = true;
    el.lbAutoScrollBtn.textContent = "⏸ 暂停巡航";
    el.lbAutoScrollBtn.classList.add("active");
    const startTs = performance.now();
    let prevTs = startTs;
    const step = (now) => {
      if (!state.autoScrolling) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;
      const st = el.lightboxStage;
      const remaining = st.scrollHeight - st.clientHeight - st.scrollTop;
      if (remaining <= 1.5) {
        stopAutoScroll();
        return;
      }
      // Smooth easeOutExpo ramp-up on start + gentle ease-out cushion near bottom (zero abrupt jerk!)
      const rampIn = 1 - Math.pow(2, -10 * Math.min(1, (now - startTs) / 650));
      const cushionOut = Math.min(1, remaining / 140);
      const speedPxPerSec = 148 * rampIn * (0.18 + 0.82 * cushionOut);
      st.scrollTop += speedPxPerSec * dt;
      state.autoScrollRaf = requestAnimationFrame(step);
    };
    state.autoScrollRaf = requestAnimationFrame(step);
  }

  function stopAutoScroll() {
    state.autoScrolling = false;
    if (state.autoScrollRaf) {
      cancelAnimationFrame(state.autoScrollRaf);
      state.autoScrollRaf = null;
    }
    if (el.lbAutoScrollBtn) {
      el.lbAutoScrollBtn.textContent = "▶ 自动巡航";
      el.lbAutoScrollBtn.classList.remove("active");
    }
  }

  /* ==========================================================================
     5. EVENT BINDINGS
     ========================================================================== */
  function unlockAllCategoryIfFeatured() {
    if (state.category === "featured") {
      state.category = "all";
      setActiveInGroup(el.categoryTabs, ".cat-tab", "cat", "all");
    }
  }

  function syncLayoutToggleUI() {
    if (el.modeYearGroupedBtn) {
      el.modeYearGroupedBtn.classList.toggle("active", state.layout === "grouped");
    }
    if (el.modeFlatMasonryBtn) {
      el.modeFlatMasonryBtn.classList.toggle("active", state.layout === "flat");
    }
  }

  function bindEvents() {
    // Era Tabs
    if (el.eraTabs) {
      el.eraTabs.addEventListener("click", (e) => {
        const btn = e.target.closest(".era-tab");
        if (!btn) return;
        state.era = btn.dataset.era;
        state.year = "all";
        if (state.era === "all") {
          state.layout = "flat";
          syncLayoutToggleUI();
        } else {
          unlockAllCategoryIfFeatured();
        }
        setActiveInGroup(el.eraTabs, ".era-tab", "era", state.era);
        renderYearPills();
        applyFilters();
      });
    }

    // Exact Year Pills
    if (el.yearPills) {
      el.yearPills.addEventListener("click", (e) => {
        const btn = e.target.closest(".year-pill");
        if (!btn) return;
        state.year = btn.dataset.year;
        if (state.year !== "all") unlockAllCategoryIfFeatured();
        setActiveInGroup(el.yearPills, ".year-pill", "year", state.year);
        applyFilters();
      });
    }

    // Category Tabs
    if (el.categoryTabs) {
      el.categoryTabs.addEventListener("click", (e) => {
        const btn = e.target.closest(".cat-tab");
        if (!btn) return;
        state.category = btn.dataset.cat;
        setActiveInGroup(el.categoryTabs, ".cat-tab", "cat", state.category);
        applyFilters();
      });
    }

    // Industry Chips
    if (el.industryChips) {
      el.industryChips.addEventListener("click", (e) => {
        const btn = e.target.closest(".ind-chip");
        if (!btn) return;
        state.industry = btn.dataset.ind;
        if (state.industry !== "all") unlockAllCategoryIfFeatured();
        setActiveInGroup(el.industryChips, ".ind-chip", "ind", state.industry);
        applyFilters();
      });
    }

    // Search Input
    if (el.searchInput) {
      el.searchInput.addEventListener("input", () => {
        state.query = el.searchInput.value;
        if (el.searchClearBtn) el.searchClearBtn.hidden = !state.query;
        if (state.query.trim()) unlockAllCategoryIfFeatured();
        applyFilters();
      });
    }
    if (el.searchClearBtn) {
      el.searchClearBtn.addEventListener("click", () => {
        el.searchInput.value = "";
        state.query = "";
        el.searchClearBtn.hidden = true;
        applyFilters();
      });
    }

    // Reset Filters
    if (el.resetFiltersBtn) {
      el.resetFiltersBtn.addEventListener("click", () => {
        state.era = "all";
        state.year = "all";
        state.category = "all";
        state.industry = "all";
        state.query = "";
        state.layout = "flat";
        syncLayoutToggleUI();
        if (el.searchInput) el.searchInput.value = "";
        if (el.searchClearBtn) el.searchClearBtn.hidden = true;
        setActiveInGroup(el.eraTabs, ".era-tab", "era", "all");
        setActiveInGroup(el.categoryTabs, ".cat-tab", "cat", "all");
        setActiveInGroup(el.industryChips, ".ind-chip", "ind", "all");
        renderYearPills();
        applyFilters();
      });
    }

    // Layout Toggle (Year-Grouped vs Flat Masonry)
    [el.modeYearGroupedBtn, el.modeFlatMasonryBtn].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener("click", () => {
        state.layout = btn.dataset.layout;
        syncLayoutToggleUI();
        applyFilters();
      });
    });

    // Density Toggle
    document.querySelectorAll(".density-group .toggle-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".density-group .toggle-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        if (el.galleryHost) el.galleryHost.dataset.cols = btn.dataset.cols;
      });
    });

    // #01-#04 Editorial Pillars -> Jump to Category
    document.querySelectorAll("[data-jump-cat]").forEach((col) => {
      col.addEventListener("click", () => {
        const cat = col.dataset.jumpCat;
        state.era = "all";
        state.year = "all";
        state.industry = "all";
        state.category = cat;
        setActiveInGroup(el.eraTabs, ".era-tab", "era", "all");
        setActiveInGroup(el.categoryTabs, ".cat-tab", "cat", cat);
        setActiveInGroup(el.industryChips, ".ind-chip", "ind", "all");
        renderYearPills();
        applyFilters();
        document.getElementById("worksSection").scrollIntoView({ behavior: "smooth" });
      });
    });

    // Resume Era Filter Links -> Jump to Era in Gallery
    document.querySelectorAll("[data-filter-era]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetEra = btn.dataset.filterEra;
        state.era = targetEra;
        state.year = "all";
        state.industry = "all";
        state.category = "all";
        setActiveInGroup(el.eraTabs, ".era-tab", "era", targetEra);
        setActiveInGroup(el.categoryTabs, ".cat-tab", "cat", "all");
        setActiveInGroup(el.industryChips, ".ind-chip", "ind", "all");
        renderYearPills();
        applyFilters();
        document.getElementById("worksSection").scrollIntoView({ behavior: "smooth" });
      });
    });

    // Gallery Card Click & Keyboard
    if (el.galleryHost) {
      el.galleryHost.addEventListener("click", (e) => {
        const card = e.target.closest(".work-card");
        if (card) openLightboxById(card.dataset.workId, state.filtered);
      });
      el.galleryHost.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          const card = e.target.closest(".work-card");
          if (card) {
            e.preventDefault();
            openLightboxById(card.dataset.workId, state.filtered);
          }
        }
      });
    }

    // Load More + Infinite Scroll
    if (el.loadMoreBtn) el.loadMoreBtn.addEventListener("click", renderNextBatch);
    if ("IntersectionObserver" in window && el.loadMoreZone) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && !el.loadMoreZone.hidden) renderNextBatch();
        },
        { rootMargin: "450px" }
      );
      io.observe(el.loadMoreZone);
    }

    // Random Artwork Button -> Opens 3+3 Cascading Coverflow in Fit-Screen mode (matching 图2!)
    if (el.heroRandomBtn) {
      el.heroRandomBtn.addEventListener("click", () => {
        if (!ALL_WORKS.length) return;
        const pick = ALL_WORKS[Math.floor(Math.random() * ALL_WORKS.length)];
        openLightboxById(pick.id, ALL_WORKS, { preferFitScreen: true });
      });
    }

    // Click any of the 3 Left (-1, -2, -3) or 3 Right (+1, +2, +3) blurred posters to slide directionally!
    if (el.lbCarouselWings) {
      el.lbCarouselWings.addEventListener("click", (e) => {
        const card = e.target.closest(".lb-wing-card");
        if (!card) return;
        const slot = parseInt(card.dataset.slot || "0", 10);
        if (slot !== 0) {
          stepLightbox(slot);
        }
      });
    }

    // Forward mouse wheel anywhere inside Lightbox so tall battle reports scroll smoothly even over wings
    if (el.lightbox) {
      el.lightbox.addEventListener(
        "wheel",
        (e) => {
          if (el.lightbox.hidden || state.lbMode === "fit-screen") return;
          if (!e.target.closest(".lightbox__canvas")) {
            el.lightboxStage.scrollTop += e.deltaY;
            if (state.autoScrolling) stopAutoScroll();
          }
        },
        { passive: true }
      );
    }

    // Lightbox Events
    el.lbCloseBtn.addEventListener("click", closeLightbox);
    el.lightboxBackdrop.addEventListener("click", closeLightbox);
    el.lbPrevBtn.addEventListener("click", () => stepLightbox(-1));
    el.lbNextBtn.addEventListener("click", () => stepLightbox(1));
    el.lbModeFitScreen.addEventListener("click", () => setLightboxMode("fit-screen"));
    el.lbModeFitWidth.addEventListener("click", () => setLightboxMode("fit-width"));
    el.lbModeZoom.addEventListener("click", () => setLightboxMode("zoom"));
    el.lbAutoScrollBtn.addEventListener("click", toggleAutoScroll);
    el.lightboxStage.addEventListener("scroll", updateReadingProgress, { passive: true });
    el.lightboxStage.addEventListener(
      "wheel",
      () => {
        if (state.autoScrolling) stopAutoScroll();
      },
      { passive: true }
    );

    document.addEventListener("keydown", (e) => {
      if (!el.lightbox.hidden) {
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowLeft") stepLightbox(-1);
        else if (e.key === "ArrowRight") stepLightbox(1);
      } else if (!el.qrModal.hidden && e.key === "Escape") {
        el.qrModal.hidden = true;
      }
    });

    // QR Modal & Phone Copy
    if (el.openQrModalBtn) el.openQrModalBtn.addEventListener("click", () => (el.qrModal.hidden = false));
    if (el.closeQrModalBtn) el.closeQrModalBtn.addEventListener("click", () => (el.qrModal.hidden = true));
    if (el.qrModalBackdrop) el.qrModalBackdrop.addEventListener("click", () => (el.qrModal.hidden = true));

    const copyNum = (btn, label) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText("13767494334").catch(() => {});
      }
      if (btn) {
        btn.textContent = "✓ 已复制 13767494334";
        setTimeout(() => (btn.textContent = label), 2200);
      }
    };
    if (el.footerCopyBtn) el.footerCopyBtn.addEventListener("click", () => copyNum(el.footerCopyBtn, "复制号码"));
    if (el.modalCopyBtn) el.modalCopyBtn.addEventListener("click", () => copyNum(el.modalCopyBtn, "一键复制手机号"));

    // Scroll Nav Glass & Back-to-top
    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 260;
        if (el.siteNav) el.siteNav.classList.toggle("scrolled", y > 48);
        if (el.backToTopBtn) el.backToTopBtn.hidden = y < 700 || nearBottom;
      },
      { passive: true }
    );
    if (el.backToTopBtn) {
      el.backToTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }
  }

  /* ==========================================================================
     BOOTSTRAP
     ========================================================================== */
  attachAuroraInteractive("coverHero", "coverAuroraCanvas", "coverSpotlight", "coverCursorRing", true);
  attachAuroraInteractive("contactSection", "footerAuroraCanvas", "footerSpotlight", null, false);
  initCountsAndControls();
  bindEvents();
  applyFilters();
})();
