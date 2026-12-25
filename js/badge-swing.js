/* ==========================================================================
   LI TAO PORTFOLIO — Hanging Lanyard Badge Physics (damped pendulum spring)
   - transform: rotate() + opacity only (GPU composited, zero layout thrash)
   - RAF loop runs ONLY while swinging, leaving the 3D studio frame rate untouched
   - Supports scroll-in swing (-22°), hover nudge, click/tap impulse & drag-release
   ========================================================================== */
(function () {
  "use strict";

  var zone = document.getElementById("resumeSection");
  var badge = document.getElementById("introBadge");
  if (!zone || !badge) return;

  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("requestAnimationFrame" in window)) {
    zone.classList.add("badge-static");
    return;
  }

  // Pendulum spring constants: ~1.35s period, light damping -> 2~3 visible swings before settling
  var OMEGA = (2 * Math.PI) / 1.35; // natural angular frequency (rad/s)
  var ZETA = 0.13;                  // damping ratio
  var START_ANGLE = -22;            // degrees: swung in from the upper-right
  var MAX_ANGLE = 26;

  var angle = START_ANGLE;
  var velocity = 0;
  var opacity = 0;
  var entered = false;
  var running = false;
  var dragging = false;
  var dragPointerId = null;
  var dragStartX = 0;
  var dragStartAngle = 0;
  var dragMoved = false;
  var suppressNextClick = false;
  var lastDragX = 0;
  var lastDragTime = 0;
  var lastT = 0;
  var lastPointerX = null;
  var lastPushAt = 0;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function render() {
    badge.style.transform = "rotate(" + angle.toFixed(3) + "deg) translateZ(0)";
    badge.style.opacity = opacity >= 0.999 ? "1" : opacity.toFixed(3);
  }

  function step(now) {
    if (dragging) {
      running = false;
      lastT = 0;
      return;
    }
    if (!lastT) lastT = now;
    var dt = Math.min(0.034, (now - lastT) / 1000);
    lastT = now;

    // Semi-implicit Euler on a damped harmonic oscillator (sub-stepped for stability)
    var sub = 3;
    var h = dt / sub;
    for (var i = 0; i < sub; i++) {
      var acc = -OMEGA * OMEGA * angle - 2 * ZETA * OMEGA * velocity;
      velocity += acc * h;
      angle += velocity * h;
    }
    if (angle > MAX_ANGLE) { angle = MAX_ANGLE; velocity *= -0.4; }
    if (angle < -MAX_ANGLE) { angle = -MAX_ANGLE; velocity *= -0.4; }

    if (opacity < 1) opacity = Math.min(1, opacity + dt / 0.45);

    render();

    if (Math.abs(angle) < 0.03 && Math.abs(velocity) < 0.05 && opacity >= 1) {
      angle = 0;
      velocity = 0;
      render();
      running = false;
      lastT = 0;
      return;
    }
    requestAnimationFrame(step);
  }

  function kick() {
    if (running || dragging) return;
    running = true;
    lastT = 0;
    requestAnimationFrame(step);
  }

  function push(impulse) {
    if (!entered || dragging) return;
    velocity += impulse;
    kick();
  }

  render();

  // ---- 1. Entrance: swing in from the upper-right once the section scrolls into view ----
  function enter() {
    if (entered) return;
    entered = true;
    angle = START_ANGLE;
    velocity = 0;
    opacity = 0;
    kick();
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            enter();
            io.disconnect();
          }
        });
      },
      { threshold: 0.16 }
    );
    io.observe(zone);
  } else {
    enter();
  }

  // ---- 2. Drag / pull & spring-back release ----
  badge.addEventListener("pointerdown", function (e) {
    if (!entered || (e.pointerType === "mouse" && e.button !== 0)) return;
    dragging = true;
    dragMoved = false;
    dragPointerId = e.pointerId;
    dragStartX = e.clientX;
    dragStartAngle = angle;
    lastDragX = e.clientX;
    lastDragTime = performance.now();
    velocity = 0;
    opacity = 1;
    badge.classList.add("is-dragging");
    if (badge.setPointerCapture) {
      try { badge.setPointerCapture(e.pointerId); } catch (_) {}
    }
  });

  badge.addEventListener("pointermove", function (e) {
    if (dragging && e.pointerId === dragPointerId) {
      var dxTotal = e.clientX - dragStartX;
      if (Math.abs(dxTotal) > 4) dragMoved = true;
      var rect = badge.getBoundingClientRect();
      var armLen = Math.max(180, rect.height * 0.72);
      // Pulling badge right (dxTotal > 0) rotates clockwise in screen coords -> negative CSS rotate deg
      var deltaDeg = (-dxTotal / armLen) * (180 / Math.PI) * 0.85;
      angle = clamp(dragStartAngle + deltaDeg, -24, 24);
      var now = performance.now();
      var dtMs = Math.max(8, now - lastDragTime);
      var stepVx = e.clientX - lastDragX;
      velocity = clamp((-stepVx / armLen) * (180 / Math.PI) * (1000 / dtMs) * 0.35, -140, 140);
      lastDragX = e.clientX;
      lastDragTime = now;
      render();
      return;
    }

    if (e.pointerType !== "mouse" || lastPointerX === null) {
      lastPointerX = e.clientX;
      return;
    }
    var dx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    if (Math.abs(dx) > 2 && performance.now() - lastPushAt > 90) {
      lastPushAt = performance.now();
      push(clamp(-dx * 1.6, -30, 30));
    }
  });

  function endDrag(e) {
    if (!dragging || (e && e.pointerId !== dragPointerId)) return;
    dragging = false;
    badge.classList.remove("is-dragging");
    if (badge.releasePointerCapture && dragPointerId !== null) {
      try { badge.releasePointerCapture(dragPointerId); } catch (_) {}
    }
    dragPointerId = null;
    if (dragMoved) {
      suppressNextClick = true;
      lastPushAt = performance.now();
    }
    kick();
  }

  badge.addEventListener("pointerup", endDrag);
  badge.addEventListener("pointercancel", endDrag);

  // ---- 3. Hover nudge, click / tap impulse & keyboard ----
  badge.addEventListener("pointerenter", function (e) {
    if (dragging) return;
    lastPointerX = e.clientX;
    var rect = badge.getBoundingClientRect();
    var fromLeft = e.clientX < rect.left + rect.width * 0.5;
    if (performance.now() - lastPushAt > 260) {
      lastPushAt = performance.now();
      push(fromLeft ? -38 : 38);
    }
  });

  badge.addEventListener("pointerleave", function () {
    lastPointerX = null;
  });

  badge.addEventListener("click", function (e) {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    var rect = badge.getBoundingClientRect();
    var side = e.clientX && e.clientX < rect.left + rect.width * 0.5 ? -1 : 1;
    lastPushAt = performance.now();
    push(side * 92);
  });

  badge.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      push(80);
    }
  });
})();
