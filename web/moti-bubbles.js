/**
 * MotiBubbles Web Runtime & Deterministic Motion Engine (MIT)
 * Mirrors iOS MotiMotionEngine.swift and Android MotiMotionEngine.kt 1:1.
 */
(function (global) {
  "use strict";

  const TWO_PI = Math.PI * 2;
  const SVG_NS = "http://www.w3.org/2000/svg";

  function clamp01(x) {
    return Math.min(Math.max(x, 0), 1);
  }

  function frac(x) {
    const f = x - Math.floor(x);
    return f < 0 ? f + 1 : f;
  }

  function easeOutBack(t, overshoot = 1.70158) {
    const u = clamp01(t);
    const c3 = overshoot + 1;
    const x = u - 1;
    return 1 + c3 * x * x * x + overshoot * x * x;
  }

  function easeOutCubic(t) {
    const u = clamp01(t);
    const inv = 1 - u;
    return 1 - inv * inv * inv;
  }

  function earTwitchPulse(phase, start = 0.72, end = 0.92) {
    const p = frac(phase);
    if (p < start || p > end) return 0;
    const local = (p - start) / (end - start);
    return Math.sin(local * TWO_PI * 2) * Math.sin(local * Math.PI);
  }

  function blinkScaleY(phase, start = 0.86, peak = 0.91, end = 0.96) {
    const p = frac(phase);
    if (p < start || p > end) return 1;
    if (p <= peak) {
      const u = (p - start) / (peak - start);
      return 1 - 0.88 * Math.sin(u * Math.PI * 0.5);
    }
    const u = (p - peak) / (end - peak);
    return 0.12 + 0.88 * Math.sin(u * Math.PI * 0.5);
  }

  function evaluateBubble(recipe, timeSec, entranceAgeSec = null, tapAgeSec = null, isOutgoing = false, reducedMotion = false) {
    const motion = recipe.motion || {};
    const perf = recipe.performance || { mode: "balanced" };
    const speed = Math.max(0.4, Math.min(2.0, motion.speed ?? 1.0));
    const intensity = Math.max(0.2, Math.min(1.6, motion.intensity ?? 1.0));
    const idleAllowed = !reducedMotion && perf.mode !== "eco" && motion.bubbleIdle !== "none";

    let tx = 0, ty = 0, sx = 1, sy = 1, rot = 0, opacity = 1;
    let earL = 0, earR = 0, dashPhase = 0, borderFlowPhase = 0, shimmerProgress = -0.5, tapBurstProgress = 0;

    if (entranceAgeSec !== null && entranceAgeSec >= 0 && entranceAgeSec < 0.48 && motion.entrance !== "none") {
      const u = clamp01(entranceAgeSec / 0.48);
      if (reducedMotion) {
        opacity *= easeOutCubic(u);
      } else {
        switch (motion.entrance) {
          case "jelly-pop": {
            const k = easeOutBack(u, 1.55);
            const wobble = Math.sin(u * Math.PI * 2) * (1 - u) * 0.06;
            sx *= 0.72 + 0.28 * k + wobble;
            sy *= 0.72 + 0.28 * k - wobble;
            ty += (1 - easeOutCubic(u)) * 10;
            opacity *= clamp01(u * 2.4);
            break;
          }
          case "float-in": {
            const k = easeOutCubic(u);
            ty += (1 - k) * 14;
            sx *= 0.94 + 0.06 * k;
            sy *= 0.94 + 0.06 * k;
            opacity *= k;
            break;
          }
          case "breeze-in": {
            const k = easeOutCubic(u);
            const dir = isOutgoing ? 1 : -1;
            tx += dir * (1 - k) * 18;
            rot += dir * (1 - k) * 2.4;
            opacity *= k;
            break;
          }
          case "glow-fade": {
            const k = easeOutCubic(u);
            sx *= 0.96 + 0.04 * k;
            sy *= 0.96 + 0.04 * k;
            opacity *= k;
            break;
          }
        }
      }
    }

    if (idleAllowed) {
      const t = timeSec * speed;
      switch (motion.bubbleIdle) {
        case "breathe": {
          const wave = Math.sin((t * TWO_PI) / 3.4);
          sx *= 1 + wave * 0.008 * intensity;
          sy *= 1 - wave * 0.006 * intensity;
          ty += wave * 0.45 * intensity;
          break;
        }
        case "jelly-sway": {
          const p = frac(t / 3.6);
          const pulse = p < 0.36 ? Math.exp(-(p / 0.36) * 3.8) * Math.sin((p / 0.36) * Math.PI * 2.5) : 0;
          sx *= 1 + pulse * 0.022 * intensity;
          sy *= 1 - pulse * 0.019 * intensity;
          break;
        }
        case "ear-twitch": {
          const wave = Math.sin((t * TWO_PI) / 3.4);
          sy *= 1 + wave * 0.006 * intensity;
          const pulse = earTwitchPulse(t / 4.2);
          earL = -pulse * 11.0 * intensity;
          earR = pulse * 7.5 * intensity;
          break;
        }
        case "dash-march":
          dashPhase = frac(t / 2.4) * 16.0;
          break;
        case "border-flow":
          borderFlowPhase = frac(t / 3.6);
          break;
        case "shimmer-sheen": {
          const p = frac(t / 3.4);
          shimmerProgress = -0.4 + p * 1.8;
          const wave = Math.sin((t * TWO_PI) / 3.4);
          sx *= 1 + wave * 0.006 * intensity;
          sy *= 1 - wave * 0.005 * intensity;
          break;
        }
      }
    }

    if (tapAgeSec !== null && tapAgeSec >= 0 && tapAgeSec < 0.56 && motion.tap !== "none") {
      const u = clamp01(tapAgeSec / 0.56);
      tapBurstProgress = u;
      if (!reducedMotion) {
        const damp = Math.exp(-u * 4.5) * Math.sin(u * Math.PI * 3);
        switch (motion.tap) {
          case "squish-sparkle":
            sx *= 1 + damp * 0.09 * intensity;
            sy *= 1 - damp * 0.08 * intensity;
            break;
          case "happy-hop":
            ty -= Math.sin(u * Math.PI) * 6.5 * intensity;
            sx *= 1 - damp * 0.05 * intensity;
            sy *= 1 + damp * 0.06 * intensity;
            break;
          case "heart-burst":
            sx *= 1 + damp * 0.07 * intensity;
            sy *= 1 + damp * 0.07 * intensity;
            break;
        }
      }
    }

    return {
      transform: { tx, ty, scaleX: sx, scaleY: sy, rotationDeg: rot, opacity },
      earLeftDeg: earL,
      earRightDeg: earR,
      dashPhase,
      borderFlowPhase,
      shimmerProgress,
      tapBurstProgress,
    };
  }

  function evaluateCharmLayer(motionChannel, recipe, timeSec, tapAgeSec = null, phaseOffset = 0, reducedMotion = false) {
    const motion = recipe.motion || {};
    const perf = recipe.performance || { mode: "balanced" };
    const speed = Math.max(0.4, Math.min(2.0, motion.speed ?? 1.0));
    const intensity = Math.max(0.2, Math.min(1.6, motion.intensity ?? 1.0));
    const modeScale =
      motion.charmIdle === "none" ? 0 :
      motion.charmIdle === "gentle" ? 0.85 :
      motion.charmIdle === "lively" ? 1.25 : 1.0;

    const idleAllowed = !reducedMotion && perf.mode !== "eco" && modeScale > 0;
    let tx = 0, ty = 0, sx = 1, sy = 1, rot = 0, opacity = 1;

    if (idleAllowed) {
      const t = (timeSec + phaseOffset) * speed;
      const amp = intensity * modeScale;
      switch (motionChannel) {
        case "charm-breathe": {
          const w = Math.sin((t * TWO_PI) / 3.0);
          sx = 1 + w * 0.028 * amp;
          sy = 1 - w * 0.024 * amp;
          ty = w * 1.1 * amp;
          break;
        }
        case "ear-twitch-left":
          rot = -earTwitchPulse(t / 4.2) * 12.0 * amp;
          break;
        case "ear-twitch-right":
          rot = earTwitchPulse((t + 0.14) / 4.2) * 9.0 * amp;
          break;
        case "blink":
          sy = blinkScaleY(t / 3.8);
          break;
        case "float": {
          const w = Math.sin((t * TWO_PI) / 2.8);
          ty = w * 2.4 * amp;
          rot = Math.cos((t * TWO_PI) / 2.8) * 3.2 * amp;
          break;
        }
        case "twinkle": {
          const w = 0.5 + 0.5 * Math.sin((t * TWO_PI) / 2.2);
          opacity = 0.38 + 0.62 * w;
          sx = sy = 0.88 + 0.22 * w;
          break;
        }
        case "twinkle-offset": {
          const w = 0.5 + 0.5 * Math.sin(((t + 0.85) * TWO_PI) / 2.2);
          opacity = 0.30 + 0.70 * w;
          sx = sy = 0.84 + 0.26 * w;
          break;
        }
        case "pixel-hop": {
          const step = Math.floor(frac(t / 1.8) * 4.0);
          ty = step === 1 || step === 2 ? -2.2 * amp : 0;
          break;
        }
      }
    }

    if (tapAgeSec !== null && tapAgeSec >= 0 && tapAgeSec < 0.56 && motion.tap !== "none" && !reducedMotion) {
      const u = clamp01(tapAgeSec / 0.56);
      if (motionChannel === "blink") {
        sy = Math.min(sy, 1 - 0.85 * Math.sin(u * Math.PI));
      } else {
        ty -= Math.sin(u * Math.PI) * 5.2 * intensity;
        rot += Math.sin(u * Math.PI * 2) * 6.5 * intensity;
      }
    }

    return { tx, ty, scaleX: sx, scaleY: sy, rotationDeg: rot, opacity };
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) el.setAttribute(k, String(v));
    }
    return el;
  }

  // Shared single-RAF scheduler so dozens of bubbles never spawn dozens of loops
  const instances = new Set();
  const bubbleInstances = [];
  let rafId = null;
  let lastTickTs = 0;
  let measuredFps = 0;
  let fpsFrames = 0;
  let fpsWindowStart = 0;

  function isWithinActiveBubbleQuota(inst, maxActive) {
    if (!maxActive || maxActive <= 0) return true;
    const visibleBubbles = bubbleInstances.filter((b) => b.isVisible);
    const idx = visibleBubbles.indexOf(inst);
    if (idx === -1) return false;
    return idx >= visibleBubbles.length - maxActive;
  }

  function scheduleLoop() {
    if (rafId !== null || instances.size === 0) return;
    rafId = requestAnimationFrame(tickAll);
  }

  function tickAll(nowMs) {
    rafId = null;
    if (instances.size === 0) return;

    if (!fpsWindowStart) fpsWindowStart = nowMs;
    fpsFrames++;
    if (nowMs - fpsWindowStart >= 500) {
      measuredFps = Math.round((fpsFrames * 1000) / (nowMs - fpsWindowStart));
      fpsFrames = 0;
      fpsWindowStart = nowMs;
    }

    let anyNeedsMore = false;
    for (const inst of instances) {
      if (inst.tick(nowMs)) anyNeedsMore = true;
    }
    lastTickTs = nowMs;
    if (anyNeedsMore) {
      rafId = requestAnimationFrame(tickAll);
    }
  }

  function resolveColor(key, primary, accent, stroke) {
    if (key === "primary") return primary;
    if (key === "accent") return accent;
    if (key === "stroke") return stroke;
    return key;
  }

  function buildCharmSVG(asset, slot) {
    const svg = svgEl("svg", { viewBox: "0 0 48 48", width: "48", height: "48" });
    const primary = slot.primaryColor || asset.defaultColors.primary;
    const accent = slot.accentColor || asset.defaultColors.accent;
    const stroke = slot.strokeColor || asset.defaultColors.stroke;

    const layerRefs = [];
    for (const layer of asset.layers) {
      const g = svgEl("g");
      const px = layer.pivot?.[0] ?? 24;
      const py = layer.pivot?.[1] ?? 24;
      for (const p of layer.primitives) {
        const fill = p.fill ? resolveColor(p.fill, primary, accent, stroke) : "none";
        const st = p.stroke ? resolveColor(p.stroke, primary, accent, stroke) : "none";
        const common = {
          fill,
          stroke: st,
          "stroke-width": p.stroke ? (p.strokeWidth ?? 1.6) : undefined,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          opacity: p.opacity ?? 1,
        };
        let node = null;
        if (p.type === "path") node = svgEl("path", { ...common, d: p.d });
        else if (p.type === "circle") node = svgEl("circle", { ...common, cx: p.cx, cy: p.cy, r: p.r });
        else if (p.type === "ellipse") node = svgEl("ellipse", { ...common, cx: p.cx, cy: p.cy, rx: p.rx, ry: p.ry });
        else if (p.type === "rect") node = svgEl("rect", { ...common, x: p.x, y: p.y, width: p.width, height: p.height });
        if (node) g.appendChild(node);
      }
      svg.appendChild(g);
      layerRefs.push({ el: g, motion: layer.motion, px, py });
    }
    return { svg, layerRefs };
  }

  let uidCounter = 1;

  function mountBubble(container, recipe, options = {}) {
    const pack = options.pack || global.MOTI_MOTION_PACK;
    const isOutgoing = Boolean(options.isOutgoing);
    const getReducedMotion = () => {
      if (typeof options.reducedMotion === "boolean") return options.reducedMotion;
      return Boolean(recipe.performance?.respectReducedMotion && global.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
    };

    const host = document.createElement("div");
    host.className = "moti-bubble-host";

    const surface = document.createElement("div");
    surface.className = "moti-bubble-surface";
    const padTop = ["cat", "bear", "bunny"].includes(recipe.shape) ? 16 : 12;
    surface.style.padding = `${padTop}px 16px 12px 16px`;
    surface.style.color = recipe.textColor || "#4A3E48";

    const uid = `moti-${uidCounter++}`;
    const bgSvg = svgEl("svg", { class: "moti-bubble-bg" });
    const defs = svgEl("defs");
    const isJelly = recipe.fill.type === "glass" || recipe.style === "jelly-glass";
    const grad = svgEl("linearGradient", {
      id: `${uid}-fill`,
      x1: isJelly ? "12%" : "0%",
      y1: "0%",
      x2: isJelly ? "88%" : "100%",
      y2: "100%",
    });
    if (isJelly) {
      grad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#FFFFFF", "stop-opacity": "0.95" }));
      grad.appendChild(svgEl("stop", { offset: "24%", "stop-color": recipe.fill.color, "stop-opacity": "0.92" }));
      grad.appendChild(svgEl("stop", { offset: "78%", "stop-color": recipe.fill.colorEnd || recipe.fill.color, "stop-opacity": "0.96" }));
      grad.appendChild(svgEl("stop", { offset: "100%", "stop-color": recipe.border.color || recipe.fill.colorEnd || recipe.fill.color, "stop-opacity": "0.88" }));
    } else {
      grad.appendChild(svgEl("stop", { offset: "0%", "stop-color": recipe.fill.color }));
      grad.appendChild(svgEl("stop", { offset: "100%", "stop-color": recipe.fill.colorEnd || recipe.fill.color }));
    }
    defs.appendChild(grad);

    const glossGrad = svgEl("linearGradient", { id: `${uid}-gloss`, x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
    glossGrad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#FFFFFF", "stop-opacity": "0.78" }));
    glossGrad.appendChild(svgEl("stop", { offset: "55%", "stop-color": "#FFFFFF", "stop-opacity": "0.24" }));
    glossGrad.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#FFFFFF", "stop-opacity": "0" }));
    defs.appendChild(glossGrad);

    const causticGrad = svgEl("linearGradient", { id: `${uid}-caustic`, x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
    causticGrad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#FFFFFF", "stop-opacity": "0" }));
    causticGrad.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#FFFFFF", "stop-opacity": "0.62" }));
    defs.appendChild(causticGrad);

    const borderGrad = svgEl("linearGradient", { id: `${uid}-border`, x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
    const bgStop1 = svgEl("stop", { offset: "0%", "stop-color": recipe.border.color });
    const bgStop2 = svgEl("stop", { offset: "50%", "stop-color": recipe.border.colorEnd || "#FFFFFF" });
    const bgStop3 = svgEl("stop", { offset: "100%", "stop-color": recipe.border.color });
    borderGrad.appendChild(bgStop1);
    borderGrad.appendChild(bgStop2);
    borderGrad.appendChild(bgStop3);
    defs.appendChild(borderGrad);

    const shimmerGrad = svgEl("linearGradient", { id: `${uid}-shimmer`, x1: "0%", y1: "0%", x2: "100%", y2: "0%" });
    shimmerGrad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#FFFFFF", "stop-opacity": "0" }));
    shimmerGrad.appendChild(svgEl("stop", { offset: "50%", "stop-color": "#FFFFFF", "stop-opacity": "0.52" }));
    shimmerGrad.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#FFFFFF", "stop-opacity": "0" }));
    defs.appendChild(shimmerGrad);

    const clipPath = svgEl("clipPath", { id: `${uid}-clip` });
    const clipRect = svgEl("rect");
    clipPath.appendChild(clipRect);
    defs.appendChild(clipPath);
    bgSvg.appendChild(defs);

    const earLeftG = svgEl("g");
    const earRightG = svgEl("g");
    const earLeftPath = svgEl("path");
    const earRightPath = svgEl("path");
    earLeftG.appendChild(earLeftPath);
    earRightG.appendChild(earRightPath);
    bgSvg.appendChild(earLeftG);
    bgSvg.appendChild(earRightG);

    const jellyBaseShadow = svgEl("path");
    bgSvg.appendChild(jellyBaseShadow);

    const bodyPath = svgEl("path");
    bgSvg.appendChild(bodyPath);

    const jellyGlossGroup = svgEl("g", { "clip-path": `url(#${uid}-clip)`, opacity: isJelly ? "1" : "0" });
    const jellyTopGloss = svgEl("path", { fill: `url(#${uid}-gloss)` });
    const jellyBottomCaustic = svgEl("path", { fill: `url(#${uid}-caustic)` });
    const jellySpecPill = svgEl("ellipse", { fill: "#FFFFFF", opacity: "0.78" });
    const jellySpecDot = svgEl("circle", { fill: "#FFFFFF", opacity: "0.86" });
    const jellyInnerRim = svgEl("path", { fill: "none", stroke: "#FFFFFF", "stroke-opacity": "0.58", "stroke-width": "1.6" });
    jellyGlossGroup.appendChild(jellyTopGloss);
    jellyGlossGroup.appendChild(jellyBottomCaustic);
    jellyGlossGroup.appendChild(jellySpecPill);
    jellyGlossGroup.appendChild(jellySpecDot);
    jellyGlossGroup.appendChild(jellyInnerRim);
    bgSvg.appendChild(jellyGlossGroup);

    const shimmerRect = svgEl("rect", {
      fill: `url(#${uid}-shimmer)`,
      "clip-path": `url(#${uid}-clip)`,
      opacity: "0",
    });
    bgSvg.appendChild(shimmerRect);

    const borderPath = svgEl("path", { fill: "none" });
    bgSvg.appendChild(borderPath);

    const textWrap = document.createElement("div");
    textWrap.className = "moti-bubble-text";
    if (typeof options.text === "string") textWrap.textContent = options.text;
    else if (options.node) textWrap.appendChild(options.node);

    surface.appendChild(bgSvg);
    surface.appendChild(textWrap);
    host.appendChild(surface);

    // Corner charms (supports both 100-charm MotiCharms100 library and legacy motion-pack.json)
    const liveCharmsLib = options.charmsLib || global.MotiCharms100;
    const charmRefs = [];
    const liveCharmRefs = [];
    const corners = [
      { key: "topLeft", style: { top: "-20px", left: "-14px" }, phase: 0.0 },
      { key: "topRight", style: { top: "-20px", right: "-14px" }, phase: 0.7 },
      { key: "bottomLeft", style: { bottom: "-16px", left: "-14px" }, phase: 1.3 },
      { key: "bottomRight", style: { bottom: "-16px", right: "-14px" }, phase: 1.9 },
    ];
    for (const c of corners) {
      const slot = recipe.charms?.[c.key];
      if (!slot || !slot.id) continue;

      const paletteKey = recipe.palette || "sakura";
      const customOverrides = {};
      if (slot.primaryColor) customOverrides.fill = slot.primaryColor;
      if (slot.accentColor) customOverrides.accent = slot.accentColor;
      if (slot.strokeColor) customOverrides.stroke = slot.strokeColor;
      const liveBuilt = liveCharmsLib?.createCharm?.(
        slot.id,
        paletteKey,
        Object.keys(customOverrides).length ? customOverrides : null
      );

      if (liveBuilt) {
        const box = document.createElement("div");
        box.className = "moti-charm-slot";
        const sizePx = 46 * (slot.scale ?? 1);
        box.style.width = `${sizePx}px`;
        box.style.height = `${sizePx}px`;
        Object.assign(box.style, c.style);
        const ox = slot.offsetX || 0;
        const oy = slot.offsetY || 0;
        const rot = slot.rotationDeg || 0;
        if (ox || oy || rot) box.style.transform = `translate(${ox}px, ${oy}px) rotate(${rot}deg)`;
        box.appendChild(liveBuilt.svg);
        host.appendChild(box);
        liveCharmRefs.push({ phase: c.phase, animate: liveBuilt.animate });
        continue;
      }

      const asset = pack?.charms?.[slot.id];
      if (!asset) continue;
      const box = document.createElement("div");
      box.className = "moti-charm-slot";
      const sizePx = 42 * (slot.scale ?? 1);
      box.style.width = `${sizePx}px`;
      box.style.height = `${sizePx}px`;
      Object.assign(box.style, c.style);
      const ox = slot.offsetX || 0;
      const oy = slot.offsetY || 0;
      const rot = slot.rotationDeg || 0;
      if (ox || oy || rot) box.style.transform = `translate(${ox}px, ${oy}px) rotate(${rot}deg)`;
      const built = buildCharmSVG(asset, slot);
      box.appendChild(built.svg);
      host.appendChild(box);
      charmRefs.push({ phase: c.phase, layerRefs: built.layerRefs });
    }

    // Tap burst SVG
    const burstSvg = svgEl("svg", { class: "moti-tap-burst" });
    const burstDots = [0, 1, 2, 3].map(() =>
      svgEl("circle", { r: "0", fill: recipe.border?.color || "#F3B6C8", opacity: "0" })
    );
    burstDots.forEach((d) => burstSvg.appendChild(d));
    host.appendChild(burstSvg);

    container.appendChild(host);

    let boxW = 160;
    let boxH = 48;

    function buildBubblePath(w, h, r) {
      const ox = 8;
      const oy = 14;
      const rad = Math.min(r, w / 2, h / 2);
      if (recipe.shape === "ticket") {
        const n = 6;
        const my = oy + h / 2;
        return `M${ox + rad} ${oy} H${ox + w - rad} Q${ox + w} ${oy} ${ox + w} ${oy + rad} V${my - n} A${n} ${n} 0 0 0 ${ox + w} ${my + n} V${oy + h - rad} Q${ox + w} ${oy + h} ${ox + w - rad} ${oy + h} H${ox + rad} Q${ox} ${oy + h} ${ox} ${oy + h - rad} V${my + n} A${n} ${n} 0 0 0 ${ox} ${my - n} V${oy + rad} Q${ox} ${oy} ${ox + rad} ${oy} Z`;
      }
      if (recipe.shape === "pixel") {
        const s = 4;
        return `M${ox + s} ${oy} H${ox + w - s} V${oy + s} H${ox + w} V${oy + h - s} H${ox + w - s} V${oy + h} H${ox + s} V${oy + h - s} H${ox} V${oy + s} H${ox + s} Z`;
      }
      if (recipe.shape === "cloud") {
        const m = 4;
        return `M${ox + rad} ${oy} Q${ox + w * 0.3} ${oy - m} ${ox + w * 0.5} ${oy + 1} Q${ox + w * 0.72} ${oy - m} ${ox + w - rad} ${oy} Q${ox + w + 2} ${oy} ${ox + w} ${oy + rad} Q${ox + w + 3} ${oy + h * 0.5} ${ox + w} ${oy + h - rad} Q${ox + w} ${oy + h + 1} ${ox + w - rad} ${oy + h} Q${ox + w * 0.7} ${oy + h + m} ${ox + w * 0.5} ${oy + h - 1} Q${ox + w * 0.3} ${oy + h + m} ${ox + rad} ${oy + h} Q${ox - 2} ${oy + h} ${ox} ${oy + h - rad} Q${ox - 3} ${oy + h * 0.5} ${ox} ${oy + rad} Q${ox} ${oy} ${ox + rad} ${oy} Z`;
      }
      return `M${ox + rad} ${oy} H${ox + w - rad} Q${ox + w} ${oy} ${ox + w} ${oy + rad} V${oy + h - rad} Q${ox + w} ${oy + h} ${ox + w - rad} ${oy + h} H${ox + rad} Q${ox} ${oy + h} ${ox} ${oy + h - rad} V${oy + rad} Q${ox} ${oy} ${ox + rad} ${oy} Z`;
    }

    function layoutGeometry() {
      boxW = Math.max(48, surface.offsetWidth);
      boxH = Math.max(36, surface.offsetHeight);
      const vbW = boxW + 16;
      const vbH = boxH + 22;
      bgSvg.setAttribute("viewBox", `0 0 ${vbW} ${vbH}`);
      burstSvg.setAttribute("viewBox", `0 0 ${boxW + 40} ${boxH + 40}`);

      const d = buildBubblePath(boxW, boxH, recipe.cornerRadius ?? 20);
      bodyPath.setAttribute("d", d);
      bodyPath.setAttribute("fill", recipe.fill.type === "solid" && !isJelly ? recipe.fill.color : `url(#${uid}-fill)`);
      bodyPath.setAttribute("fill-opacity", String(recipe.fill.opacity ?? 1));
      if (isJelly) {
        jellyBaseShadow.setAttribute("d", d);
        jellyBaseShadow.setAttribute("transform", "translate(0 3.2)");
        jellyBaseShadow.setAttribute("fill", recipe.border?.color || recipe.fill.colorEnd || recipe.fill.color);
        jellyBaseShadow.setAttribute("fill-opacity", "0.34");
        bodyPath.setAttribute("filter", "drop-shadow(0 6px 12px rgba(72, 115, 165, 0.16))");

        const r = Math.min(recipe.cornerRadius ?? 20, boxW / 2, boxH / 2);
        const topH = Math.max(12, boxH * 0.44);
        jellyTopGloss.setAttribute(
          "d",
          `M${12} ${16 + r * 0.45} Q${12} ${16} ${12 + r * 0.8} ${16} H${8 + boxW - 4 - r * 0.8} Q${8 + boxW - 4} ${16} ${8 + boxW - 4} ${16 + r * 0.45} C${8 + boxW - 14} ${16 + topH} ${22} ${16 + topH} ${12} ${16 + r * 0.45} Z`
        );
        const botY = 14 + boxH;
        const botH = Math.max(7, boxH * 0.22);
        jellyBottomCaustic.setAttribute(
          "d",
          `M${16} ${botY - 3} Q${8 + boxW * 0.5} ${botY - botH} ${8 + boxW - 16} ${botY - 3} Q${8 + boxW * 0.5} ${botY - 0.5} ${16} ${botY - 3} Z`
        );
        jellySpecPill.setAttribute("cx", String(22 + Math.min(10, r * 0.35)));
        jellySpecPill.setAttribute("cy", String(21));
        jellySpecPill.setAttribute("rx", String(Math.min(16, boxW * 0.12)));
        jellySpecPill.setAttribute("ry", "3.2");
        jellySpecPill.setAttribute("transform", `rotate(-8 ${22 + Math.min(10, r * 0.35)} 21)`);

        jellySpecDot.setAttribute("cx", String(22 + Math.min(10, r * 0.35) + Math.min(16, boxW * 0.12) + 6));
        jellySpecDot.setAttribute("cy", "20.2");
        jellySpecDot.setAttribute("r", "2.1");

        jellyInnerRim.setAttribute("d", buildBubblePath(Math.max(20, boxW - 3), Math.max(16, boxH - 3), Math.max(2, r - 1.5)));
        jellyInnerRim.setAttribute("transform", "translate(1.5 1.5)");
      } else {
        jellyBaseShadow.removeAttribute("d");
        if (recipe.fill.softShadow) {
          bodyPath.setAttribute("filter", "drop-shadow(0 4px 8px rgba(45,35,60,0.08))");
        } else {
          bodyPath.removeAttribute("filter");
        }
      }

      clipRect.setAttribute("x", "8");
      clipRect.setAttribute("y", "14");
      clipRect.setAttribute("width", String(boxW));
      clipRect.setAttribute("height", String(boxH));
      clipRect.setAttribute("rx", String(recipe.cornerRadius ?? 20));
      shimmerRect.setAttribute("y", "14");
      shimmerRect.setAttribute("height", String(boxH));
      shimmerRect.setAttribute("width", String(Math.max(24, boxW * 0.42)));

      if (recipe.border?.enabled && recipe.border.width > 0) {
        borderPath.setAttribute("d", d);
        borderPath.setAttribute(
          "stroke",
          recipe.motion?.bubbleIdle === "border-flow" ? `url(#${uid}-border)` : recipe.border.color
        );
        borderPath.setAttribute("stroke-width", String(recipe.border.width));
        borderPath.setAttribute("stroke-linecap", "round");
        borderPath.setAttribute("stroke-linejoin", "round");
        if (recipe.border.style === "dashed") borderPath.setAttribute("stroke-dasharray", "6 5");
        else if (recipe.border.style === "dotted") borderPath.setAttribute("stroke-dasharray", "1.5 5");
        else borderPath.removeAttribute("stroke-dasharray");
      } else {
        borderPath.setAttribute("stroke", "none");
      }

      if (recipe.shape === "cat") {
        const earFill = recipe.fill.color;
        const earStroke = recipe.border?.enabled ? recipe.border.color : "none";
        const earSw = recipe.border?.enabled ? recipe.border.width : 0;
        earLeftPath.setAttribute("d", `M22 24 L28 4 L42 20 Z`);
        earLeftPath.setAttribute("fill", earFill);
        earLeftPath.setAttribute("stroke", earStroke);
        earLeftPath.setAttribute("stroke-width", String(earSw));
        earLeftPath.setAttribute("stroke-linejoin", "round");

        earRightPath.setAttribute("d", `M${boxW - 6} 24 L${boxW - 12} 4 L${boxW - 26} 20 Z`);
        earRightPath.setAttribute("fill", earFill);
        earRightPath.setAttribute("stroke", earStroke);
        earRightPath.setAttribute("stroke-width", String(earSw));
        earRightPath.setAttribute("stroke-linejoin", "round");
      } else {
        earLeftPath.removeAttribute("d");
        earRightPath.removeAttribute("d");
      }
    }

    layoutGeometry();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(layoutGeometry) : null;
    ro?.observe(surface);

    const startMs = performance.now();
    let lastTapMs = null;
    let lastRenderMs = -1;
    let lastClockMs = startMs;
    let localTimeSec = 0;
    let settled = false;
    let forceOnce = true;

    const inst = {
      isVisible: true,
      triggerTap() {
        const now = performance.now();
        if (lastTapMs !== null) {
          // Unlock latched charms on rapid consecutive taps
          const speedMul = Math.max(0.4, Math.min(2.0, recipe.motion?.speed ?? 1.0));
          for (const lc of liveCharmRefs) lc.animate(localTimeSec * speedMul + lc.phase, null);
        }
        lastTapMs = now;
        lastClockMs = now;
        settled = false;
        forceOnce = true;
        scheduleLoop();
      },
      replayEntrance() {
        const now = performance.now();
        inst.entranceStartMs = now;
        lastClockMs = now;
        settled = false;
        forceOnce = true;
        scheduleLoop();
      },
      entranceStartMs: startMs,
      tick(nowMs) {
        const reduced = getReducedMotion();
        const mode = recipe.performance?.mode || "balanced";
        const minDelta = mode === "vivid" ? 16 : 33;
        const maxActive = recipe.performance?.maxActiveInList ?? 6;
        const entranceAge = (nowMs - inst.entranceStartMs) / 1000;
        let tapAge = lastTapMs !== null ? (nowMs - lastTapMs) / 1000 : null;

        // Explicitly finish tap and send a clean tapAge=null release frame so latched charms unlock
        let justEndedTap = false;
        if (tapAge !== null && tapAge >= 3.6) {
          lastTapMs = null;
          tapAge = null;
          justEndedTap = true;
        }

        // Offscreen takes precedence over tap/entrance windows so scrolled-away items stop immediately
        const offscreenPaused = recipe.performance?.pauseOffscreen !== false && !inst.isVisible;
        if (offscreenPaused) {
          lastClockMs = nowMs;
          return false;
        }

        const entranceActive = entranceAge < 0.52 && recipe.motion?.entrance !== "none";
        const tapActive = tapAge !== null && recipe.motion?.tap !== "none";
        const withinQuota = isWithinActiveBubbleQuota(inst, maxActive);
        const idleActive =
          !reduced &&
          mode !== "eco" &&
          inst.isVisible &&
          withinQuota &&
          (recipe.motion?.bubbleIdle !== "none" || recipe.motion?.charmIdle !== "none");

        // Strictly skip offscreen or eco-idle instances once settled!
        if (!idleActive && !entranceActive && !tapActive && !forceOnce && !justEndedTap) {
          lastClockMs = nowMs;
          return false;
        }

        if (lastRenderMs >= 0 && nowMs - lastRenderMs < minDelta && !forceOnce && !justEndedTap) {
          return idleActive || entranceActive || tapActive;
        }

        const dtSec = Math.min(0.1, Math.max(0, (nowMs - lastClockMs) / 1000));
        lastClockMs = nowMs;
        lastRenderMs = nowMs;
        forceOnce = false;

        // Advance local monotonic clock whenever idle OR tap interaction is active
        if (!reduced && (idleActive || tapActive)) {
          localTimeSec += dtSec;
        }

        const state = evaluateBubble(recipe, localTimeSec, entranceAge, tapAge, isOutgoing, reduced);
        const tr = state.transform;
        host.style.transform = `translate3d(${tr.tx.toFixed(2)}px, ${tr.ty.toFixed(2)}px, 0) rotate(${tr.rotationDeg.toFixed(2)}deg) scale(${tr.scaleX.toFixed(4)}, ${tr.scaleY.toFixed(4)})`;
        host.style.opacity = tr.opacity.toFixed(3);

        if (recipe.shape === "cat") {
          earLeftG.setAttribute("transform", `rotate(${state.earLeftDeg.toFixed(2)} 30 22)`);
          earRightG.setAttribute("transform", `rotate(${state.earRightDeg.toFixed(2)} ${boxW - 14} 22)`);
        }

        if (recipe.border?.style === "dashed" || recipe.border?.style === "dotted") {
          borderPath.setAttribute("stroke-dashoffset", (-state.dashPhase).toFixed(2));
        }

        if (recipe.motion?.bubbleIdle === "border-flow") {
          const p = state.borderFlowPhase;
          bgStop2.setAttribute("offset", `${Math.round(p * 100)}%`);
        }

        if (recipe.motion?.bubbleIdle === "shimmer-sheen" && state.shimmerProgress > -0.35 && state.shimmerProgress < 1.35) {
          shimmerRect.setAttribute("opacity", "1");
          shimmerRect.setAttribute("x", String(8 + boxW * state.shimmerProgress));
        } else {
          shimmerRect.setAttribute("opacity", "0");
        }

        // Update 100-charm live library charms using localTimeSec so dt-driven mechanisms work in Eco tap too!
        const speedMul = Math.max(0.4, Math.min(2.0, recipe.motion?.speed ?? 1.0));
        const charmTime = reduced ? 0 : localTimeSec * speedMul;
        const charmTapAge = (reduced || recipe.motion?.tap === "none") ? null : tapAge;
        for (const lc of liveCharmRefs) {
          lc.animate(charmTime + lc.phase, charmTapAge);
        }

        // Update legacy motion-pack charms
        for (const c of charmRefs) {
          for (const l of c.layerRefs) {
            const ctr = evaluateCharmLayer(l.motion, recipe, localTimeSec, tapAge, c.phase, reduced);
            l.el.setAttribute(
              "transform",
              `translate(${(l.px + ctr.tx).toFixed(2)} ${(l.py + ctr.ty).toFixed(2)}) rotate(${ctr.rotationDeg.toFixed(2)}) scale(${ctr.scaleX.toFixed(4)} ${ctr.scaleY.toFixed(4)}) translate(${(-l.px).toFixed(2)} ${(-l.py).toFixed(2)})`
            );
            l.el.setAttribute("opacity", ctr.opacity.toFixed(3));
          }
        }

        // Tap burst dots
        if (state.tapBurstProgress > 0 && state.tapBurstProgress < 1) {
          const p = state.tapBurstProgress;
          const alpha = Math.max(0, 1 - p);
          const spread = 14 + p * 24;
          const angles = [-0.7, -2.4, 0.55, 2.55];
          const cx0 = (boxW + 40) * 0.5;
          const cy0 = (boxH + 40) * 0.5;
          burstDots.forEach((dot, idx) => {
            const ang = angles[idx];
            dot.setAttribute("cx", (cx0 + Math.cos(ang) * spread * (idx % 2 === 0 ? 1.1 : 0.85)).toFixed(1));
            dot.setAttribute("cy", (cy0 + Math.sin(ang) * spread).toFixed(1));
            dot.setAttribute("r", Math.max(1.5, 4 * (1 - p * 0.5)).toFixed(1));
            dot.setAttribute("opacity", alpha.toFixed(3));
          });
        } else {
          burstDots.forEach((dot) => dot.setAttribute("opacity", "0"));
        }

        const needsMore = idleActive || entranceActive || tapActive;
        if (!needsMore) settled = true;
        return needsMore;
      },
      destroy() {
        instances.delete(inst);
        const idx = bubbleInstances.indexOf(inst);
        if (idx >= 0) bubbleInstances.splice(idx, 1);
        ro?.disconnect();
        io?.disconnect();
        host.remove();
      },
    };

    const io =
      typeof IntersectionObserver !== "undefined" && recipe.performance?.pauseOffscreen !== false
        ? new IntersectionObserver((entries) => {
            const nextVis = entries[0]?.isIntersecting ?? true;
            if (inst.isVisible !== nextVis) {
              inst.isVisible = nextVis;
              lastClockMs = performance.now();
              if (nextVis) {
                settled = false;
                forceOnce = true;
                scheduleLoop();
              }
            }
          })
        : null;
    io?.observe(host);

    host.addEventListener("click", () => inst.triggerTap());
    instances.add(inst);
    bubbleInstances.push(inst);
    inst.tick(performance.now());
    scheduleLoop();
    return inst;
  }

  /**
   * Mount a standalone live charm sticker anywhere on a page (cards, avatars, headers, corners).
   * Shares the exact same single-RAF scheduler and offscreen pause as MotiBubbles.
   */
  function mountCharm(container, options = {}) {
    const liveCharmsLib = options.charmsLib || global.MotiCharms100;
    const id = options.id || "mochi-wink-cat-live";
    const palette = options.palette || "sakura";
    const size = Number(options.size ?? 52);
    const rotationDeg = Number(options.rotationDeg ?? 0);
    const offsetX = Number(options.offsetX ?? 0);
    const offsetY = Number(options.offsetY ?? 0);
    const speed = Math.max(0.4, Math.min(2.0, Number(options.speed ?? 1.0)));
    const mode = options.mode || "balanced";
    const interactive = options.interactive !== false;

    const built = liveCharmsLib?.createCharm?.(id, palette, options.colors || null);
    if (!built) return null;

    const host = document.createElement("div");
    host.className = "moti-standalone-charm";
    host.style.display = "inline-block";
    host.style.width = `${size}px`;
    host.style.height = `${size}px`;
    host.style.cursor = interactive ? "pointer" : "default";
    host.style.userSelect = "none";
    host.style.transformOrigin = "center center";
    if (offsetX || offsetY || rotationDeg) {
      host.style.transform = `translate(${offsetX}px, ${offsetY}px) rotate(${rotationDeg}deg)`;
    }
    built.svg.style.width = "100%";
    built.svg.style.height = "100%";
    built.svg.style.overflow = "visible";
    built.svg.style.display = "block";
    host.appendChild(built.svg);
    container.appendChild(host);

    const startMs = performance.now();
    let lastTapMs = null;
    let lastRenderMs = -1;
    let lastClockMs = startMs;
    let localTimeSec = 0;
    let forceOnce = true;
    let isVisible = true;

    const io =
      typeof IntersectionObserver !== "undefined" && options.pauseOffscreen !== false
        ? new IntersectionObserver((entries) => {
            const nextVis = entries[0]?.isIntersecting ?? true;
            if (isVisible !== nextVis) {
              isVisible = nextVis;
              lastClockMs = performance.now();
              if (nextVis) {
                forceOnce = true;
                scheduleLoop();
              }
            }
          })
        : null;
    io?.observe(host);

    const inst = {
      el: host,
      triggerTap() {
        const now = performance.now();
        if (lastTapMs !== null) {
          built.animate(localTimeSec, null);
        }
        lastTapMs = now;
        lastClockMs = now;
        forceOnce = true;
        scheduleLoop();
      },
      tick(nowMs) {
        const reduced = Boolean(options.respectReducedMotion !== false && global.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
        const minDelta = mode === "vivid" ? 16 : 33;
        let tapAge = lastTapMs !== null ? (nowMs - lastTapMs) / 1000 : null;
        let justEndedTap = false;
        if (tapAge !== null && tapAge >= 3.6) {
          lastTapMs = null;
          tapAge = null;
          justEndedTap = true;
        }
        const offscreenPaused = options.pauseOffscreen !== false && !isVisible;
        if (offscreenPaused) {
          lastClockMs = nowMs;
          return false;
        }

        const tapActive = tapAge !== null;
        const idleActive = !reduced && mode !== "eco" && isVisible;

        // Strictly skip offscreen or eco-idle standalone stickers when settled!
        if (!idleActive && !tapActive && !forceOnce && !justEndedTap) {
          lastClockMs = nowMs;
          return false;
        }

        if (lastRenderMs >= 0 && nowMs - lastRenderMs < minDelta && !forceOnce && !justEndedTap) {
          return idleActive || tapActive;
        }

        const dtSec = Math.min(0.1, Math.max(0, (nowMs - lastClockMs) / 1000));
        lastClockMs = nowMs;
        lastRenderMs = nowMs;
        forceOnce = false;

        if (!reduced && (idleActive || tapActive)) {
          localTimeSec += dtSec * speed;
        }

        built.animate(reduced ? 0 : localTimeSec, reduced ? null : tapAge);
        return idleActive || tapActive;
      },
      destroy() {
        instances.delete(inst);
        io?.disconnect();
        host.remove();
      },
    };

    if (interactive) host.addEventListener("click", () => inst.triggerTap());
    instances.add(inst);
    inst.tick(performance.now());
    scheduleLoop();
    return inst;
  }

  /**
   * Declarative auto-mount: finds any element with [data-moti-charm] and turns it into a live sticker.
   * Example: <div data-moti-charm="mech-polaroid" data-palette="sakura" data-size="56" data-rotate="-15"></div>
   */
  function autoMountCharms(root = document) {
    if (!root?.querySelectorAll) return [];
    const mounted = [];
    root.querySelectorAll("[data-moti-charm]").forEach((node) => {
      if (node.dataset.motiMounted === "1") return;
      node.dataset.motiMounted = "1";
      const inst = mountCharm(node, {
        id: node.dataset.motiCharm,
        palette: node.dataset.palette || "sakura",
        size: node.dataset.size ? Number(node.dataset.size) : 52,
        rotationDeg: node.dataset.rotate ? Number(node.dataset.rotate) : 0,
        offsetX: node.dataset.offsetX ? Number(node.dataset.offsetX) : 0,
        offsetY: node.dataset.offsetY ? Number(node.dataset.offsetY) : 0,
        mode: node.dataset.mode || "balanced",
      });
      if (inst) mounted.push(inst);
    });
    return mounted;
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => autoMountCharms(document));
    } else {
      setTimeout(() => autoMountCharms(document), 0);
    }
  }

  function getStats() {
    return {
      mountedCount: instances.size,
      fps: measuredFps,
      rafActive: rafId !== null,
    };
  }

  const api = {
    evaluateBubble,
    evaluateCharmLayer,
    easeOutBack,
    easeOutCubic,
    earTwitchPulse,
    blinkScaleY,
    mountBubble,
    mountCharm,
    autoMountCharms,
    getStats,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    global.MotiBubbles = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
