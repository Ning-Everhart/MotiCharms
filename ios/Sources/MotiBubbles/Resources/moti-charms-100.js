/**
 * MotiBubbles — Unified 100 Live Charms Library (30 Mochi Daifuku + 70 Theme Mechanisms)
 * Auto-built by tools/build_charms_100.py from approved studio sources. MIT License.
 */
(function (global) {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const TWO_PI = Math.PI * 2;
  let uid = 1;

  const PALETTES = {
    sakura: {
      name: "柔粉樱花",
      stroke: "#9E8D93", fill: "#FFFCFD", bubbleBg: "#FFF9FB", bubbleBorder: "#F2D5DF", bubbleText: "#6E5A63",
      blush: "#FADCE4", accent: "#F7C5D6", gold: "#FCE3A6", softYellow: "#FFF4C8", leaf: "#C5E6CA", lavender: "#E4D8F8",
      foxTint: "#FAD7B8", bearTint: "#EED5BE", whaleTint: "#CDE6F8", tea: "#EFE0CF", caramel: "#E5B48A", berry: "#F49CB2", mint: "#CBECE0",
      pink: "#FADCE4", yellow: "#FFF3C4", blue: "#CDE6F8", lav: "#E4D8F8", warm: "#F4D5B8",
    },
    oat: {
      name: "燕麦奶咖",
      stroke: "#968579", fill: "#FFFDF9", bubbleBg: "#FCF9F4", bubbleBorder: "#E8DACB", bubbleText: "#6B5A4E",
      blush: "#F8D8CE", accent: "#EBC5A8", gold: "#F7DC9C", softYellow: "#FDF0C2", leaf: "#CDE0C8", lavender: "#E2D7E8",
      foxTint: "#F2CCA6", bearTint: "#E6C7A8", whaleTint: "#D2E2EC", tea: "#E8D2BA", caramel: "#D9A679", berry: "#EAA09C", mint: "#D2E5D8",
      pink: "#F8D8CE", yellow: "#FDF0C2", blue: "#D0E2EC", lav: "#E2D7E8", warm: "#EDD0B0",
    },
    sky: {
      name: "晴空浅蓝",
      stroke: "#8295A6", fill: "#FCFEFF", bubbleBg: "#F6FAFD", bubbleBorder: "#CFE2F2", bubbleText: "#516578",
      blush: "#FADCE4", accent: "#C2DFF7", gold: "#FCE4A8", softYellow: "#FFF5CB", leaf: "#C4E6D6", lavender: "#DFD9F6",
      foxTint: "#F7D9BC", bearTint: "#EAD8C8", whaleTint: "#C3E2FA", tea: "#DCEBF5", caramel: "#E3BC98", berry: "#F2A4BC", mint: "#C8ECE2",
      pink: "#FADCE4", yellow: "#FFF4C8", blue: "#C2E2FA", lav: "#DFD9F6", warm: "#F5D9BC",
    },
    silver: {
      name: "月光冷银",
      stroke: "#8D93A3", fill: "#FCFDFE", bubbleBg: "#F6F7FA", bubbleBorder: "#D6DBE6", bubbleText: "#575D6E",
      blush: "#F4D5E0", accent: "#CFD6E6", gold: "#EFE4B8", softYellow: "#F8F2D6", leaf: "#CFDCD8", lavender: "#DDDCEB",
      foxTint: "#DFE3ED", bearTint: "#DDE0EA", whaleTint: "#D3DFEE", tea: "#E3E7F0", caramel: "#CFC7D4", berry: "#E5B4C6", mint: "#D4E4E2",
      pink: "#F4D5E0", yellow: "#F8F2D6", blue: "#D3DFEE", lav: "#DDDCEB", warm: "#E3E0D8",
    },
  };

  function el(tag, attrs = {}) {
    const n = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) n.setAttribute(k, String(v));
    }
    return n;
  }

  function frac(x) {
    const f = x - Math.floor(x);
    return f < 0 ? f + 1 : f;
  }

  function blinkScaleY(phase) {
    const p = frac(phase);
    if (p < 0.87 || p > 0.96) return 1;
    if (p <= 0.915) return 1 - 0.88 * Math.sin(((p - 0.87) / 0.045) * Math.PI * 0.5);
    return 0.12 + 0.88 * Math.sin(((p - 0.915) / 0.045) * Math.PI * 0.5);
  }

  function makeMochiEyes(st, cx = 5.8, cy = 1.1, r = 1.45, sw = 1.5) {
    const dots = el("g");
    dots.appendChild(el("circle", { cx: -cx, cy, r, fill: st }));
    dots.appendChild(el("circle", { cx, cy, r, fill: st }));

    const winkLeft = el("g", { opacity: "0" });
    winkLeft.appendChild(el("path", {
      d: `M ${-cx - 1.4} ${cy - 1.4} L ${-cx + 1.3} ${cy} L ${-cx - 1.4} ${cy + 1.4}`,
      fill: "none", stroke: st, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round",
    }));
    winkLeft.appendChild(el("circle", { cx, cy, r, fill: st }));

    const winkBoth = el("g", { opacity: "0" });
    winkBoth.appendChild(el("path", {
      d: `M ${-cx - 1.4} ${cy - 1.4} L ${-cx + 1.3} ${cy} L ${-cx - 1.4} ${cy + 1.4}`,
      fill: "none", stroke: st, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round",
    }));
    winkBoth.appendChild(el("path", {
      d: `M ${cx + 1.4} ${cy - 1.4} L ${cx - 1.3} ${cy} L ${cx + 1.4} ${cy + 1.4}`,
      fill: "none", stroke: st, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round",
    }));

    return { dots, winkLeft, winkBoth };
  }

  const MOCHI_DEFS = [
      // ==================== 1. 萌宠大福 (6) ====================
      {
        id: "mochi-wink-cat-live",
        cat: "pets",
        num: "#01",
        name: "眨眼大福小奶猫",
        desc: "一笔画扁圆大福猫团，软软轻呼吸 + 自然单眼 Wink > ●；戳一下 Q 弹变 > < 冒小爱心。",
        sampleText: "软软糯糯地扒在气泡角上眨眼睛～",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const outlineD = "M-14,7 C-16,3 -15,-3 -12,-7 L-10,-12 C-8,-13 -5,-11 -4,-9 C-1,-10 2,-10 5,-9 C7,-12 10,-13 11,-11 L13,-6 C16,-2 16,4 14,7 C11,9 -11,9 -14,7 Z";
          root.appendChild(el("path", { d: outlineD, fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("circle", { cx: -7.5, cy: 2.0, r: 3.4, fill: p.blush, opacity: "0.75" }));
          root.appendChild(el("circle", { cx: 7.5, cy: 2.0, r: 3.4, fill: p.blush, opacity: "0.75" }));
          const eyes = makeMochiEyes(p.stroke, 5.8, 1.1, 1.45, 1.5);
          root.appendChild(eyes.dots);
          root.appendChild(eyes.winkLeft);
          root.appendChild(eyes.winkBoth);
          const heart = el("path", {
            d: "M0,-14 C0,-15.8 -2.6,-16.8 -3,-15 C-3.4,-13.2 0,-11 0,-11 C0,-11 3.4,-13.2 3,-15 C2.6,-16.8 0,-15.8 0,-14 Z",
            fill: p.accent, opacity: "0",
          });
          svg.appendChild(root);
          svg.appendChild(heart);
          return {
            svg,
            animate(t, tapAge) {
              const br = Math.sin((t * TWO_PI) / 3.2);
              let sx = 1 + br * 0.032, sy = 1 - br * 0.035, rot = Math.sin((t * TWO_PI) / 4.8) * 1.8, ty = 0;
              const wc = frac(t / 4.2);
              let mode = (wc > 0.68 && wc < 0.90) ? "winkLeft" : "dots";
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                const d = Math.exp(-u * 4.0) * Math.sin(u * Math.PI * 3);
                sx += d * 0.12; sy -= d * 0.11; ty -= Math.sin(u * Math.PI) * 3.8;
                mode = u < 0.85 ? "winkBoth" : mode;
                heart.setAttribute("opacity", (Math.sin(u * Math.PI) * 0.9).toFixed(2));
                heart.setAttribute("transform", `translate(0 ${(-u * 7).toFixed(1)})`);
              } else heart.setAttribute("opacity", "0");
              root.setAttribute("transform", `translate(0 ${(8.5 + ty).toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -8.5)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkLeft.setAttribute("opacity", mode === "winkLeft" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
              if (mode === "dots") eyes.dots.setAttribute("transform", `translate(0 1.1) scale(1 ${blinkScaleY(t / 3.6).toFixed(3)}) translate(0 -1.1)`);
            },
          };
        },
      },
      {
        id: "mochi-flop-bunny-live",
        cat: "pets",
        num: "#02",
        name: "晃耳大福小兔团",
        desc: "大福扁圆留白脸 + 修长圆润双兔耳轻柔错拍摇晃；戳一下双耳欢快弹摇 + 切 > <。",
        sampleText: "长耳朵大福小兔一晃一晃的 ✦",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 46" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const earL = el("g");
          earL.appendChild(el("path", { d: "M-8.2,-7.5 C-11.5,-13.5 -10.8,-21.2 -7.2,-21.6 C-3.8,-22.0 -2.2,-14.8 -3.4,-8.2 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          earL.appendChild(el("path", { d: "M-7.4,-10.2 C-8.8,-14.2 -8.4,-18.4 -6.8,-18.6 C-5.4,-18.8 -4.8,-14.5 -5.4,-10.4 Z", fill: p.blush, opacity: "0.75" }));
          const earR = el("g");
          earR.appendChild(el("path", { d: "M3.4,-8.2 C2.2,-14.8 4.4,-21.8 8.0,-21.2 C11.6,-20.6 12.2,-13.2 8.2,-7.5 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          earR.appendChild(el("path", { d: "M5.4,-10.4 C4.8,-14.5 5.8,-18.4 7.4,-18.2 C9.0,-18.0 9.0,-13.8 7.4,-10.2 Z", fill: p.blush, opacity: "0.75" }));
          root.appendChild(earL);
          root.appendChild(earR);
          root.appendChild(el("path", { d: "M-13.5,7.2 C-16.0,3.4 -15.0,-3.8 -10.5,-7.5 C-6.0,-10.2 6.0,-10.2 10.5,-7.5 C15.0,-3.8 16.0,3.4 13.5,7.2 C10.2,9.2 -10.2,9.2 -13.5,7.2 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("circle", { cx: -7.6, cy: 2.3, r: 3.3, fill: p.blush, opacity: "0.75" }));
          root.appendChild(el("circle", { cx: 7.6, cy: 2.3, r: 3.3, fill: p.blush, opacity: "0.75" }));
          root.appendChild(el("ellipse", { cx: 0, cy: 2.6, rx: 1.0, ry: 0.72, fill: p.stroke, opacity: "0.78" }));
          const eyes = makeMochiEyes(p.stroke, 5.6, 1.3, 1.45, 1.5);
          root.appendChild(eyes.dots);
          root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              const br = Math.sin((t * TWO_PI) / 3.4);
              let sx = 1 + br * 0.025, sy = 1 - br * 0.028, ty = 0;
              let eL = Math.sin((t * TWO_PI) / 2.8) * 6.0 - 2.0;
              let eR = -Math.sin(((t + 0.4) * TWO_PI) / 2.8) * 7.0 + 4.0;
              let mode = "dots";
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                ty -= Math.sin(u * Math.PI) * 4.5;
                eL -= Math.sin(u * Math.PI * 2) * 14;
                eR += Math.sin(u * Math.PI * 2) * 14;
                sx = 1 - Math.sin(u * Math.PI * 2) * 0.06;
                sy = 1 + Math.sin(u * Math.PI * 2) * 0.06;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 ${(8.5 + ty).toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -8.5)`);
              earL.setAttribute("transform", `rotate(${eL.toFixed(2)} -6 -8)`);
              earR.setAttribute("transform", `rotate(${eR.toFixed(2)} 6 -8)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
              eyes.dots.setAttribute("transform", `translate(0 1.3) scale(1 ${blinkScaleY((t + 1.2) / 3.8).toFixed(3)}) translate(0 -1.3)`);
            },
          };
        },
      },
      {
        id: "mochi-fox-tail-live",
        cat: "pets",
        num: "#03",
        name: "摇尾麻薯小狐团",
        desc: "一笔画小狐团 + 完整闭合毛茸茸白尖大尾巴开心轻摇；戳一下飞快摇尾 + > <。",
        sampleText: "小狐狸团子在气泡边偷偷摇尾巴～",
        align: "left",
        build(p) {
          const cid = `mf-${uid++}`, tcid = `mft-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const foxD = "M-14.4,7 C-16.8,3.2 -16,-2.5 -13,-6.5 L-13.2,-12.8 C-11.6,-14.6 -7.2,-12.4 -4.5,-9.2 C-1.5,-10.1 1.5,-10.1 4.5,-9.2 C7.2,-12.4 11.6,-14.6 13.2,-12.8 L13,-6.5 C16,-2.5 16.8,3.2 14.4,7 C11,9.2 -11,9.2 -14.4,7 Z";
          const tailD = "M11.5,5.2 C18.8,4.6 22.8,-2.8 18.2,-6.8 C14.6,-9.2 11.8,-3.5 10.5,1.2 Z";
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("path", { d: foxD }));
          const tcp = el("clipPath", { id: tcid }); tcp.appendChild(el("path", { d: tailD }));
          defs.appendChild(cp); defs.appendChild(tcp); svg.appendChild(defs);

          const tail = el("g");
          tail.appendChild(el("path", { d: tailD, fill: p.foxTint }));
          const tailTip = el("g", { "clip-path": `url(#${tcid})` });
          tailTip.appendChild(el("path", { d: "M13.5,-9.5 L23.5,-9.5 L23.5,-1.2 Q19.5,-2.8 17.2,-1.0 Q15.0,-3.2 13.5,-1.8 Z", fill: p.fill }));
          tail.appendChild(tailTip);
          tail.appendChild(el("path", { d: tailD, fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(tail);

          root.appendChild(el("path", { d: foxD, fill: p.fill }));
          const masked = el("g", { "clip-path": `url(#${cid})` });
          masked.appendChild(el("path", { d: "M-19,-16 L19,-16 L19,1.8 C12,-0.5 6,-0.2 0,3.2 C-6,-0.2 -12,-0.5 -19,1.8 Z", fill: p.foxTint, opacity: "0.85" }));
          root.appendChild(masked);
          root.appendChild(el("path", { d: foxD, fill: "none", stroke: p.stroke, "stroke-width": "1.9" }));
          root.appendChild(el("circle", { cx: -7.8, cy: 2.6, r: 3.1, fill: p.blush, opacity: "0.75" }));
          root.appendChild(el("circle", { cx: 7.8, cy: 2.6, r: 3.1, fill: p.blush, opacity: "0.75" }));
          root.appendChild(el("ellipse", { cx: 0, cy: 3.5, rx: 1.15, ry: 0.8, fill: p.stroke }));
          const eyes = makeMochiEyes(p.stroke, 5.9, 1.6, 1.5, 1.55);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkLeft); root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              let wagFreq = 2.2, wagAmp = 12, ty = 0, mode = frac(t / 4.6) > 0.55 ? "winkLeft" : "dots";
              if (tapAge !== null && tapAge < 0.78) {
                const u = tapAge / 0.78;
                wagFreq = 6.8; wagAmp = 22; ty = -Math.sin(u * Math.PI) * 3.5;
                mode = u < 0.85 ? "winkBoth" : "winkLeft";
              }
              tail.setAttribute("transform", `rotate(${(Math.sin(t * TWO_PI * wagFreq) * wagAmp).toFixed(2)} 12 3)`);
              const br = Math.sin((t * TWO_PI) / 3.3);
              root.setAttribute("transform", `translate(0 ${(8.5 + ty).toFixed(2)}) scale(${(1 + br * 0.025).toFixed(4)} ${(1 - br * 0.028).toFixed(4)}) translate(0 -8.5)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkLeft.setAttribute("opacity", mode === "winkLeft" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },
      {
        id: "mochi-bear-live",
        cat: "pets",
        num: "#04",
        name: "呼噜大福小熊团",
        desc: "一笔画圆耳奶咖小熊大福，偶尔软软歪头呼吸；戳一下 Q 弹变 > < 并冒出一颗暖金小星星。",
        sampleText: "小熊团子暖乎乎地陪你聊天 🐻",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const bearD = "M-13.5,7 C-16,3.2 -15.2,-2.8 -12,-6.5 C-14.2,-9.2 -12.6,-13.2 -9,-12.8 C-6.4,-12.5 -5,-10.2 -4.8,-9 C-1.8,-9.8 1.8,-9.8 4.8,-9 C5,-10.2 6.4,-12.5 9,-12.8 C12.6,-13.2 14.2,-9.2 12,-6.5 C15.2,-2.8 16,3.2 13.5,7 C10.5,9.2 -10.5,9.2 -13.5,7 Z";
          root.appendChild(el("path", { d: bearD, fill: p.bearTint, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("ellipse", { cx: 0, cy: 3.4, rx: 4.5, ry: 3.1, fill: p.fill, opacity: "0.9" }));
          root.appendChild(el("circle", { cx: -7.8, cy: 2.2, r: 3.1, fill: p.blush, opacity: "0.75" }));
          root.appendChild(el("circle", { cx: 7.8, cy: 2.2, r: 3.1, fill: p.blush, opacity: "0.75" }));
          root.appendChild(el("ellipse", { cx: 0, cy: 2.5, rx: 1.35, ry: 0.95, fill: p.stroke }));
          const eyes = makeMochiEyes(p.stroke, 5.6, 0.8, 1.45, 1.5);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          const star = el("path", { d: "M0,-16 L1.3,-13 L4.3,-11.7 L1.3,-10.4 L0,-7.4 L-1.3,-10.4 L-4.3,-11.7 L-1.3,-13 Z", fill: p.gold, stroke: p.stroke, "stroke-width": "1.1", opacity: "0" });
          svg.appendChild(root); svg.appendChild(star);
          return {
            svg,
            animate(t, tapAge) {
              const br = Math.sin((t * TWO_PI) / 3.5);
              let sx = 1 + br * 0.03, sy = 1 - br * 0.032, rot = Math.sin((t * TWO_PI) / 5.2) * 3.2, ty = 0, mode = "dots";
              if (tapAge !== null && tapAge < 0.75) {
                const u = tapAge / 0.75;
                const d = Math.exp(-u * 4) * Math.sin(u * Math.PI * 3);
                sx += d * 0.12; sy -= d * 0.10; ty = -Math.sin(u * Math.PI) * 3.5;
                mode = u < 0.85 ? "winkBoth" : "dots";
                star.setAttribute("opacity", Math.sin(u * Math.PI).toFixed(2));
                star.setAttribute("transform", `translate(0 ${(-u * 6).toFixed(1)})`);
              } else star.setAttribute("opacity", "0");
              root.setAttribute("transform", `translate(0 ${(8.5 + ty).toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -8.5)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
              eyes.dots.setAttribute("transform", `translate(0 0.8) scale(1 ${blinkScaleY((t + 0.8) / 4.0).toFixed(3)}) translate(0 -0.8)`);
            },
          };
        },
      },
      {
        id: "mochi-bird-live",
        cat: "pets",
        num: "#05",
        name: "扑翅大福小圆鸟",
        desc: "圆滚滚雪白团雀 + 两侧小翅膀时不时扑棱轻拍；戳一下开心小蹦切 > < 并冒出音符 ♪。",
        sampleText: "啾啾！小圆鸟带着好消息飞来啦 ♪",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const wingL = el("path", { d: "M-12.5,0 C-17,-1 -18.5,4 -15,6 C-13,7 -11.5,4.5 -11.5,2 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" });
          const wingR = el("path", { d: "M12.5,0 C17,-1 18.5,4 15,6 C13,7 11.5,4.5 11.5,2 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" });
          root.appendChild(wingL); root.appendChild(wingR);
          root.appendChild(el("path", { d: "M-12.5,7 C-15,3 -14,-5 -9,-8.5 C-5,-11.2 5,-11.2 9,-8.5 C14,-5 15,3 12.5,7 C9.5,9.4 -9.5,9.4 -12.5,7 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("circle", { cx: -7.2, cy: 2.2, r: 3.1, fill: p.blush, opacity: "0.78" }));
          root.appendChild(el("circle", { cx: 7.2, cy: 2.2, r: 3.1, fill: p.blush, opacity: "0.78" }));
          // Tiny yellow beak
          root.appendChild(el("path", { d: "M-2.2,1.6 L2.2,1.6 L0,4.2 Z", fill: p.gold, stroke: p.stroke, "stroke-width": "1.3" }));
          const eyes = makeMochiEyes(p.stroke, 5.4, 0.4, 1.4, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          const note = el("text", { x: 10, y: -10, "font-size": "9.5", "font-weight": "700", fill: p.stroke, opacity: "0" });
          note.textContent = "♪";
          svg.appendChild(root); svg.appendChild(note);
          return {
            svg,
            animate(t, tapAge) {
              const pFlap = frac(t / 3.4);
              let flap = (pFlap > 0.72 && pFlap < 0.94) ? Math.sin(((pFlap - 0.72) / 0.22) * TWO_PI * 2) * 18 : Math.sin((t * TWO_PI) / 2.2) * 4;
              let ty = Math.sin((t * TWO_PI) / 2.8) * 0.7, mode = "dots";
              if (tapAge !== null && tapAge < 0.75) {
                const u = tapAge / 0.75;
                flap = Math.sin(u * TWO_PI * 4) * 28;
                ty = -Math.sin(u * Math.PI) * 5.2;
                mode = u < 0.85 ? "winkBoth" : "dots";
                note.setAttribute("opacity", Math.sin(u * Math.PI).toFixed(2));
                note.setAttribute("transform", `translate(${(u * 4).toFixed(1)} ${(-u * 7).toFixed(1)})`);
              } else note.setAttribute("opacity", "0");
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)})`);
              wingL.setAttribute("transform", `rotate(${(-flap).toFixed(1)} -12 2)`);
              wingR.setAttribute("transform", `rotate(${flap.toFixed(1)} 12 2)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
              eyes.dots.setAttribute("transform", `translate(0 0.4) scale(1 ${blinkScaleY((t + 1.5) / 3.6).toFixed(3)}) translate(0 -0.4)`);
            },
          };
        },
      },
      {
        id: "mochi-whale-live",
        cat: "pets",
        num: "#06",
        name: "喷水大福小蓝鲸",
        desc: "扁圆软萌小鲸鱼团子，头顶小水花周期性轻轻冒起；戳一下喷出两颗高高水珠 + 开心 > <。",
        sampleText: "噗噜！小蓝鲸在气泡上冒小水花 🐳",
        align: "right",
        build(p) {
          const cid = `mw-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -24 48 46" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const whaleD = "M-14.5,6.5 C-16.5,2 -14.5,-7.5 -3,-8.5 C6,-9.2 12.5,-4 13.5,2 C15.8,-1.5 18.8,-2.5 19.5,0.5 C19.8,2.5 17,4 14.2,5.5 C11,9 -10.5,9.2 -14.5,6.5 Z";
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("path", { d: whaleD }));
          defs.appendChild(cp); svg.appendChild(defs);

          const spout = el("g", { fill: "none", stroke: p.stroke, "stroke-width": "1.55", "stroke-linecap": "round" });
          spout.appendChild(el("path", { d: "M-2,-9 Q-2.5,-15 -7,-16" }));
          spout.appendChild(el("path", { d: "M-2,-9 Q-1.5,-15 3,-16" }));
          const dropL = el("circle", { cx: -8.5, cy: -14.5, r: 1.5, fill: p.whaleTint, stroke: p.stroke, "stroke-width": "1.1" });
          const dropR = el("circle", { cx: 4.5, cy: -14.5, r: 1.5, fill: p.whaleTint, stroke: p.stroke, "stroke-width": "1.1" });
          spout.appendChild(dropL); spout.appendChild(dropR);
          root.appendChild(spout);

          root.appendChild(el("path", { d: whaleD, fill: p.whaleTint }));
          const belly = el("g", { "clip-path": `url(#${cid})` });
          belly.appendChild(el("path", { d: "M-18,3.2 Q-2,1 14,4.5 L14,12 L-18,12 Z", fill: p.fill }));
          root.appendChild(belly);
          root.appendChild(el("path", { d: whaleD, fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("circle", { cx: -9.5, cy: 2.5, r: 2.9, fill: p.blush, opacity: "0.75" }));
          root.appendChild(el("circle", { cx: 3.5, cy: 2.5, r: 2.9, fill: p.blush, opacity: "0.75" }));
          const eyes = makeMochiEyes(p.stroke, 4.8, 1.0, 1.4, 1.45);
          const eyeShift = el("g", { transform: "translate(-3 0)" });
          eyeShift.appendChild(eyes.dots); eyeShift.appendChild(eyes.winkBoth);
          root.appendChild(eyeShift);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              const sp = frac(t / 3.2);
              let spoutScale = sp < 0.45 ? Math.sin((sp / 0.45) * Math.PI) : 0;
              let ty = Math.sin((t * TWO_PI) / 3.2) * 1.1, mode = "dots";
              if (tapAge !== null && tapAge < 0.78) {
                const u = tapAge / 0.78;
                spoutScale = 1.25 * Math.sin(u * Math.PI);
                ty -= Math.sin(u * Math.PI) * 3.2;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              spout.setAttribute("transform", `translate(-2 -9) scale(${(0.3 + spoutScale * 0.8).toFixed(2)}) translate(2 9)`);
              spout.setAttribute("opacity", Math.min(1, spoutScale * 1.2).toFixed(2));
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)})`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },

      // ==================== 2. 甜品饮品 (4) ====================
      {
        id: "mochi-boba-live",
        cat: "sweets",
        num: "#07",
        name: "冒热气大福小奶茶",
        desc: "圆扁麻薯奶盖杯 + 两缕轻淡热气缓缓上浮；戳一下 Q 弹切 > <、珍珠跟着小蹦。",
        sampleText: "分你一半三分糖暖暖小奶茶 🧋",
        align: "right",
        build(p) {
          const cid = `mb-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const cupD = "M-11,-5 C-11,-11 11,-11 11,-5 L9.2,9 C8.8,11.5 6.5,12.5 0,12.5 C-6.5,12.5 -8.8,11.5 -9.2,9 Z";
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("path", { d: cupD }));
          defs.appendChild(cp); svg.appendChild(defs);
          const steam1 = el("path", { d: "M-6,-13 Q-8,-15.5 -5.5,-18", fill: "none", stroke: p.stroke, "stroke-width": "1.35" });
          const steam2 = el("path", { d: "M6,-13.5 Q8,-16 5.5,-18.5", fill: "none", stroke: p.stroke, "stroke-width": "1.35" });
          root.appendChild(el("path", { d: "M0,-9 L2.5,-16 L5.2,-15.2 L2.8,-9 Z", fill: p.accent, stroke: p.stroke, "stroke-width": "1.65" }));
          root.appendChild(el("path", { d: cupD, fill: p.fill }));
          const masked = el("g", { "clip-path": `url(#${cid})` });
          masked.appendChild(el("rect", { x: -14, y: -3.5, width: 28, height: 18, fill: p.tea }));
          const pearls = el("g");
          pearls.appendChild(el("circle", { cx: -4.2, cy: 9.2, r: 1.7, fill: p.stroke, opacity: "0.85" }));
          pearls.appendChild(el("circle", { cx: 0, cy: 9.8, r: 1.7, fill: p.stroke, opacity: "0.85" }));
          pearls.appendChild(el("circle", { cx: 4.2, cy: 9.2, r: 1.7, fill: p.stroke, opacity: "0.85" }));
          masked.appendChild(pearls);
          root.appendChild(masked);
          root.appendChild(el("path", { d: cupD, fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("circle", { cx: -6.2, cy: 3.4, r: 2.6, fill: p.blush, opacity: "0.78" }));
          root.appendChild(el("circle", { cx: 6.2, cy: 3.4, r: 2.6, fill: p.blush, opacity: "0.78" }));
          const eyes = makeMochiEyes(p.stroke, 4.4, 2.2, 1.35, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(steam1); svg.appendChild(steam2); svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              const s1 = frac(t / 2.2), s2 = frac((t + 1.1) / 2.2);
              steam1.setAttribute("transform", `translate(0 ${(-s1 * 4.5).toFixed(1)})`);
              steam1.setAttribute("opacity", (Math.sin(s1 * Math.PI) * 0.6).toFixed(2));
              steam2.setAttribute("transform", `translate(0 ${(-s2 * 4.5).toFixed(1)})`);
              steam2.setAttribute("opacity", (Math.sin(s2 * Math.PI) * 0.6).toFixed(2));
              const br = Math.sin((t * TWO_PI) / 3.3);
              let sx = 1 + br * 0.02, sy = 1 - br * 0.022, pearlY = 0, mode = "dots";
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                const d = Math.exp(-u * 4) * Math.sin(u * Math.PI * 3);
                sx += d * 0.11; sy -= d * 0.10; pearlY = -Math.sin(u * Math.PI) * 3.2; mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 12.5) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -12.5)`);
              pearls.setAttribute("transform", `translate(0 ${pearlY.toFixed(2)})`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
              eyes.dots.setAttribute("transform", `translate(0 2.2) scale(1 ${blinkScaleY((t + 0.6) / 3.9).toFixed(3)}) translate(0 -2.2)`);
            },
          };
        },
      },
      {
        id: "mochi-cake-live",
        cat: "sweets",
        num: "#08",
        name: "晃草莓麻薯小蛋糕",
        desc: "软乎乎奶油蛋糕大福 + 顶上一颗小草莓随呼吸微微点头轻晃；戳一下草莓蹦起 + > <。",
        sampleText: "今天也要吃一口甜甜草莓小蛋糕 🍰",
        align: "left",
        build(p) {
          const cid = `mc-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -24 48 46" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const cakeD = "M-13,8 C-14,4 -13.5,-4 -11,-7 C-7,-10 7,-10 11,-7 C13.5,-4 14,4 13,8 C10,10 -10,10 -13,8 Z";
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("path", { d: cakeD }));
          defs.appendChild(cp); svg.appendChild(defs);

          root.appendChild(el("path", { d: cakeD, fill: p.fill }));
          const layers = el("g", { "clip-path": `url(#${cid})` });
          layers.appendChild(el("path", { d: "M-16,-1 Q-9,2.5 -4,-0.5 Q1,3 6,-0.5 Q11,2.5 16,-1 L16,12 L-16,12 Z", fill: p.gold, opacity: "0.55" }));
          root.appendChild(layers);
          root.appendChild(el("path", { d: cakeD, fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));

          const berry = el("g");
          berry.appendChild(el("path", { d: "M0,-17.5 C3.8,-17 5.2,-12 3.2,-9.5 C1.5,-8.2 -1.5,-8.2 -3.2,-9.5 C-5.2,-12 -3.8,-17 0,-17.5 Z", fill: p.berry, stroke: p.stroke, "stroke-width": "1.7" }));
          berry.appendChild(el("path", { d: "M-2.2,-16.8 Q0,-15.2 2.2,-16.8", fill: "none", stroke: p.stroke, "stroke-width": "1.4" }));
          root.appendChild(berry);

          root.appendChild(el("circle", { cx: -7.2, cy: 3.4, r: 2.9, fill: p.blush, opacity: "0.78" }));
          root.appendChild(el("circle", { cx: 7.2, cy: 3.4, r: 2.9, fill: p.blush, opacity: "0.78" }));
          const eyes = makeMochiEyes(p.stroke, 5.2, 2.2, 1.4, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              const br = Math.sin((t * TWO_PI) / 3.2);
              let sx = 1 + br * 0.025, sy = 1 - br * 0.028, bRot = Math.sin((t * TWO_PI) / 2.8) * 6, bY = 0, mode = "dots";
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                const d = Math.exp(-u * 4) * Math.sin(u * Math.PI * 3);
                sx += d * 0.11; sy -= d * 0.10;
                bY = -Math.sin(u * Math.PI) * 4.5;
                bRot = Math.sin(u * TWO_PI * 2) * 14;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 9.5) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -9.5)`);
              berry.setAttribute("transform", `translate(0 ${bY.toFixed(2)}) rotate(${bRot.toFixed(1)} 0 -9.5)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },
      {
        id: "mochi-pudding-live",
        cat: "sweets",
        num: "#09",
        name: "软弹焦糖小布丁",
        desc: "大福梯形小布丁 + clipPath 焦糖淋面，每隔几秒软软原地 Q 弹；戳一下连弹三下 + > <！",
        sampleText: "duang duang～软乎乎的焦糖布丁 🍮",
        align: "left",
        build(p) {
          const cid = `mp-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const pudD = "M-13.5,8 C-14.5,5 -11.8,-6 -8.8,-8.5 C-5.5,-10.2 5.5,-10.2 8.8,-8.5 C11.8,-6 14.5,5 13.5,8 C10.5,10 -10.5,10 -13.5,8 Z";
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("path", { d: pudD }));
          defs.appendChild(cp); svg.appendChild(defs);
          root.appendChild(el("path", { d: pudD, fill: p.gold, opacity: "0.72" }));
          const top = el("g", { "clip-path": `url(#${cid})` });
          top.appendChild(el("path", { d: "M-14,-12 L14,-12 L14,-3.5 Q9,-1 5,-3.8 Q0,-0.8 -5,-3.8 Q-9,-1 -14,-3.5 Z", fill: p.caramel }));
          root.appendChild(top);
          root.appendChild(el("path", { d: pudD, fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("circle", { cx: -7.2, cy: 3.6, r: 2.9, fill: p.blush, opacity: "0.78" }));
          root.appendChild(el("circle", { cx: 7.2, cy: 3.6, r: 2.9, fill: p.blush, opacity: "0.78" }));
          const eyes = makeMochiEyes(p.stroke, 5.2, 2.4, 1.4, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              const pIdle = frac(t / 3.4);
              const idleJ = pIdle < 0.38 ? Math.exp(-(pIdle / 0.38) * 3.5) * Math.sin((pIdle / 0.38) * Math.PI * 3) : 0;
              let sx = 1 + idleJ * 0.075, sy = 1 - idleJ * 0.08, skew = idleJ * 3.5, mode = "dots";
              if (tapAge !== null && tapAge < 0.82) {
                const u = tapAge / 0.82;
                const j = Math.exp(-u * 3.2) * Math.sin(u * Math.PI * 5);
                sx = 1 + j * 0.16; sy = 1 - j * 0.15; skew = j * 6;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 9.5) skewX(${skew.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -9.5)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },
      {
        id: "mochi-toast-live",
        cat: "sweets",
        num: "#10",
        name: "暖呼呼烤吐司团",
        desc: "圆角小吐司大福 + 顶上一块融化黄油微微轻晃与小热气；戳一下软软弹跳 + > <。",
        sampleText: "刚烤好的暖呼呼小吐司出炉啦 🍞",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const steam = el("path", { d: "M0,-13 Q-2.5,-15.5 0.5,-18.5", fill: "none", stroke: p.stroke, "stroke-width": "1.35" });
          const toastD = "M-12,8.5 C-13.5,7 -13,-1 -12.5,-4 C-14.5,-7.5 -11.5,-11.5 -6,-10.5 C-2,-11.2 2,-11.2 6,-10.5 C11.5,-11.5 14.5,-7.5 12.5,-4 C13,-1 13.5,7 12,8.5 C9,10 -9,10 -12,8.5 Z";
          root.appendChild(el("path", { d: toastD, fill: p.tea, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("path", { d: "M-9.5,6.8 C-10.5,5.5 -10.2,-2 -9.8,-4.5 C-11,-6.8 -8.8,-8.8 -5,-8.2 C-1.5,-8.6 1.5,-8.6 5,-8.2 C8.8,-8.8 11,-6.8 9.8,-4.5 C10.2,-2 10.5,5.5 9.5,6.8 C7,7.8 -7,7.8 -9.5,6.8 Z", fill: p.fill }));
          const butter = el("rect", { x: -3.2, y: -7.2, width: 6.4, height: 5.2, rx: 1.8, fill: p.gold, stroke: p.stroke, "stroke-width": "1.4" });
          root.appendChild(butter);
          root.appendChild(el("circle", { cx: -6.8, cy: 3.2, r: 2.7, fill: p.blush, opacity: "0.78" }));
          root.appendChild(el("circle", { cx: 6.8, cy: 3.2, r: 2.7, fill: p.blush, opacity: "0.78" }));
          const eyes = makeMochiEyes(p.stroke, 4.9, 1.8, 1.38, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(steam); svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              const s = frac(t / 2.4);
              steam.setAttribute("transform", `translate(0 ${(-s * 4.5).toFixed(1)})`);
              steam.setAttribute("opacity", (Math.sin(s * Math.PI) * 0.58).toFixed(2));
              const br = Math.sin((t * TWO_PI) / 3.3);
              let sx = 1 + br * 0.022, sy = 1 - br * 0.024, ty = 0, bRot = Math.sin((t * TWO_PI) / 3.0) * 5, mode = "dots";
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                ty = -Math.sin(u * Math.PI) * 4.2;
                bRot = Math.sin(u * Math.PI * 2) * 16;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 ${(9.5 + ty).toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -9.5)`);
              butter.setAttribute("transform", `rotate(${bRot.toFixed(1)} 0 -4.6)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },

      // ==================== 3. 星月天气 (4) ====================
      {
        id: "mochi-moon-charm-live",
        cat: "sky",
        num: "#11",
        name: "单摆软糯星月挂坠",
        desc: "同款温柔细线 + 胖胖奶黄弯月 + 垂吊小星二次滞后摆动；戳一下叮当多荡两下。",
        sampleText: "晚风轻轻吹过，小月亮挂坠在摇晃 🌙",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const pendulum = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          pendulum.appendChild(el("circle", { cx: 0, cy: -15, r: 2.0, fill: "none", stroke: p.stroke, "stroke-width": "1.6" }));
          pendulum.appendChild(el("line", { x1: 0, y1: -13, x2: 0, y2: -9, stroke: p.stroke, "stroke-width": "1.6" }));
          pendulum.appendChild(el("path", { d: "M3,-10 C-6.5,-9.5 -11,-2 -9,6 C-7,13 1,15.5 7,12 C0.5,11.5 -3.5,6.5 -2.5,0 C-1.8,-4.8 0.2,-8 3,-10 Z", fill: p.gold, stroke: p.stroke, "stroke-width": "1.85" }));
          const subStar = el("g");
          subStar.appendChild(el("line", { x1: 4.5, y1: -1.5, x2: 9.5, y2: 3.5, stroke: p.stroke, "stroke-width": "1.35" }));
          subStar.appendChild(el("path", { d: "M9.5,-1 L11,3 L15,4.5 L11,6 L9.5,10 L8,6 L4,4.5 L8,3 Z", fill: p.accent, stroke: p.stroke, "stroke-width": "1.45" }));
          pendulum.appendChild(subStar);
          const dot = el("circle", { cx: -12, cy: -6, r: 1.9, fill: p.gold });
          svg.appendChild(pendulum); svg.appendChild(dot);
          return {
            svg,
            animate(t, tapAge) {
              let swing = Math.sin((t * TWO_PI) / 3.4) * 7.0;
              let sub = Math.sin(((t - 0.25) * TWO_PI) / 3.4) * 9.5;
              if (tapAge !== null && tapAge < 1.1) {
                const u = tapAge / 1.1;
                swing += Math.exp(-u * 2.8) * Math.sin(u * TWO_PI * 2.2) * 20;
                sub += Math.exp(-u * 2.4) * Math.sin((u - 0.06) * TWO_PI * 2.2) * 24;
              }
              pendulum.setAttribute("transform", `rotate(${swing.toFixed(2)} 0 -15)`);
              subStar.setAttribute("transform", `rotate(${sub.toFixed(2)} 4.5 -1.5)`);
              dot.setAttribute("opacity", (0.35 + 0.65 * (0.5 + 0.5 * Math.sin((t * TWO_PI) / 2.2))).toFixed(2));
            },
          };
        },
      },
      {
        id: "mochi-sleepy-ghost-live",
        cat: "sky",
        num: "#12",
        name: "飘飘打盹小幽灵团",
        desc: "一笔画扁圆软绵小幽灵，平时轻盈浮沉冒小 z；戳一下害羞睁大豆豆眼轻轻一抖。",
        sampleText: "呼呼…偷偷在角落里飘一会儿 ☁️",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          root.appendChild(el("path", { d: "M-13,8 C-15,0 -13,-11 0,-11 C13,-11 15,0 13,8 Q9.5,10.5 6.5,7.8 Q3.2,10.5 0,7.8 Q-3.2,10.5 -6.5,7.8 Q-9.5,10.5 -13,8 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          const bL = el("circle", { cx: -7.5, cy: 2.2, r: 3.3, fill: p.blush, opacity: "0.75" });
          const bR = el("circle", { cx: 7.5, cy: 2.2, r: 3.3, fill: p.blush, opacity: "0.75" });
          root.appendChild(bL); root.appendChild(bR);
          const sleepy = el("g", { fill: "none", stroke: p.stroke, "stroke-width": "1.55", "stroke-linecap": "round" });
          sleepy.appendChild(el("path", { d: "M-7.2,0.8 Q-5.5,2.4 -3.8,0.8" }));
          sleepy.appendChild(el("path", { d: "M3.8,0.8 Q5.5,2.4 7.2,0.8" }));
          root.appendChild(sleepy);
          const awake = el("g", { opacity: "0" });
          awake.appendChild(el("circle", { cx: -5.5, cy: 1.0, r: 1.55, fill: p.stroke }));
          awake.appendChild(el("circle", { cx: 5.5, cy: 1.0, r: 1.55, fill: p.stroke }));
          root.appendChild(awake);
          const zMark = el("text", { x: 11.5, y: -9, "font-size": "8.5", "font-weight": "700", fill: p.stroke, opacity: "0.65" });
          zMark.textContent = "z";
          svg.appendChild(root); svg.appendChild(zMark);
          return {
            svg,
            animate(t, tapAge) {
              let ty = Math.sin((t * TWO_PI) / 2.8) * 2.4, tx = 0, rot = Math.cos((t * TWO_PI) / 2.8) * 2.5, isAwake = false;
              if (tapAge !== null && tapAge < 0.85) {
                const u = tapAge / 0.85;
                tx = Math.sin(u * Math.PI * 6) * (1 - u) * 2.2;
                ty -= Math.sin(u * Math.PI) * 2.8;
                isAwake = u < 0.88;
              }
              root.setAttribute("transform", `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) rotate(${rot.toFixed(2)} 0 0)`);
              sleepy.setAttribute("opacity", isAwake ? "0" : "1");
              awake.setAttribute("opacity", isAwake ? "1" : "0");
              bL.setAttribute("opacity", isAwake ? "0.96" : "0.75");
              bR.setAttribute("opacity", isAwake ? "0.96" : "0.75");
              const zp = frac(t / 2.6);
              zMark.setAttribute("transform", `translate(${(zp * 3.5).toFixed(1)} ${(-zp * 7).toFixed(1)})`);
              zMark.setAttribute("opacity", isAwake ? "0" : (Math.sin(zp * Math.PI) * 0.68).toFixed(2));
            },
          };
        },
      },
      {
        id: "mochi-cloud-live",
        cat: "sky",
        num: "#13",
        name: "摇曳软云朵团",
        desc: "蓬蓬一笔画软云大福，下方垂着两颗小水滴轻轻摇晃；戳一下云朵 Q 弹 + 水滴轻落 + > <。",
        sampleText: "今天天气好好，送你一朵软云朵 ☁️",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 46" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const drops = el("g");
          drops.appendChild(el("path", { d: "M-5,10 Q-7,13.5 -5,14.5 Q-3,13.5 -5,10 Z", fill: p.whaleTint, stroke: p.stroke, "stroke-width": "1.3" }));
          drops.appendChild(el("path", { d: "M5,11 Q3,14.5 5,15.5 Q7,14.5 5,11 Z", fill: p.whaleTint, stroke: p.stroke, "stroke-width": "1.3" }));
          svg.appendChild(drops);
          root.appendChild(el("path", { d: "M-12,7 C-16.5,6.5 -18,1 -14,-2.2 C-14.2,-7.5 -8.5,-10.5 -4,-8.2 C-1,-12 6,-11.5 8,-7.5 C13.5,-8.2 17,-3.5 14.8,1.5 C16.5,4.8 14,7.5 10.5,7.5 C6,8.5 -7,8.5 -12,7 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("circle", { cx: -7.5, cy: 2.2, r: 3.0, fill: p.blush, opacity: "0.75" }));
          root.appendChild(el("circle", { cx: 7.5, cy: 2.2, r: 3.0, fill: p.blush, opacity: "0.75" }));
          const eyes = makeMochiEyes(p.stroke, 5.4, 1.0, 1.4, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              let ty = Math.sin((t * TWO_PI) / 3.0) * 1.8, sx = 1, sy = 1, dropY = Math.sin((t * TWO_PI) / 2.2) * 1.8, mode = "dots";
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                const d = Math.exp(-u * 4) * Math.sin(u * Math.PI * 3);
                sx += d * 0.10; sy -= d * 0.09;
                dropY = u * 5.0;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`);
              drops.setAttribute("transform", `translate(0 ${dropY.toFixed(2)})`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },
      {
        id: "mochi-flower-live",
        cat: "sky",
        num: "#14",
        name: "微摇小太阳花团",
        desc: "圆润麻薯小雏菊，花瓣轻轻慢悠悠微摇，花心是豆豆眼大腮红；戳一下开心地转个小圈！",
        sampleText: "愿你今天像小太阳花一样开心 🌼",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const petals = el("g");
          for (let i = 0; i < 8; i++) {
            const ang = i * 45;
            petals.appendChild(el("ellipse", {
              cx: 0, cy: -10.5, rx: 4.1, ry: 5.5,
              fill: p.fill, stroke: p.stroke, "stroke-width": "1.75",
              transform: `rotate(${ang})`,
            }));
          }
          root.appendChild(petals);
          root.appendChild(el("circle", { cx: 0, cy: 0, r: 9.2, fill: p.gold, stroke: p.stroke, "stroke-width": "1.8" }));
          root.appendChild(el("circle", { cx: -5.2, cy: 1.6, r: 2.3, fill: p.blush, opacity: "0.8" }));
          root.appendChild(el("circle", { cx: 5.2, cy: 1.6, r: 2.3, fill: p.blush, opacity: "0.8" }));
          const eyes = makeMochiEyes(p.stroke, 3.8, 0.5, 1.28, 1.4);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              let pRot = Math.sin((t * TWO_PI) / 4.2) * 10, s = 1, mode = "dots";
              if (tapAge !== null && tapAge < 0.85) {
                const u = tapAge / 0.85;
                pRot += (1 - Math.pow(1 - u, 3)) * 180;
                s = 1 + Math.sin(u * Math.PI) * 0.12;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              petals.setAttribute("transform", `rotate(${pRot.toFixed(1)})`);
              root.setAttribute("transform", `scale(${s.toFixed(3)})`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },

      // ==================== 4. 治愈小物 (4) ====================
      {
        id: "mochi-note-live",
        cat: "daily",
        num: "#15",
        name: "跳动麻薯小音符",
        desc: "圆润双八分小音符，随柔和节拍轻轻律动；戳一下欢快跳拍并冒出迷你小音符 ♪。",
        sampleText: "耳机里刚好放到超喜欢的那首歌 🎵",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          root.appendChild(el("path", { d: "M-5,6 V-11 L10,-14 V3", fill: "none", stroke: p.stroke, "stroke-width": "2.1" }));
          root.appendChild(el("path", { d: "M-5,-7 L10,-10", fill: "none", stroke: p.stroke, "stroke-width": "2.1" }));
          root.appendChild(el("ellipse", { cx: -8.8, cy: 6.5, rx: 4.8, ry: 3.8, fill: p.accent, stroke: p.stroke, "stroke-width": "1.8", transform: "rotate(-15 -8.8 6.5)" }));
          root.appendChild(el("ellipse", { cx: 6.2, cy: 3.5, rx: 4.8, ry: 3.8, fill: p.gold, stroke: p.stroke, "stroke-width": "1.8", transform: "rotate(-15 6.2 3.5)" }));
          const mini = el("text", { x: -16, y: -6, "font-size": "9.5", "font-weight": "700", fill: p.stroke, opacity: "0" });
          mini.textContent = "♪";
          svg.appendChild(root); svg.appendChild(mini);
          return {
            svg,
            animate(t, tapAge) {
              const beat = Math.abs(Math.sin((t * TWO_PI) / 1.8));
              let ty = -beat * 2.2, rot = Math.sin((t * TWO_PI) / 1.8) * 5.5, s = 1;
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                ty -= Math.sin(u * Math.PI) * 5.0;
                rot = Math.sin(u * TWO_PI * 2) * 14;
                s = 1 + Math.sin(u * Math.PI) * 0.14;
                mini.setAttribute("opacity", Math.sin(u * Math.PI).toFixed(2));
                mini.setAttribute("transform", `translate(${(-u * 4).toFixed(1)} ${(-u * 7).toFixed(1)})`);
              } else mini.setAttribute("opacity", "0");
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})`);
            },
          };
        },
      },
      {
        id: "mochi-windchime-live",
        cat: "daily",
        num: "#16",
        name: "微风樱花小风铃",
        desc: "圆润玻璃小风铃 + 下方纸签随微风二次滞后摇曳；戳一下风铃叮当摇晃、纸签飘扬！",
        sampleText: "风一吹，小风铃就叮铃铃响起来 🎐",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 48" });
          const bell = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          bell.appendChild(el("line", { x1: 0, y1: -18, x2: 0, y2: -13, stroke: p.stroke, "stroke-width": "1.6" }));
          bell.appendChild(el("path", { d: "M-10,-2 C-10,-11 -5,-13.5 0,-13.5 C5,-13.5 10,-11 10,-2 C10,1 -10,1 -10,-2 Z", fill: p.whaleTint, "fill-opacity": "0.75", stroke: p.stroke, "stroke-width": "1.8" }));
          bell.appendChild(el("path", { d: "M-5.5,-9.5 Q-3,-11.2 -1,-9.8", fill: "none", stroke: "#FFFFFF", "stroke-width": "1.6" }));
          bell.appendChild(el("circle", { cx: 0, cy: 1.5, r: 2.0, fill: p.gold, stroke: p.stroke, "stroke-width": "1.4" }));
          const tag = el("g");
          tag.appendChild(el("line", { x1: 0, y1: 3.5, x2: 0, y2: 7, stroke: p.stroke, "stroke-width": "1.3" }));
          tag.appendChild(el("rect", { x: -3.2, y: 7, width: 6.4, height: 11.5, rx: 1.8, fill: p.blush, stroke: p.stroke, "stroke-width": "1.5" }));
          bell.appendChild(tag);
          svg.appendChild(bell);
          return {
            svg,
            animate(t, tapAge) {
              let bSwing = Math.sin((t * TWO_PI) / 3.4) * 5.5;
              let tSwing = Math.sin(((t - 0.3) * TWO_PI) / 3.4) * 11;
              if (tapAge !== null && tapAge < 1.15) {
                const u = tapAge / 1.15;
                bSwing += Math.exp(-u * 2.5) * Math.sin(u * TWO_PI * 2.5) * 18;
                tSwing += Math.exp(-u * 2.2) * Math.sin((u - 0.08) * TWO_PI * 2.5) * 28;
              }
              bell.setAttribute("transform", `rotate(${bSwing.toFixed(2)} 0 -18)`);
              tag.setAttribute("transform", `rotate(${tSwing.toFixed(2)} 0 3.5)`);
            },
          };
        },
      },
      {
        id: "mochi-letter-live",
        cat: "daily",
        num: "#17",
        name: "胖翅膀飞翔小情书",
        desc: "圆角麻薯小信封配一对胖胖圆润小翅膀，平时轻轻扑扇着浮飞；戳一下翅膀欢快扑扇 + 冒小爱心！",
        sampleText: "扑棱扑棱！胖翅膀小情书飞到你身边 💌",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-26 -22 52 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });

          // Chubby mochi left & right wings
          const wingL = el("path", {
            d: "M-12.5,-1 C-17.5,-6.5 -23.5,-4.2 -22.5,0.2 C-24.2,3.4 -19.8,6.8 -15.5,5.2 C-13.5,6.5 -11.8,4.2 -12,1.5 Z",
            fill: p.fill, stroke: p.stroke, "stroke-width": "1.8",
          });
          const wingR = el("path", {
            d: "M12.5,-1 C17.5,-6.5 23.5,-4.2 22.5,0.2 C24.2,3.4 19.8,6.8 15.5,5.2 C13.5,6.5 11.8,4.2 12,1.5 Z",
            fill: p.fill, stroke: p.stroke, "stroke-width": "1.8",
          });
          root.appendChild(wingL);
          root.appendChild(wingR);

          root.appendChild(el("rect", { x: -13, y: -7.5, width: 26, height: 17, rx: 4.8, fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("path", { d: "M-11.5,-6 L0,2.4 L11.5,-6", fill: "none", stroke: p.stroke, "stroke-width": "1.65" }));
          root.appendChild(el("path", { d: "M0,1.2 C0,-0.6 -2.8,-1.5 -3.2,0.5 C-3.6,2.3 0,4.5 0,4.5 C0,4.5 3.6,2.3 3.2,0.5 C2.8,-1.5 0,-0.6 0,1.2 Z", fill: p.berry }));

          const popHeart = el("path", { d: "M0,-12 C0,-13.8 -2.6,-14.8 -3,-13 C-3.4,-11.2 0,-9 0,-9 C0,-9 3.4,-11.2 3,-13 C2.6,-14.8 0,-13.8 0,-12 Z", fill: p.berry, opacity: "0" });
          svg.appendChild(root); svg.appendChild(popHeart);
          return {
            svg,
            animate(t, tapAge) {
              let ty = Math.sin((t * TWO_PI) / 2.6) * 2.4, rot = Math.cos((t * TWO_PI) / 2.6) * 2.8, sx = 1, sy = 1;
              let flap = Math.sin((t * TWO_PI) / 1.3) * 12;
              if (tapAge !== null && tapAge < 0.78) {
                const u = tapAge / 0.78;
                const d = Math.exp(-u * 4) * Math.sin(u * Math.PI * 3);
                sx += d * 0.10; sy -= d * 0.09; ty -= Math.sin(u * Math.PI) * 4.2;
                flap = Math.sin(u * TWO_PI * 4) * 26;
                popHeart.setAttribute("opacity", Math.sin(u * Math.PI).toFixed(2));
                popHeart.setAttribute("transform", `translate(0 ${(-u * 8).toFixed(1)})`);
              } else popHeart.setAttribute("opacity", "0");
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`);
              wingL.setAttribute("transform", `rotate(${(-flap).toFixed(1)} -12.5 1)`);
              wingR.setAttribute("transform", `rotate(${flap.toFixed(1)} 12.5 1)`);
            },
          };
        },
      },
      {
        id: "mochi-star-live",
        cat: "daily",
        num: "#18",
        name: "奶黄圆嘟嘟胖星星",
        desc: "更浅柔的奶油鹅黄 + 超圆嘟嘟饱满星角大福，低位豆豆眼与大腮红；戳一下闪亮 Q 弹变 > <！",
        sampleText: "对着浅奶黄圆嘟嘟胖星星许个愿吧 ⭐",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Extra chubby, ultra-rounded plush star cushion silhouette
          root.appendChild(el("path", {
            d: "M0,-13.2 C3.4,-13.2 4.8,-7.6 6.8,-6.6 C8.8,-5.6 14.5,-6.2 15.2,-3.0 C15.9,0.2 11.2,3.4 10.6,5.6 C10.0,7.8 11.8,12.6 8.8,14.0 C5.8,15.4 2.4,11.6 0,11.6 C-2.4,11.6 -5.8,15.4 -8.8,14.0 C-11.8,12.6 -10.0,7.8 -10.6,5.6 C-11.2,3.4 -15.9,0.2 -15.2,-3.0 C-14.5,-6.2 -8.8,-5.6 -6.8,-6.6 C-4.8,-7.6 -3.4,-13.2 0,-13.2 Z",
            fill: p.softYellow, stroke: p.stroke, "stroke-width": "1.85",
          }));
          root.appendChild(el("circle", { cx: -6.0, cy: 2.5, r: 2.9, fill: p.blush, opacity: "0.78" }));
          root.appendChild(el("circle", { cx: 6.0, cy: 2.5, r: 2.9, fill: p.blush, opacity: "0.78" }));
          const eyes = makeMochiEyes(p.stroke, 4.4, 1.3, 1.38, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          const sp1 = el("circle", { cx: -14.5, cy: -11, r: 1.7, fill: p.accent });
          const sp2 = el("circle", { cx: 15, cy: -10, r: 1.5, fill: p.softYellow, stroke: p.stroke, "stroke-width": "0.9" });
          svg.appendChild(sp1); svg.appendChild(sp2); svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              let ty = Math.sin((t * TWO_PI) / 2.8) * 1.8, rot = Math.sin((t * TWO_PI) / 3.8) * 4.0, s = 1, mode = "dots";
              if (tapAge !== null && tapAge < 0.75) {
                const u = tapAge / 0.75;
                ty -= Math.sin(u * Math.PI) * 4.5;
                s = 1 + Math.sin(u * Math.PI) * 0.15;
                rot = Math.sin(u * TWO_PI * 2) * 10;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(3)})`);
              sp1.setAttribute("opacity", (0.3 + 0.7 * (0.5 + 0.5 * Math.sin((t * TWO_PI) / 1.9))).toFixed(2));
              sp2.setAttribute("opacity", (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(((t + 0.9) * TWO_PI) / 1.9))).toFixed(2));
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },

      // ==================== 5. 游乐园梦幻 (4) ====================
      {
        id: "mochi-balloon-live",
        cat: "park",
        num: "#19",
        name: "飘飘蝴蝶结气球团",
        desc: "圆滚滚粉嫩大气球大福 + 下方波浪细绳轻飘；戳一下开心向上浮一截 + > <！",
        sampleText: "牵着软萌小气球去游乐园玩吧 🎈",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 48" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const stringG = el("g");
          stringG.appendChild(el("path", { d: "M0,9.5 Q-2.5,14 0.5,17.5 Q3,20.5 0,23", fill: "none", stroke: p.stroke, "stroke-width": "1.4" }));
          root.appendChild(stringG);
          root.appendChild(el("path", { d: "M-2.2,8.5 L2.2,8.5 L0,11 Z", fill: p.accent, stroke: p.stroke, "stroke-width": "1.4" }));
          root.appendChild(el("path", { d: "M0,-12.5 C9,-12.5 13.5,-6 12.5,1 C11.5,7 5.5,9.2 0,9.2 C-5.5,9.2 -11.5,7 -12.5,1 C-13.5,-6 -9,-12.5 0,-12.5 Z", fill: p.blush, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("ellipse", { cx: -6.5, cy: -6.5, rx: 2.2, ry: 3.6, fill: "#FFFFFF", opacity: "0.7", transform: "rotate(22 -6.5 -6.5)" }));
          root.appendChild(el("circle", { cx: -6.4, cy: 2.4, r: 2.6, fill: p.berry, opacity: "0.42" }));
          root.appendChild(el("circle", { cx: 6.4, cy: 2.4, r: 2.6, fill: p.berry, opacity: "0.42" }));
          const eyes = makeMochiEyes(p.stroke, 4.6, 1.0, 1.38, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              let ty = Math.sin((t * TWO_PI) / 2.8) * 2.4, rot = Math.sin((t * TWO_PI) / 3.6) * 4.2, mode = "dots";
              if (tapAge !== null && tapAge < 0.78) {
                const u = tapAge / 0.78;
                ty -= Math.sin(u * Math.PI) * 6.5;
                rot = Math.sin(u * TWO_PI * 2) * 10;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(2)} 0 10)`);
              stringG.setAttribute("transform", `rotate(${(-rot * 0.6).toFixed(1)} 0 9.5)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },
      {
        id: "mochi-lollipop-live",
        cat: "park",
        num: "#20",
        name: "慢转彩虹棒棒糖团",
        desc: "圆嘟嘟糖果大福 + 双色旋涡糖面缓慢轻转；戳一下欢快多转一圈并切 > <！",
        sampleText: "甜甜的彩虹棒棒糖转呀转 🍭",
        align: "right",
        build(p) {
          const cid = `ml-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -22 48 48" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("circle", { cx: 0, cy: -2, r: 12 }));
          defs.appendChild(cp); svg.appendChild(defs);
          root.appendChild(el("line", { x1: 0, y1: 10, x2: 0, y2: 21, stroke: p.stroke, "stroke-width": "2.2" }));
          const candy = el("g");
          candy.appendChild(el("circle", { cx: 0, cy: -2, r: 12, fill: p.fill }));
          const swirlWrap = el("g", { "clip-path": `url(#${cid})` });
          const swirl = el("g");
          swirl.appendChild(el("path", { d: "M0,-2 L0,-16 A14,14 0 0,1 14,-2 Z", fill: p.blush, opacity: "0.7" }));
          swirl.appendChild(el("path", { d: "M0,-2 L14,-2 A14,14 0 0,1 0,12 Z", fill: p.softYellow, opacity: "0.85" }));
          swirl.appendChild(el("path", { d: "M0,-2 L0,12 A14,14 0 0,1 -14,-2 Z", fill: p.whaleTint, opacity: "0.65" }));
          swirl.appendChild(el("path", { d: "M0,-2 L-14,-2 A14,14 0 0,1 0,-16 Z", fill: p.lavender, opacity: "0.65" }));
          swirlWrap.appendChild(swirl);
          candy.appendChild(swirlWrap);
          candy.appendChild(el("circle", { cx: 0, cy: -2, r: 12, fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(candy);
          root.appendChild(el("circle", { cx: -5.8, cy: 0.4, r: 2.5, fill: p.blush, opacity: "0.85" }));
          root.appendChild(el("circle", { cx: 5.8, cy: 0.4, r: 2.5, fill: p.blush, opacity: "0.85" }));
          const eyes = makeMochiEyes(p.stroke, 4.4, -1.0, 1.35, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              let spin = (t * 28) % 360, s = 1, mode = "dots";
              if (tapAge !== null && tapAge < 0.8) {
                const u = tapAge / 0.8;
                spin += (1 - Math.pow(1 - u, 3)) * 270;
                s = 1 + Math.sin(u * Math.PI) * 0.12;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              swirl.setAttribute("transform", `rotate(${spin.toFixed(1)} 0 -2)`);
              root.setAttribute("transform", `scale(${s.toFixed(3)})`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },
      {
        id: "mochi-unicorn-live",
        cat: "park",
        num: "#21",
        name: "闪角大福独角兽团",
        desc: "一笔画奶白小独角兽大福，头顶浅奶黄小独角配淡紫小鬃毛；戳一下独角闪星 + > <！",
        sampleText: "独角兽大福送你一点梦幻好运 ✨",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 46" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Horn
          root.appendChild(el("path", { d: "M-2.8,-9.2 L0,-18.5 L2.8,-9.2 Z", fill: p.softYellow, stroke: p.stroke, "stroke-width": "1.65" }));
          // Cute pastel mane curl
          root.appendChild(el("path", { d: "M-4.5,-9.5 C-1.5,-12.5 5,-11.5 6,-7.5 C3,-6.5 -1.5,-7 -4.5,-9.5 Z", fill: p.lavender, stroke: p.stroke, "stroke-width": "1.5" }));
          // Mochi outline with ears
          const uniD = "M-13.5,7 C-16,3.2 -15,-3 -12,-7 L-11,-12.5 C-9,-13.5 -6,-11 -5,-9 C-1.5,-9.8 1.5,-9.8 5,-9 C6,-11 9,-13.5 11,-12.5 L12,-7 C15,-3 16,3.2 13.5,7 C10.5,9.2 -10.5,9.2 -13.5,7 Z";
          root.appendChild(el("path", { d: uniD, fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("circle", { cx: -7.5, cy: 2.2, r: 3.2, fill: p.blush, opacity: "0.75" }));
          root.appendChild(el("circle", { cx: 7.5, cy: 2.2, r: 3.2, fill: p.blush, opacity: "0.75" }));
          const eyes = makeMochiEyes(p.stroke, 5.6, 1.2, 1.45, 1.5);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkLeft); root.appendChild(eyes.winkBoth);
          const spark = el("path", { d: "M0,-21 L1.2,-18.5 L3.7,-17.3 L1.2,-16.1 L0,-13.6 L-1.2,-16.1 L-3.7,-17.3 L-1.2,-18.5 Z", fill: p.softYellow, stroke: p.stroke, "stroke-width": "1.0", opacity: "0" });
          svg.appendChild(root); svg.appendChild(spark);
          return {
            svg,
            animate(t, tapAge) {
              const br = Math.sin((t * TWO_PI) / 3.2);
              let sx = 1 + br * 0.028, sy = 1 - br * 0.03, ty = 0, mode = frac(t / 4.4) > 0.7 ? "winkLeft" : "dots";
              if (tapAge !== null && tapAge < 0.76) {
                const u = tapAge / 0.76;
                ty = -Math.sin(u * Math.PI) * 4.2;
                mode = u < 0.85 ? "winkBoth" : mode;
                spark.setAttribute("opacity", Math.sin(u * Math.PI).toFixed(2));
                spark.setAttribute("transform", `translate(0 ${(-u * 4).toFixed(1)})`);
              } else spark.setAttribute("opacity", "0");
              root.setAttribute("transform", `translate(0 ${(8.5 + ty).toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -8.5)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkLeft.setAttribute("opacity", mode === "winkLeft" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },
      {
        id: "mochi-crown-live",
        cat: "park",
        num: "#22",
        name: "珍珠奶糕小皇冠",
        desc: "圆嘟嘟浅奶黄小皇冠，顶上三颗小珍珠轻闪；戳一下 Q 弹亮晶晶 + 冒小星点！",
        sampleText: "今天也是被偏爱的小皇冠时刻 👑",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          root.appendChild(el("path", { d: "M-12,7.5 L-13.5,-5.5 Q-13.8,-8 -11,-6.5 L-5,-1.5 L-1.2,-10.5 Q0,-12.5 1.2,-10.5 L5,-1.5 L11,-6.5 Q13.8,-8 13.5,-5.5 L12,7.5 Q0,10 -12,7.5 Z", fill: p.softYellow, stroke: p.stroke, "stroke-width": "1.85" }));
          const p1 = el("circle", { cx: -12.2, cy: -8.5, r: 2.0, fill: p.fill, stroke: p.stroke, "stroke-width": "1.4" });
          const p2 = el("circle", { cx: 0, cy: -13.2, r: 2.3, fill: p.blush, stroke: p.stroke, "stroke-width": "1.4" });
          const p3 = el("circle", { cx: 12.2, cy: -8.5, r: 2.0, fill: p.fill, stroke: p.stroke, "stroke-width": "1.4" });
          root.appendChild(p1); root.appendChild(p2); root.appendChild(p3);
          root.appendChild(el("circle", { cx: 0, cy: 2.2, r: 2.2, fill: p.berry, opacity: "0.75" }));
          root.appendChild(el("circle", { cx: -6.5, cy: 3.0, r: 1.5, fill: p.whaleTint }));
          root.appendChild(el("circle", { cx: 6.5, cy: 3.0, r: 1.5, fill: p.whaleTint }));
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              const br = Math.sin((t * TWO_PI) / 3.0);
              let ty = br * 1.4, rot = Math.sin((t * TWO_PI) / 4.2) * 3.0, s = 1;
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                ty -= Math.sin(u * Math.PI) * 4.5;
                s = 1 + Math.sin(u * Math.PI) * 0.14;
                rot = Math.sin(u * TWO_PI * 2) * 10;
              }
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(3)})`);
              p2.setAttribute("opacity", (0.7 + 0.3 * Math.sin((t * TWO_PI) / 1.8)).toFixed(2));
            },
          };
        },
      },

      // ==================== 6. 森系果蔬 (4) ====================
      {
        id: "mochi-mushroom-live",
        cat: "forest",
        num: "#23",
        name: "波点软萌小蘑菇",
        desc: "圆嘟嘟浅粉波点伞盖 + 胖胖白蘑菇柄大福，微微摇摆呼吸；戳一下 Q 弹小蹦 + > <！",
        sampleText: "雨后在角落冒出一朵软软小蘑菇 🍄",
        align: "left",
        build(p) {
          const cid = `mm-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const capD = "M-15,-1 C-16,-10 -8,-14.5 0,-14.5 C8,-14.5 16,-10 15,-1 C11,1.5 -11,1.5 -15,-1 Z";
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("path", { d: capD }));
          defs.appendChild(cp); svg.appendChild(defs);
          // Stem
          root.appendChild(el("path", { d: "M-8.5,0 C-10,5 -9.5,9 -7,10.5 C-3,11.5 3,11.5 7,10.5 C9.5,9 10,5 8.5,0 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          // Cap with clipped dots
          root.appendChild(el("path", { d: capD, fill: p.berry, opacity: "0.78" }));
          const dots = el("g", { "clip-path": `url(#${cid})` });
          dots.appendChild(el("circle", { cx: -7.5, cy: -6.5, r: 2.8, fill: p.fill }));
          dots.appendChild(el("circle", { cx: 1.5, cy: -10.5, r: 3.1, fill: p.fill }));
          dots.appendChild(el("circle", { cx: 9.2, cy: -5.5, r: 2.5, fill: p.fill }));
          root.appendChild(dots);
          root.appendChild(el("path", { d: capD, fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("circle", { cx: -5.5, cy: 5.8, r: 2.1, fill: p.blush, opacity: "0.85" }));
          root.appendChild(el("circle", { cx: 5.5, cy: 5.8, r: 2.1, fill: p.blush, opacity: "0.85" }));
          const eyes = makeMochiEyes(p.stroke, 3.8, 4.6, 1.28, 1.4);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              const br = Math.sin((t * TWO_PI) / 3.1);
              let sx = 1 + br * 0.03, sy = 1 - br * 0.032, rot = Math.sin((t * TWO_PI) / 4.0) * 3.0, ty = 0, mode = "dots";
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                const d = Math.exp(-u * 4) * Math.sin(u * Math.PI * 3);
                sx += d * 0.14; sy -= d * 0.12; ty = -Math.sin(u * Math.PI) * 3.8;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 ${(11 + ty).toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -11)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },
      {
        id: "mochi-peach-live",
        cat: "forest",
        num: "#24",
        name: "摇叶粉嫩小蜜桃",
        desc: "圆润粉白渐变大福水蜜桃 + 头顶小绿叶轻轻晃动；戳一下叶子欢快一抖 + Q 弹 > <！",
        sampleText: "软软甜甜的水蜜桃大福来啦 🍑",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const leaf = el("path", { d: "M1,-10.5 C4,-16 11,-16 11.5,-11.5 C12,-7.5 5,-7.5 1,-10.5 Z", fill: p.leaf, stroke: p.stroke, "stroke-width": "1.65" });
          root.appendChild(leaf);
          root.appendChild(el("path", { d: "M0,-10.2 C-6,-13.5 -14.5,-7.5 -14,1 C-13.5,8.5 -5,11 0,10.5 C5,11 13.5,8.5 14,1 C14.5,-7.5 6,-13.5 0,-10.2 Z", fill: p.blush, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("circle", { cx: -7.2, cy: 3.0, r: 3.0, fill: p.berry, opacity: "0.42" }));
          root.appendChild(el("circle", { cx: 7.2, cy: 3.0, r: 3.0, fill: p.berry, opacity: "0.42" }));
          const eyes = makeMochiEyes(p.stroke, 5.2, 1.8, 1.4, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              const br = Math.sin((t * TWO_PI) / 3.2);
              let sx = 1 + br * 0.028, sy = 1 - br * 0.03, lRot = Math.sin((t * TWO_PI) / 2.6) * 8, mode = "dots";
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                const d = Math.exp(-u * 4) * Math.sin(u * Math.PI * 3);
                sx += d * 0.12; sy -= d * 0.11;
                lRot = Math.sin(u * TWO_PI * 3) * 22;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 10.5) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -10.5)`);
              leaf.setAttribute("transform", `rotate(${lRot.toFixed(1)} 1 -10.5)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },
      {
        id: "mochi-strawberry-live",
        cat: "forest",
        num: "#25",
        name: "眨眼圆润小草莓",
        desc: "胖嘟嘟小草莓大福 + 嫩绿小叶蒂，轻呼吸自然眨眼；戳一下 Q 弹变 > <！",
        sampleText: "摘一颗刚成熟的软软小草莓 🍓",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -22 48 44" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          root.appendChild(el("path", { d: "M0,-10 C-9,-10.5 -14,-4 -12.5,3 C-11,9 -4.5,12 0,12 C4.5,12 11,9 12.5,3 C14,-4 9,-10.5 0,-10 Z", fill: p.berry, opacity: "0.78", stroke: p.stroke, "stroke-width": "1.85" }));
          // Leaf crown
          const crown = el("path", { d: "M-8,-9.5 Q-4,-13 0,-10.5 Q4,-13 8,-9.5 Q4,-6.5 0,-8 Q-4,-6.5 -8,-9.5 Z", fill: p.leaf, stroke: p.stroke, "stroke-width": "1.65" });
          root.appendChild(crown);
          root.appendChild(el("circle", { cx: -6.5, cy: 3.0, r: 2.7, fill: p.fill, opacity: "0.45" }));
          root.appendChild(el("circle", { cx: 6.5, cy: 3.0, r: 2.7, fill: p.fill, opacity: "0.45" }));
          root.appendChild(el("circle", { cx: -7.5, cy: -2.2, r: 0.9, fill: p.softYellow }));
          root.appendChild(el("circle", { cx: 7.5, cy: -2.2, r: 0.9, fill: p.softYellow }));
          root.appendChild(el("circle", { cx: 0, cy: 7.5, r: 0.9, fill: p.softYellow }));
          const eyes = makeMochiEyes(p.stroke, 4.6, 1.8, 1.38, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              const br = Math.sin((t * TWO_PI) / 3.0);
              let sx = 1 + br * 0.028, sy = 1 - br * 0.03, rot = Math.sin((t * TWO_PI) / 4.2) * 2.8, mode = "dots";
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                const d = Math.exp(-u * 4) * Math.sin(u * Math.PI * 3);
                sx += d * 0.12; sy -= d * 0.11; rot = Math.sin(u * TWO_PI * 2) * 10;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 11.5) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -11.5)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
              eyes.dots.setAttribute("transform", `translate(0 1.8) scale(1 ${blinkScaleY((t + 0.9) / 3.7).toFixed(3)}) translate(0 -1.8)`);
            },
          };
        },
      },
      {
        id: "mochi-sprout-live",
        cat: "forest",
        num: "#26",
        name: "摇芽小盆栽大福",
        desc: "迷你暖陶小花盆 + 两片圆润小嫩芽一左一右轻轻摇摆；戳一下嫩芽欢快抖动 + > <！",
        sampleText: "长出两片嫩绿小芽，元气满满 🌱",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 46" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const sprout = el("g");
          sprout.appendChild(el("path", { d: "M0,-4 V-12", fill: "none", stroke: p.stroke, "stroke-width": "1.75" }));
          sprout.appendChild(el("path", { d: "M0,-11 C-3,-17 -10.5,-16.5 -9.5,-11.5 C-8.5,-7.5 -2,-8.5 0,-11 Z", fill: p.leaf, stroke: p.stroke, "stroke-width": "1.65" }));
          sprout.appendChild(el("path", { d: "M0,-11 C3,-17 10.5,-16.5 9.5,-11.5 C8.5,-7.5 2,-8.5 0,-11 Z", fill: p.leaf, stroke: p.stroke, "stroke-width": "1.65" }));
          root.appendChild(sprout);
          // Round pot
          root.appendChild(el("path", { d: "M-11,-3.5 H11 L9.2,9 C8.8,11.2 5.5,12 0,12 C-5.5,12 -8.8,11.2 -9.2,9 Z", fill: p.foxTint, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("rect", { x: -12.5, y: -6, width: 25, height: 4.5, rx: 2.2, fill: p.foxTint, stroke: p.stroke, "stroke-width": "1.8" }));
          root.appendChild(el("circle", { cx: -5.8, cy: 5.0, r: 2.3, fill: p.blush, opacity: "0.8" }));
          root.appendChild(el("circle", { cx: 5.8, cy: 5.0, r: 2.3, fill: p.blush, opacity: "0.8" }));
          const eyes = makeMochiEyes(p.stroke, 4.1, 3.8, 1.3, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              let spRot = Math.sin((t * TWO_PI) / 2.6) * 8, sx = 1, sy = 1, mode = "dots";
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                const d = Math.exp(-u * 4) * Math.sin(u * Math.PI * 3);
                sx += d * 0.10; sy -= d * 0.09;
                spRot = Math.sin(u * TWO_PI * 3) * 20;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 12) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -12)`);
              sprout.setAttribute("transform", `rotate(${spRot.toFixed(1)} 0 -5)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
            },
          };
        },
      },

      // ==================== 7. 魔法节日 (4) ====================
      {
        id: "mochi-wizard-hat-live",
        cat: "magic",
        num: "#27",
        name: "摇星软软魔法帽",
        desc: "弯尖淡紫小巫师帽大福，帽尖垂着一颗浅奶黄小星轻晃；戳一下帽子一弹冒魔法星光！",
        sampleText: "悄悄施一个今天超顺心的小魔法 ✨",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 46" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Brim + curved cone
          root.appendChild(el("path", { d: "M-16,7 C-16,4 -11,2.5 -9,2 L-4,-11 C-2,-16 6,-17 10,-12 C6,-12 4,-9 6,-3 L9,2 C11,2.5 16,4 16,7 C16,10.5 -16,10.5 -16,7 Z", fill: p.lavender, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("path", { d: "M-8.5,2.2 Q0,4.5 8.5,2.2", fill: "none", stroke: p.softYellow, "stroke-width": "2.6" }));
          const tipStar = el("g");
          tipStar.appendChild(el("line", { x1: 9.5, y1: -11.5, x2: 11, y2: -6, stroke: p.stroke, "stroke-width": "1.3" }));
          tipStar.appendChild(el("circle", { cx: 11.2, cy: -5.2, r: 2.4, fill: p.softYellow, stroke: p.stroke, "stroke-width": "1.3" }));
          root.appendChild(tipStar);
          const pop = el("circle", { cx: -12, cy: -10, r: 2.0, fill: p.softYellow, opacity: "0" });
          svg.appendChild(root); svg.appendChild(pop);
          return {
            svg,
            animate(t, tapAge) {
              let ty = Math.sin((t * TWO_PI) / 3.0) * 1.6, rot = Math.sin((t * TWO_PI) / 3.8) * 3.5;
              let sSwing = Math.sin(((t - 0.2) * TWO_PI) / 2.8) * 10;
              if (tapAge !== null && tapAge < 0.78) {
                const u = tapAge / 0.78;
                ty -= Math.sin(u * Math.PI) * 5.0;
                rot = Math.sin(u * TWO_PI * 2) * 11;
                sSwing = Math.sin(u * TWO_PI * 3) * 26;
                pop.setAttribute("opacity", Math.sin(u * Math.PI).toFixed(2));
                pop.setAttribute("transform", `translate(${(-u * 4).toFixed(1)} ${(-u * 6).toFixed(1)})`);
              } else pop.setAttribute("opacity", "0");
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(2)})`);
              tipStar.setAttribute("transform", `rotate(${sSwing.toFixed(1)} 9.5 -11.5)`);
            },
          };
        },
      },
      {
        id: "mochi-potion-live",
        cat: "magic",
        num: "#28",
        name: "冒泡爱心药水瓶",
        desc: "圆肚肚粉彩小药水瓶，瓶内小气泡缓缓上浮；戳一下瓶身轻轻一晃、冒出一颗小爱心！",
        sampleText: "补充一瓶 100% 快乐魔法药水 🧪",
        align: "right",
        build(p) {
          const cid = `mpo-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -24 48 46" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const flaskD = "M-4,-11 V-6.5 C-11,-4.5 -13.5,2 -11.5,7.5 C-9.5,11.5 9.5,11.5 11.5,7.5 C13.5,2 11,-4.5 4,-6.5 V-11 Z";
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("path", { d: flaskD }));
          defs.appendChild(cp); svg.appendChild(defs);
          // Cork
          root.appendChild(el("rect", { x: -3.2, y: -15.5, width: 6.4, height: 4.8, rx: 1.5, fill: p.caramel, stroke: p.stroke, "stroke-width": "1.6" }));
          root.appendChild(el("path", { d: flaskD, fill: p.fill }));
          const liquid = el("g", { "clip-path": `url(#${cid})` });
          liquid.appendChild(el("path", { d: "M-15,0 Q-7,-2.2 0,0 Q7,2.2 15,0 L15,14 L-15,14 Z", fill: p.blush, opacity: "0.88" }));
          const b1 = el("circle", { cx: -4, cy: 6, r: 1.6, fill: "#FFFFFF", opacity: "0.85" });
          const b2 = el("circle", { cx: 3.5, cy: 8, r: 1.3, fill: "#FFFFFF", opacity: "0.85" });
          liquid.appendChild(b1); liquid.appendChild(b2);
          root.appendChild(liquid);
          root.appendChild(el("path", { d: flaskD, fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("rect", { x: -5.5, y: -12, width: 11, height: 2.5, rx: 1.2, fill: p.fill, stroke: p.stroke, "stroke-width": "1.5" }));
          const heart = el("path", { d: "M0,-18 C0,-19.5 -2.3,-20.3 -2.7,-18.8 C-3,-17.2 0,-15.2 0,-15.2 C0,-15.2 3,-17.2 2.7,-18.8 C2.3,-20.3 0,-19.5 0,-18 Z", fill: p.berry, opacity: "0" });
          svg.appendChild(root); svg.appendChild(heart);
          return {
            svg,
            animate(t, tapAge) {
              const p1 = frac(t / 2.2), p2 = frac((t + 1.1) / 2.2);
              b1.setAttribute("cy", (8 - p1 * 8).toFixed(1));
              b1.setAttribute("opacity", (Math.sin(p1 * Math.PI) * 0.9).toFixed(2));
              b2.setAttribute("cy", (9 - p2 * 8).toFixed(1));
              b2.setAttribute("opacity", (Math.sin(p2 * Math.PI) * 0.9).toFixed(2));
              let rot = Math.sin((t * TWO_PI) / 3.4) * 4.5, ty = Math.sin((t * TWO_PI) / 2.8) * 1.4;
              if (tapAge !== null && tapAge < 0.78) {
                const u = tapAge / 0.78;
                rot = Math.sin(u * TWO_PI * 3) * 14;
                ty -= Math.sin(u * Math.PI) * 3.5;
                heart.setAttribute("opacity", Math.sin(u * Math.PI).toFixed(2));
                heart.setAttribute("transform", `translate(0 ${(-u * 6).toFixed(1)})`);
              } else heart.setAttribute("opacity", "0");
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(2)})`);
            },
          };
        },
      },
      {
        id: "mochi-gift-live",
        cat: "magic",
        num: "#29",
        name: "蝴蝶结小礼物盒",
        desc: "圆角软萌小礼盒 + 顶上大蝴蝶结微微抖动；戳一下礼盒开心一蹦并冒出小星光！",
        sampleText: "拆开一份藏着惊喜的小礼物盒 🎁",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 46" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          root.appendChild(el("rect", { x: -11.5, y: -5.5, width: 23, height: 16.5, rx: 4.0, fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("rect", { x: -2.4, y: -5.5, width: 4.8, height: 16.5, fill: p.blush }));
          root.appendChild(el("rect", { x: -11.5, y: 0.5, width: 23, height: 4.2, fill: p.blush }));
          root.appendChild(el("rect", { x: -11.5, y: -5.5, width: 23, height: 16.5, rx: 4.0, fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          const bow = el("g");
          bow.appendChild(el("path", { d: "M0,-6.5 C-3,-13.5 -10.5,-12.5 -9.5,-7.8 C-8.5,-4.5 -2,-5.5 0,-6.5 Z", fill: p.accent, stroke: p.stroke, "stroke-width": "1.7" }));
          bow.appendChild(el("path", { d: "M0,-6.5 C3,-13.5 10.5,-12.5 9.5,-7.8 C8.5,-4.5 2,-5.5 0,-6.5 Z", fill: p.accent, stroke: p.stroke, "stroke-width": "1.7" }));
          bow.appendChild(el("circle", { cx: 0, cy: -6.5, r: 2.0, fill: p.berry, stroke: p.stroke, "stroke-width": "1.4" }));
          root.appendChild(bow);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              const pIdle = frac(t / 3.6);
              let rot = pIdle > 0.78 ? Math.sin(((pIdle - 0.78) / 0.22) * TWO_PI * 2) * 5.5 : 0;
              let ty = 0, sx = 1, sy = 1;
              if (tapAge !== null && tapAge < 0.74) {
                const u = tapAge / 0.74;
                const d = Math.exp(-u * 4) * Math.sin(u * Math.PI * 3);
                sx += d * 0.13; sy -= d * 0.11; ty = -Math.sin(u * Math.PI) * 4.8;
                rot = Math.sin(u * TWO_PI * 2) * 10;
              }
              root.setAttribute("transform", `translate(0 ${(11 + ty).toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -11)`);
            },
          };
        },
      },
      {
        id: "mochi-snowman-live",
        cat: "magic",
        num: "#30",
        name: "围巾晃晃小雪人团",
        desc: "两团叠加的圆润大福小雪人，暖粉围巾尾巴随微风轻摆；戳一下开心 Q 弹切 > <！",
        sampleText: "冬日暖围巾小雪人来报到 ⛄",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 46" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Snowman double-mochi silhouette
          root.appendChild(el("path", {
            d: "M-12.5,8.5 C-14,4.5 -12.5,0 -8.5,-1.5 C-11.5,-4.2 -11,-11 -5,-13 C-1.5,-14 1.5,-14 5,-13 C11,-11 11.5,-4.2 8.5,-1.5 C12.5,0 14,4.5 12.5,8.5 C9.5,11 -9.5,11 -12.5,8.5 Z",
            fill: p.fill, stroke: p.stroke, "stroke-width": "1.85",
          }));
          // Scarf band + fluttering scarf tail
          const scarfTail = el("path", { d: "M6,-1.2 C10.5,-0.5 13.5,3.5 11.2,6.2 C9.5,7.2 7.2,4.2 5.5,1 Z", fill: p.berry, stroke: p.stroke, "stroke-width": "1.55" });
          root.appendChild(scarfTail);
          root.appendChild(el("rect", { x: -8.8, y: -3.2, width: 17.6, height: 3.6, rx: 1.8, fill: p.berry, stroke: p.stroke, "stroke-width": "1.55" }));
          root.appendChild(el("circle", { cx: -5.8, cy: -5.6, r: 2.3, fill: p.blush, opacity: "0.78" }));
          root.appendChild(el("circle", { cx: 5.8, cy: -5.6, r: 2.3, fill: p.blush, opacity: "0.78" }));
          const eyes = makeMochiEyes(p.stroke, 4.1, -7.2, 1.32, 1.45);
          root.appendChild(eyes.dots); root.appendChild(eyes.winkBoth);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              const br = Math.sin((t * TWO_PI) / 3.3);
              let sx = 1 + br * 0.025, sy = 1 - br * 0.028, sRot = Math.sin((t * TWO_PI) / 2.2) * 10, ty = 0, mode = "dots";
              if (tapAge !== null && tapAge < 0.72) {
                const u = tapAge / 0.72;
                const d = Math.exp(-u * 4) * Math.sin(u * Math.PI * 3);
                sx += d * 0.11; sy -= d * 0.10; ty = -Math.sin(u * Math.PI) * 3.8;
                sRot = Math.sin(u * TWO_PI * 3) * 22;
                mode = u < 0.85 ? "winkBoth" : "dots";
              }
              root.setAttribute("transform", `translate(0 ${(10.5 + ty).toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -10.5)`);
              scarfTail.setAttribute("transform", `rotate(${sRot.toFixed(1)} 6 -1)`);
              eyes.dots.setAttribute("opacity", mode === "dots" ? "1" : "0");
              eyes.winkBoth.setAttribute("opacity", mode === "winkBoth" ? "1" : "0");
              eyes.dots.setAttribute("transform", `translate(0 -7.2) scale(1 ${blinkScaleY((t + 0.5) / 3.8).toFixed(3)}) translate(0 7.2)`);
            },
          };
        },
      },
    ];
  const MECH_DEFS = [
      // ==================== 游乐园设施 (4) ====================
      {
        id: "mech-ferris-wheel",
        cat: "park",
        num: "#M01",
        name: "迷你小摩天轮",
        desc: "轮盘缓慢顺时针旋转，4 个马卡龙小轿厢反向同步保持重力垂直向下！戳一下温柔加速转一圈。",
        sampleText: "坐上小摩天轮看晚霞慢慢转呀转 🎡",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Stand legs behind wheel
          g.appendChild(el("path", { d: "M-9,18 L0,-1 L9,18", fill: "none", stroke: p.stroke, "stroke-width": "1.9" }));
          g.appendChild(el("line", { x1: -12, y1: 18, x2: 12, y2: 18, stroke: p.stroke, "stroke-width": "1.9" }));

          const wheel = el("g");
          wheel.appendChild(el("circle", { cx: 0, cy: -1, r: 13.5, fill: "none", stroke: p.stroke, "stroke-width": "1.8" }));
          wheel.appendChild(el("circle", { cx: 0, cy: -1, r: 8.5, fill: "none", stroke: p.stroke, "stroke-width": "1.1", opacity: "0.45" }));
          // Spokes
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2;
            wheel.appendChild(el("line", { x1: -Math.cos(a) * 13.5, y1: -1 - Math.sin(a) * 13.5, x2: Math.cos(a) * 13.5, y2: -1 + Math.sin(a) * 13.5, stroke: p.stroke, "stroke-width": "1.2", opacity: "0.65" }));
          }

          // 4 hanging gondolas that counter-rotate to stay upright!
          const cabColors = [p.pink, p.yellow, p.blue, p.mint];
          const cabs = [];
          for (let i = 0; i < 4; i++) {
            const ang = (i * Math.PI) / 2;
            const cx = Math.cos(ang) * 13.5;
            const cy = -1 + Math.sin(ang) * 13.5;
            const cab = el("g");
            cab.appendChild(el("line", { x1: 0, y1: 0, x2: 0, y2: 2.2, stroke: p.stroke, "stroke-width": "1.2" }));
            cab.appendChild(el("rect", { x: -3.4, y: 2.0, width: 6.8, height: 5.4, rx: 2.2, fill: cabColors[i], stroke: p.stroke, "stroke-width": "1.45" }));
            wheel.appendChild(cab);
            cabs.push({ el: cab, cx, cy });
          }

          g.appendChild(wheel);
          // Center hub star
          g.appendChild(el("circle", { cx: 0, cy: -1, r: 3.3, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.6" }));
          svg.appendChild(g);

          let extraAngle = 0;
          return {
            svg,
            animate(t, tapAge) {
              let boost = 0;
              if (tapAge !== null && tapAge < 1.8) {
                const u = tapAge / 1.8;
                boost = (1 - Math.pow(1 - u, 3)) * 90;
              }
              const deg = (t * 14 + boost) % 360;
              wheel.setAttribute("transform", `rotate(${deg.toFixed(2)} 0 -1)`);
              for (const c of cabs) {
                c.el.setAttribute("transform", `translate(${c.cx.toFixed(2)} ${c.cy.toFixed(2)}) rotate(${(-deg).toFixed(2)})`);
              }
            },
          };
        },
      },
      {
        id: "mech-carousel",
        cat: "park",
        num: "#M02",
        name: "微型旋转木马",
        desc: "条纹甜品伞棚下，两匹软萌小马沿着圆弧轨道左右交错巡游、一上一下波浪起伏！戳一下欢快提速。",
        sampleText: "音乐响起来啦，小木马一上一下转圈圈 🎠",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Center pole & base
          g.appendChild(el("line", { x1: 0, y1: -10, x2: 0, y2: 14, stroke: p.stroke, "stroke-width": "1.8" }));
          g.appendChild(el("rect", { x: -14.5, y: 12.5, width: 29, height: 4.5, rx: 2.2, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.75" }));

          // Two cute chubby carousel ponies moving gently & bobbing in opposite phase
          function makeHorse(bodyColor, maneColor) {
            const hg = el("g");
            hg.appendChild(el("line", { x1: 0, y1: -8, x2: 0, y2: 12, stroke: p.stroke, "stroke-width": "1.05", opacity: "0.65" }));
            // Soft fluffy tail
            hg.appendChild(el("path", { d: "M-4.6,0.5 C-7.2,-0.2 -8.2,2.2 -6.6,3.8 C-5.4,4.2 -4.6,2.8 -4.2,1.8 Z", fill: maneColor, stroke: p.stroke, "stroke-width": "1.25" }));
            // Cute rounded pony body + arched neck + snout + tiny ear + soft legs
            hg.appendChild(el("path", {
              d: "M-4.8,1.5 C-5.0,-1.0 -2.6,-1.6 0.4,-1.4 C1.6,-1.4 2.0,-4.4 3.4,-5.4 L4.2,-7.0 L4.9,-5.2 C6.4,-4.8 7.2,-3.2 6.4,-2.0 C5.6,-1.0 4.4,-1.4 3.8,-1.2 C4.6,0.4 4.2,3.2 3.0,4.2 L3.4,6.4 L2.0,6.4 L1.6,4.4 L-1.8,4.4 L-2.4,6.4 L-3.8,6.4 L-3.2,4.0 C-4.4,3.4 -4.8,2.6 -4.8,1.5 Z",
              fill: bodyColor, stroke: p.stroke, "stroke-width": "1.35",
            }));
            // Little saddle + dot eye
            hg.appendChild(el("path", { d: "M-2.2,-1.3 Q0,0.8 1.8,-1.3", fill: maneColor, stroke: p.stroke, "stroke-width": "1.1" }));
            hg.appendChild(el("circle", { cx: 4.8, cy: -3.5, r: 0.65, fill: p.stroke }));
            return hg;
          }
          const horseA = makeHorse(p.fill, p.pink);
          const horseB = makeHorse(p.fill, p.blue);
          const horsesLayer = el("g");
          horsesLayer.appendChild(horseB);
          horsesLayer.appendChild(horseA);
          g.appendChild(horsesLayer);

          // Scalloped carousel canopy roof
          g.appendChild(el("path", { d: "M-15.5,-7 L0,-17.5 L15.5,-7 Q11.5,-4.5 7.7,-7 Q3.8,-4.5 0,-7 Q-3.8,-4.5 -7.7,-7 Q-11.5,-4.5 -15.5,-7 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" }));
          g.appendChild(el("path", { d: "M-7.7,-7 L0,-17.5 L7.7,-7 Q3.8,-4.5 0,-7 Q-3.8,-4.5 -7.7,-7 Z", fill: p.pink, opacity: "0.85", stroke: p.stroke, "stroke-width": "1.5" }));
          const flag = el("path", { d: "M0,-17.5 V-21.5 L4.5,-20 L0,-18.5", fill: p.berry, stroke: p.stroke, "stroke-width": "1.3" });
          g.appendChild(flag);

          const note = el("text", { x: 12, y: -12, "font-size": "9", "font-weight": "700", fill: p.stroke, opacity: "0" });
          note.textContent = "♪";
          svg.appendChild(g); svg.appendChild(note);

          let ph = 0, lastT = 0;
          return {
            svg,
            animate(t, tapAge) {
              const dt = Math.min(0.08, Math.max(0, t - lastT));
              lastT = t;
              let speed = 0.55;
              if (tapAge !== null && tapAge < 1.6) {
                const u = tapAge / 1.6;
                speed += Math.sin(u * Math.PI) * 0.65;
                note.setAttribute("opacity", Math.sin(u * Math.PI).toFixed(2));
                note.setAttribute("transform", `translate(${(u * 4).toFixed(1)} ${(-u * 6).toFixed(1)})`);
              } else note.setAttribute("opacity", "0");

              ph = (ph + dt * speed) % TWO_PI;
              const xA = Math.sin(ph) * 9.0;
              const yA = Math.sin(ph * 2) * 2.2 + 2.2;
              const sA = Math.cos(ph) >= 0 ? 1 : -1;
              const zA = 0.86 + 0.14 * Math.cos(ph);

              const xB = Math.sin(ph + Math.PI) * 9.0;
              const yB = Math.sin((ph + Math.PI) * 2 + 1.2) * 2.2 + 2.2;
              const sB = Math.cos(ph + Math.PI) >= 0 ? 1 : -1;
              const zB = 0.86 + 0.14 * Math.cos(ph + Math.PI);

              horseA.setAttribute("transform", `translate(${xA.toFixed(2)} ${yA.toFixed(2)}) scale(${(sA * zA).toFixed(3)} ${zA.toFixed(3)})`);
              horseB.setAttribute("transform", `translate(${xB.toFixed(2)} ${yB.toFixed(2)}) scale(${(sB * zB).toFixed(3)} ${zB.toFixed(3)})`);
              flag.setAttribute("transform", `rotate(${(Math.sin(t * 2.2) * 5).toFixed(1)} 0 -17.5)`);
            },
          };
        },
      },
      {
        id: "mech-pirate-ship",
        cat: "park",
        num: "#M03",
        name: "摇摆小海盗船",
        desc: "在弧形底座支架上像真实海盗船一样自然摆荡；戳一下瞬间加速荡得更高再慢慢回稳！",
        sampleText: "哇呀——小海盗船荡到最高点啦 ⛵",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Swinging ship arm pivoted at (0, -13)
          const arm = el("g");
          arm.appendChild(el("line", { x1: 0, y1: -13, x2: -6, y2: 6, stroke: p.stroke, "stroke-width": "1.5" }));
          arm.appendChild(el("line", { x1: 0, y1: -13, x2: 6, y2: 6, stroke: p.stroke, "stroke-width": "1.5" }));
          // Cute rounded boat hull
          arm.appendChild(el("path", { d: "M-13,3 Q-10,12 0,12 Q10,12 13,3 Q6,6 0,6 Q-6,6 -13,3 Z", fill: p.warm, stroke: p.stroke, "stroke-width": "1.8" }));
          arm.appendChild(el("path", { d: "M-8,8.8 Q0,10.5 8,8.8", fill: "none", stroke: p.fill, "stroke-width": "1.5" }));
          // Tiny passenger mochi dot peeking out
          arm.appendChild(el("circle", { cx: -3.5, cy: 3.5, r: 2.3, fill: p.pink, stroke: p.stroke, "stroke-width": "1.3" }));
          arm.appendChild(el("circle", { cx: 3.5, cy: 3.5, r: 2.3, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.3" }));
          g.appendChild(arm);

          // A-frame support in front
          g.appendChild(el("path", { d: "M-11,17 L0,-13 L11,17", fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("line", { x1: -14, y1: 17, x2: 14, y2: 17, stroke: p.stroke, "stroke-width": "1.9" }));
          g.appendChild(el("circle", { cx: 0, cy: -13, r: 2.4, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.5" }));
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              let amp = 18;
              if (tapAge !== null && tapAge < 2.2) {
                const u = tapAge / 2.2;
                amp += Math.sin(u * Math.PI) * 18;
              }
              const deg = Math.sin((t * TWO_PI) / 3.6) * amp;
              arm.setAttribute("transform", `rotate(${deg.toFixed(2)} 0 -13)`);
            },
          };
        },
      },
      {
        id: "mech-claw",
        cat: "park",
        num: "#M04",
        name: "迷你抓娃娃机爪",
        desc: "小机械爪缓缓下降 → 轻轻合拢夹起一颗奶黄小团球 → 升回顶部循环；戳一下立刻开抓！",
        sampleText: "叮咚！抓到一颗软乎乎的小星星 🕹️",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Top rail
          g.appendChild(el("line", { x1: -14, y1: -18, x2: 14, y2: -18, stroke: p.stroke, "stroke-width": "2.0" }));
          const trolley = el("rect", { x: -4.5, y: -20.5, width: 9, height: 5, rx: 2, fill: p.blue, stroke: p.stroke, "stroke-width": "1.6" });
          const cable = el("line", { x1: 0, y1: -15.5, x2: 0, y2: -4, stroke: p.stroke, "stroke-width": "1.5" });

          const clawHead = el("g");
          const prongL = el("path", { d: "M-1.5,0 L-7,6.5 L-4,11.5", fill: "none", stroke: p.stroke, "stroke-width": "1.85" });
          const prongR = el("path", { d: "M1.5,0 L7,6.5 L4,11.5", fill: "none", stroke: p.stroke, "stroke-width": "1.85" });
          clawHead.appendChild(prongL);
          clawHead.appendChild(prongR);
          clawHead.appendChild(el("circle", { cx: 0, cy: 0, r: 2.8, fill: p.pink, stroke: p.stroke, "stroke-width": "1.6" }));

          const prize = el("g");
          // Chubby pale-yellow star plushie matching #18!
          prize.appendChild(el("path", {
            d: "M0,-5.8 C1.4,-5.8 2.0,-3.2 2.9,-2.8 C3.8,-2.4 6.2,-2.6 6.5,-1.2 C6.8,0.2 4.8,1.5 4.5,2.5 C4.2,3.5 5.0,5.5 3.6,6.1 C2.2,6.7 1.0,5.0 0,5.0 C-1.0,5.0 -2.2,6.7 -3.6,6.1 C-5.0,5.5 -4.2,3.5 -4.5,2.5 C-4.8,1.5 -6.8,0.2 -6.5,-1.2 C-6.2,-2.6 -3.8,-2.4 -2.9,-2.8 C-2.0,-3.2 -1.4,-5.8 0,-5.8 Z",
            fill: p.yellow, stroke: p.stroke, "stroke-width": "1.55",
          }));
          prize.appendChild(el("circle", { cx: -1.7, cy: 0.7, r: 0.75, fill: p.stroke }));
          prize.appendChild(el("circle", { cx: 1.7, cy: 0.7, r: 0.75, fill: p.stroke }));
          prize.appendChild(el("circle", { cx: -2.8, cy: 1.5, r: 1.1, fill: p.pink, opacity: "0.8" }));
          prize.appendChild(el("circle", { cx: 2.8, cy: 1.5, r: 1.1, fill: p.pink, opacity: "0.8" }));

          g.appendChild(cable);
          g.appendChild(prize);
          g.appendChild(clawHead);
          g.appendChild(trolley);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              // Gentle 6.8s cycle (tap plays a smooth 3.8s grab)
              const cyc = tapAge !== null && tapAge < 3.8 ? frac(tapAge / 3.8) : frac(t / 6.8);
              let clawY = -5, openDeg = 20, prizeY = 13.5;
              if (cyc < 0.34) {
                const u = 0.5 - 0.5 * Math.cos((cyc / 0.34) * Math.PI);
                clawY = -5 + u * 12.2;
                openDeg = 22;
                prizeY = 13.5;
              } else if (cyc < 0.48) {
                const u = (cyc - 0.34) / 0.14;
                clawY = 7.2;
                openDeg = 22 * (1 - u);
                prizeY = 13.5;
              } else if (cyc < 0.82) {
                const u = 0.5 - 0.5 * Math.cos(((cyc - 0.48) / 0.34) * Math.PI);
                clawY = 7.2 - u * 12.2;
                openDeg = 0;
                prizeY = clawY + 6.3;
              } else {
                const u = (cyc - 0.82) / 0.18;
                clawY = -5;
                openDeg = u * 22;
                prizeY = 1.3 + u * u * 12.2;
              }
              cable.setAttribute("y2", clawY.toFixed(1));
              clawHead.setAttribute("transform", `translate(0 ${clawY.toFixed(1)})`);
              prongL.setAttribute("transform", `rotate(${openDeg.toFixed(1)} -1.5 0)`);
              prongR.setAttribute("transform", `rotate(${(-openDeg).toFixed(1)} 1.5 0)`);
              prize.setAttribute("transform", `translate(0 ${prizeY.toFixed(1)})`);
            },
          };
        },
      },

      // ==================== 森系自然 (2) ====================
      {
        id: "mech-pinwheel",
        cat: "nature",
        num: "#M05",
        name: "阵风四叶纸风车",
        desc: "四片糖果色风车叶随微风自然变速转动（风起加速、风过慢停）；戳一下“呼”地吹起大风飞转！",
        sampleText: "呼——吹一口微风让小风车转起来 🌬️",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          g.appendChild(el("line", { x1: 0, y1: -2, x2: 0, y2: 19, stroke: p.stroke, "stroke-width": "2.0" }));
          const blades = el("g");
          const cols = [p.pink, p.yellow, p.blue, p.mint];
          for (let i = 0; i < 4; i++) {
            blades.appendChild(el("path", {
              d: "M0,0 C-1,-7 4,-13 10,-11 C12,-7 6,-2 0,0 Z",
              fill: cols[i], stroke: p.stroke, "stroke-width": "1.65",
              transform: `rotate(${i * 90})`,
            }));
          }
          const hub = el("g", { transform: "translate(0 -3)" });
          hub.appendChild(blades);
          hub.appendChild(el("circle", { cx: 0, cy: 0, r: 2.6, fill: p.fill, stroke: p.stroke, "stroke-width": "1.6" }));
          g.appendChild(hub);
          svg.appendChild(g);

          let angle = 0;
          let lastT = 0;
          return {
            svg,
            animate(t, tapAge) {
              const dt = Math.min(0.08, Math.max(0, t - lastT));
              lastT = t;
              // Natural gust speed wave
              let vel = 45 + 65 * Math.pow(0.5 + 0.5 * Math.sin((t * TWO_PI) / 4.2), 2);
              if (tapAge !== null && tapAge < 1.4) {
                vel += (1 - tapAge / 1.4) * 520;
              }
              angle = (angle + vel * dt) % 360;
              blades.setAttribute("transform", `rotate(${angle.toFixed(1)})`);
            },
          };
        },
      },
      {
        id: "mech-butterfly",
        cat: "nature",
        num: "#M06",
        name: "翻翅轻飞小蝴蝶",
        desc: "两对柔彩翅膀真实 3D 翻折扇动 + 沿着轻盈小 ∞ 字轨道飞舞；戳一下振翅加速！",
        sampleText: "一只软彩小蝴蝶停在了消息边上 🦋",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const fly = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const wingL = el("g");
          wingL.appendChild(el("path", { d: "M-1,-1 C-6,-11 -16,-9 -14,-1 C-12,3 -5,2 -1,1 Z", fill: p.lav, stroke: p.stroke, "stroke-width": "1.7" }));
          wingL.appendChild(el("path", { d: "M-1,1 C-7,2 -13,8 -9,11 C-5,12 -1,7 -1,2 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.7" }));
          const wingR = el("g");
          wingR.appendChild(el("path", { d: "M1,-1 C6,-11 16,-9 14,-1 C12,3 5,2 1,1 Z", fill: p.lav, stroke: p.stroke, "stroke-width": "1.7" }));
          wingR.appendChild(el("path", { d: "M1,1 C7,2 13,8 9,11 C5,12 1,7 1,2 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.7" }));
          fly.appendChild(wingL); fly.appendChild(wingR);
          fly.appendChild(el("ellipse", { cx: 0, cy: 1.5, rx: 1.8, ry: 6.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.6" }));
          fly.appendChild(el("path", { d: "M-0.5,-5 Q-3,-9 -5,-9.5 M0.5,-5 Q3,-9 5,-9.5", fill: "none", stroke: p.stroke, "stroke-width": "1.3" }));
          svg.appendChild(fly);

          return {
            svg,
            animate(t, tapAge) {
              const boost = tapAge !== null && tapAge < 0.9 ? 2.4 : 1.0;
              const flap = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * TWO_PI * 2.8 * boost));
              const fx = Math.sin((t * TWO_PI) / 4.2) * 3.8;
              const fy = Math.sin((t * TWO_PI) / 2.1) * 2.4;
              const rot = Math.cos((t * TWO_PI) / 4.2) * 8;
              wingL.setAttribute("transform", `scale(${flap.toFixed(3)} 1)`);
              wingR.setAttribute("transform", `scale(${flap.toFixed(3)} 1)`);
              fly.setAttribute("transform", `translate(${fx.toFixed(2)} ${fy.toFixed(2)}) rotate(${rot.toFixed(1)})`);
            },
          };
        },
      },

      // ==================== 魔法星空 (2) ====================
      {
        id: "mech-saturn",
        cat: "magic",
        num: "#M07",
        name: "前后绕轨小土星",
        desc: "迷你小卫星沿着倾斜星环真实公转——先从星球前面划过，再绕到星球背面被遮挡！戳一下轨道加速。",
        sampleText: "绕着你的小卫星一直在乖乖公转 🪐",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Back half of ring
          const backRing = el("path", { d: "M-17,3 A18,6.5 -18 0,1 17,-3", fill: "none", stroke: p.stroke, "stroke-width": "1.6", opacity: "0.7" });
          const moonBack = el("circle", { cx: 0, cy: 0, r: 2.8, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.4", opacity: "0" });
          // Planet
          const planet = el("circle", { cx: 0, cy: 0, r: 9.8, fill: p.lav, stroke: p.stroke, "stroke-width": "1.85" });
          const blush = el("circle", { cx: -4.2, cy: 1.5, r: 2.2, fill: p.pink, opacity: "0.75" });
          const blush2 = el("circle", { cx: 4.2, cy: 1.5, r: 2.2, fill: p.pink, opacity: "0.75" });
          // Front half of ring
          const frontRing = el("path", { d: "M-17,3 A18,6.5 -18 0,0 17,-3", fill: "none", stroke: p.stroke, "stroke-width": "1.85" });
          const moonFront = el("circle", { cx: 0, cy: 0, r: 2.8, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.4" });

          g.appendChild(backRing);
          g.appendChild(moonBack);
          g.appendChild(planet);
          g.appendChild(blush);
          g.appendChild(blush2);
          g.appendChild(frontRing);
          g.appendChild(moonFront);
          svg.appendChild(g);

          let orbit = 0, lastT = 0;
          return {
            svg,
            animate(t, tapAge) {
              const dt = Math.min(0.08, Math.max(0, t - lastT));
              lastT = t;
              const speed = (tapAge !== null && tapAge < 1.0) ? 5.8 : 1.5;
              orbit = (orbit + dt * speed) % TWO_PI;
              // Tilted ellipse coordinates
              const ex = Math.cos(orbit) * 17.5;
              const ey = Math.sin(orbit) * 6.4;
              const tilt = (-18 * Math.PI) / 180;
              const rx = ex * Math.cos(tilt) - ey * Math.sin(tilt);
              const ry = ex * Math.sin(tilt) + ey * Math.cos(tilt);
              const inFront = Math.sin(orbit) >= 0;
              moonFront.setAttribute("cx", rx.toFixed(2));
              moonFront.setAttribute("cy", ry.toFixed(2));
              moonFront.setAttribute("opacity", inFront ? "1" : "0");
              moonBack.setAttribute("cx", rx.toFixed(2));
              moonBack.setAttribute("cy", ry.toFixed(2));
              moonBack.setAttribute("opacity", inFront ? "0" : "1");
              g.setAttribute("transform", `translate(0 ${(Math.sin(t * 2.0) * 1.4).toFixed(2)})`);
            },
          };
        },
      },
      {
        id: "mech-hourglass",
        cat: "magic",
        num: "#M08",
        name: "180° 翻转小沙漏",
        desc: "上半球细沙水位慢慢下降、下半球渐渐堆起；戳一下整个沙漏优雅翻转 180° 重新计时！",
        sampleText: "把今天的好心情存进小沙漏里 ⏳",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Glass bulbs
          root.appendChild(el("path", { d: "M-9,-14 H9 C9,-5 2,-1.5 1,0 C2,1.5 9,5 9,14 H-9 C-9,5 -2,1.5 -1,0 C-2,-1.5 -9,-5 -9,-14 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" }));
          // Dynamic sand shapes
          const topSand = el("path", { fill: p.yellow });
          const botSand = el("path", { fill: p.yellow });
          const stream = el("line", { x1: 0, y1: 0, x2: 0, y2: 13, stroke: p.yellow, "stroke-width": "1.6" });
          root.appendChild(topSand);
          root.appendChild(botSand);
          root.appendChild(stream);
          // Re-stroke glass outline cleanly over sand
          root.appendChild(el("path", { d: "M-9,-14 H9 C9,-5 2,-1.5 1,0 C2,1.5 9,5 9,14 H-9 C-9,5 -2,1.5 -1,0 C-2,-1.5 -9,-5 -9,-14 Z", fill: "none", stroke: p.stroke, "stroke-width": "1.8" }));
          // Caps
          root.appendChild(el("rect", { x: -11.5, y: -16.5, width: 23, height: 3.2, rx: 1.6, fill: p.warm, stroke: p.stroke, "stroke-width": "1.6" }));
          root.appendChild(el("rect", { x: -11.5, y: 13.3, width: 23, height: 3.2, rx: 1.6, fill: p.warm, stroke: p.stroke, "stroke-width": "1.6" }));
          svg.appendChild(root);

          let cycleStart = 0;
          let flippedBase = 0;
          let lastTapStart = null;
          return {
            svg,
            animate(t, tapAge) {
              let rot = flippedBase;
              if (tapAge !== null && tapAge < 0.65) {
                const u = tapAge / 0.65;
                const ease = 1 - Math.pow(1 - u, 3);
                rot = flippedBase + ease * 180;
                if (lastTapStart === null) lastTapStart = t;
              } else if (lastTapStart !== null) {
                flippedBase = (flippedBase + 180) % 360;
                cycleStart = t;
                lastTapStart = null;
              }
              const prog = frac((t - cycleStart) / 6.0);
              const topW = 7.2 * (1 - prog);
              const topY = -2 - 9.5 * (1 - prog);
              topSand.setAttribute("d", `M${(-topW).toFixed(1)},${topY.toFixed(1)} H${topW.toFixed(1)} L0,-1 Z`);
              const botH = 9.5 * prog;
              botSand.setAttribute("d", `M-7.5,13 H7.5 L0,${(13 - botH).toFixed(1)} Z`);
              stream.setAttribute("opacity", prog < 0.96 ? "0.95" : "0");
              root.setAttribute("transform", `rotate(${rot.toFixed(1)})`);
            },
          };
        },
      },

      // ==================== 治愈日常 (2) ====================
      {
        id: "mech-toaster",
        cat: "daily",
        num: "#M09",
        name: "叮！弹跳烤面包机",
        desc: "复古圆润小烤面包机，每隔几秒“叮！”地把笑脸小吐司高高弹出来；戳一下立刻“叮！”弹一次！",
        sampleText: "叮——刚烤好的小吐司跳出来啦 🍞",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Popping toast behind machine body
          const toast = el("g");
          toast.appendChild(el("path", { d: "M-8.5,2 V-8 C-10,-11 -7,-13.5 -3,-12.5 C-1,-13 1,-13 3,-12.5 C7,-13.5 10,-11 8.5,-8 V2 Z", fill: p.warm, stroke: p.stroke, "stroke-width": "1.7" }));
          toast.appendChild(el("circle", { cx: -3.2, cy: -6.5, r: 1.1, fill: p.stroke }));
          toast.appendChild(el("circle", { cx: 3.2, cy: -6.5, r: 1.1, fill: p.stroke }));
          toast.appendChild(el("circle", { cx: -5.2, cy: -5.2, r: 1.6, fill: p.pink, opacity: "0.8" }));
          toast.appendChild(el("circle", { cx: 5.2, cy: -5.2, r: 1.6, fill: p.pink, opacity: "0.8" }));
          g.appendChild(toast);

          // Toaster body
          const body = el("g");
          body.appendChild(el("rect", { x: -13.5, y: -2, width: 27, height: 17, rx: 5.5, fill: p.mint, stroke: p.stroke, "stroke-width": "1.85" }));
          body.appendChild(el("line", { x1: -9, y1: 15, x2: -9, y2: 17.5, stroke: p.stroke, "stroke-width": "2.0" }));
          body.appendChild(el("line", { x1: 9, y1: 15, x2: 9, y2: 17.5, stroke: p.stroke, "stroke-width": "2.0" }));
          body.appendChild(el("circle", { cx: 8.2, cy: 7.5, r: 2.2, fill: p.fill, stroke: p.stroke, "stroke-width": "1.4" }));
          const lever = el("rect", { x: 13.5, y: 4, width: 3.5, height: 2.6, rx: 1.2, fill: p.pink, stroke: p.stroke, "stroke-width": "1.3" });
          body.appendChild(lever);
          g.appendChild(body);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              // Gentle toast rise -> cozy hold -> soft return (2.8s on tap, 6.5s idle)
              const pPop = tapAge !== null && tapAge < 2.8 ? frac(tapAge / 2.8) : frac(t / 6.5);
              let toastY = 4, leverY = 8, sy = 1, sx = 1;
              if (pPop < 0.22) {
                const u = pPop / 0.22;
                const ease = 1 - Math.pow(1 - u, 3);
                const bounce = Math.sin(u * Math.PI) * 1.4;
                toastY = 4 - ease * 10.2 - bounce;
                leverY = 8 - ease * 4.5;
                sx = 1 + Math.sin(u * Math.PI) * 0.04;
                sy = 1 - Math.sin(u * Math.PI) * 0.04;
              } else if (pPop < 0.72) {
                toastY = -6.2 + Math.sin(t * 2.2) * 0.35;
                leverY = 3.5;
              } else {
                const u = (pPop - 0.72) / 0.28;
                const ease = 0.5 - 0.5 * Math.cos(u * Math.PI);
                toastY = -6.2 + ease * 10.2;
                leverY = 3.5 + ease * 4.5;
              }
              toast.setAttribute("transform", `translate(0 ${toastY.toFixed(2)})`);
              lever.setAttribute("y", leverY.toFixed(1));
              body.setAttribute("transform", `translate(0 16) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(0 -16)`);
            },
          };
        },
      },
      {
        id: "mech-alarm-clock",
        cat: "daily",
        num: "#M10",
        name: "叮铃复古小闹钟",
        desc: "圆润双铃小闹钟，时针分针滴答轻走；戳一下顶上两只小铃铛疯狂敲响 + 闹钟原地小抖！",
        sampleText: "叮铃铃～到点休息喝口水啦 ⏰",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Bells
          const bellL = el("path", { d: "M-12,-7 C-14,-13 -8,-16.5 -4,-13 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.7" });
          const bellR = el("path", { d: "M12,-7 C14,-13 8,-16.5 4,-13 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.7" });
          const hammer = el("path", { d: "M0,-12 V-16.5 M-2.2,-16.5 H2.2", fill: "none", stroke: p.stroke, "stroke-width": "1.7" });
          root.appendChild(bellL); root.appendChild(bellR); root.appendChild(hammer);
          // Feet
          root.appendChild(el("line", { x1: -7, y1: 11, x2: -10, y2: 15, stroke: p.stroke, "stroke-width": "2.0" }));
          root.appendChild(el("line", { x1: 7, y1: 11, x2: 10, y2: 15, stroke: p.stroke, "stroke-width": "2.0" }));
          // Body & face
          root.appendChild(el("circle", { cx: 0, cy: 1, r: 12.2, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.85" }));
          root.appendChild(el("circle", { cx: 0, cy: 1, r: 9.2, fill: p.fill, stroke: p.stroke, "stroke-width": "1.2", opacity: "0.95" }));
          const hourHand = el("line", { x1: 0, y1: 1, x2: 0, y2: -3.5, stroke: p.stroke, "stroke-width": "1.8" });
          const minHand = el("line", { x1: 0, y1: 1, x2: 0, y2: -6.2, stroke: p.stroke, "stroke-width": "1.45" });
          root.appendChild(hourHand); root.appendChild(minHand);
          root.appendChild(el("circle", { cx: 0, cy: 1, r: 1.5, fill: p.berry }));
          svg.appendChild(root);

          return {
            svg,
            animate(t, tapAge) {
              // Calm ticking hands instead of frantic fast-forward
              const minDeg = (t * 10) % 360;
              const hourDeg = (t * 1.2) % 360;
              minHand.setAttribute("transform", `rotate(${minDeg.toFixed(1)} 0 1)`);
              hourHand.setAttribute("transform", `rotate(${hourDeg.toFixed(1)} 0 1)`);

              let rot = 0, ty = 0, hRot = 0;
              if (tapAge !== null && tapAge < 1.0) {
                const u = tapAge / 1.0;
                rot = Math.sin(u * TWO_PI * 3) * (1 - u) * 5.0;
                ty = -Math.sin(u * Math.PI) * 1.8;
                hRot = Math.sin(u * TWO_PI * 4) * (1 - u) * 12;
              }
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(2)} 0 1)`);
              hammer.setAttribute("transform", `rotate(${hRot.toFixed(1)} 0 -12)`);
            },
          };
        },
      },

      // ==================== 新增森系自然 (+2) ====================
      {
        id: "mech-bloom-bud",
        cat: "nature",
        num: "#M11",
        name: "慢绽放小花苞",
        desc: "粉嫩圆润花瓣从轻轻合拢 → 缓缓向外舒展盛开露出浅奶黄花心 → 再温柔微合呼吸；戳一下温柔盛开！",
        sampleText: "送你一朵正在慢慢绽放的小花 🌸",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Stem & tiny leaves
          g.appendChild(el("path", { d: "M0,4 V17", fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("path", { d: "M0,12 C-4,9 -9,10 -8.5,13.5 C-7.5,16 -2,15 0,12 Z", fill: p.mint, stroke: p.stroke, "stroke-width": "1.5" }));
          g.appendChild(el("path", { d: "M0,13 C4,10 9,11 8.5,14.5 C7.5,17 2,16 0,13 Z", fill: p.mint, stroke: p.stroke, "stroke-width": "1.5" }));

          const center = el("circle", { cx: 0, cy: -1, r: 4.5, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.5" });
          const pLeft = el("path", { d: "M0,3 C-7,1 -10,-8 -3,-13 C0,-10 1,-3 0,3 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.7" });
          const pRight = el("path", { d: "M0,3 C7,1 10,-8 3,-13 C0,-10 -1,-3 0,3 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.7" });
          const pMid = el("path", { d: "M0,3 C-5,-1 -6,-11 0,-14 C6,-11 5,-1 0,3 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.7" });
          g.appendChild(pMid);
          g.appendChild(center);
          g.appendChild(pLeft);
          g.appendChild(pRight);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              let open = 0.5 + 0.5 * Math.sin((t * TWO_PI) / 5.4);
              if (tapAge !== null && tapAge < 2.2) {
                const u = tapAge / 2.2;
                open = Math.max(open, Math.sin(u * Math.PI));
              }
              const deg = 6 + open * 36;
              pLeft.setAttribute("transform", `rotate(${(-deg).toFixed(1)} 0 3)`);
              pRight.setAttribute("transform", `rotate(${deg.toFixed(1)} 0 3)`);
              center.setAttribute("transform", `translate(0 ${(-open * 2.2).toFixed(2)}) scale(${(0.72 + open * 0.32).toFixed(2)})`);
              center.setAttribute("transform-origin", "0px -1px");
            },
          };
        },
      },
      {
        id: "mech-dew-leaf",
        cat: "nature",
        num: "#M12",
        name: "叶尖凝露小嫩叶",
        desc: "圆润嫩绿叶微微倾斜，叶尖凝聚出一颗透明小露珠慢慢变大 → 轻柔滴落循环；戳一下轻抖滴落！",
        sampleText: "清晨小叶子上滚落一颗晶莹露珠 🌿",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const leafG = el("g");
          leafG.appendChild(el("path", { d: "M-13,-7 C-6,-14 9,-11 13,2 C4,6 -9,3 -13,-7 Z", fill: p.mint, stroke: p.stroke, "stroke-width": "1.8" }));
          leafG.appendChild(el("path", { d: "M-11,-5 Q0,-4 10,1", fill: "none", stroke: p.stroke, "stroke-width": "1.3", opacity: "0.7" }));
          const drop = el("path", { d: "M0,0 C-2.4,3 -2.6,5.5 0,6.2 C2.6,5.5 2.4,3 0,0 Z", fill: p.blue, stroke: p.stroke, "stroke-width": "1.35" });
          g.appendChild(drop);
          g.appendChild(leafG);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const cyc = tapAge !== null && tapAge < 2.2 ? frac(0.55 + (tapAge / 2.2) * 0.45) : frac(t / 5.2);
              let leafRot = Math.sin((t * TWO_PI) / 4.2) * 4;
              let dx = 12.5, dy = 2.5, sc = 1, op = 1;
              if (cyc < 0.58) {
                const u = cyc / 0.58;
                sc = 0.25 + u * 0.75;
                leafRot += u * 5;
              } else {
                const u = (cyc - 0.58) / 0.42;
                dy = 2.5 + u * u * 13.5;
                op = 1 - Math.max(0, (u - 0.55) / 0.45);
                leafRot -= Math.sin(u * Math.PI) * 6;
              }
              leafG.setAttribute("transform", `rotate(${leafRot.toFixed(1)} -12 -6)`);
              drop.setAttribute("transform", `translate(${dx} ${dy.toFixed(1)}) scale(${sc.toFixed(2)})`);
              drop.setAttribute("opacity", op.toFixed(2));
            },
          };
        },
      },

      // ==================== 新增魔法星空 (+2) ====================
      {
        id: "mech-snowglobe",
        cat: "magic",
        num: "#M13",
        name: "摇雪魔法水晶球",
        desc: "圆润透明感小水晶球，里面细碎小星雪悠闲慢落；戳一下像摇雪花球一样轻晃，漫天小雪浮起！",
        sampleText: "轻轻摇一下，水晶球里又下雪啦 🔮",
        align: "left",
        build(p) {
          const cid = `sg-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("circle", { cx: 0, cy: -2, r: 12.2 }));
          defs.appendChild(cp); svg.appendChild(defs);

          const globe = el("g");
          globe.appendChild(el("circle", { cx: 0, cy: -2, r: 12.8, fill: p.blue, "fill-opacity": "0.35", stroke: p.stroke, "stroke-width": "1.8" }));
          const inside = el("g", { "clip-path": `url(#${cid})` });
          // Tiny snow hill & mini star tree inside
          inside.appendChild(el("path", { d: "M-14,7 Q0,3 14,7 L14,14 L-14,14 Z", fill: p.fill }));
          inside.appendChild(el("path", { d: "M0,-3 L4.5,5 H-4.5 Z", fill: p.mint, stroke: p.stroke, "stroke-width": "1.2" }));
          const flakes = [
            { x: -6.5, r: 1.0, prog: 0.1, sp: 0.10, cross: false },
            { x: 5.2, r: 1.2, prog: 0.45, sp: 0.12, cross: true },
            { x: -1.2, r: 1.1, prog: 0.72, sp: 0.09, cross: true },
            { x: 7.5, r: 0.9, prog: 0.28, sp: 0.13, cross: false },
            { x: -3.8, r: 0.85, prog: 0.88, sp: 0.11, cross: false },
          ].map((f) => {
            const node = f.cross
              ? el("path", { d: "M0,-1.8 V1.8 M-1.8,0 H1.8", stroke: "#FFFFFF", "stroke-width": "1.05", "stroke-linecap": "round" })
              : el("circle", { cx: 0, cy: 0, r: f.r, fill: "#FFFFFF" });
            inside.appendChild(node);
            return { el: node, ...f };
          });
          globe.appendChild(inside);
          // Specular arc on glass
          globe.appendChild(el("path", { d: "M-7.5,-9.5 Q-4,-12.2 -1,-11.5", fill: "none", stroke: "#FFFFFF", "stroke-width": "1.7" }));
          // Base
          globe.appendChild(el("path", { d: "M-9.5,9.5 H9.5 L11.5,15.5 Q0,17.5 -11.5,15.5 Z", fill: p.warm, stroke: p.stroke, "stroke-width": "1.75" }));
          g.appendChild(globe);
          svg.appendChild(g);

          let lastT = 0;
          return {
            svg,
            animate(t, tapAge) {
              const dt = Math.min(0.08, Math.max(0, t - lastT));
              lastT = t;
              let rot = 0, boost = 1;
              if (tapAge !== null && tapAge < 2.0) {
                const u = tapAge / 2.0;
                rot = Math.sin(u * TWO_PI * 1.25) * (1 - u) * 5.0;
                boost = 1 + Math.sin(u * Math.PI) * 0.55;
              }
              globe.setAttribute("transform", `rotate(${rot.toFixed(1)} 0 14)`);
              for (const f of flakes) {
                f.prog = frac(f.prog + dt * f.sp * boost);
                const fy = -12 + f.prog * 19;
                const fx = f.x + Math.sin(t * 1.2 + f.x) * 1.5;
                f.el.setAttribute("transform", `translate(${fx.toFixed(1)} ${fy.toFixed(1)})`);
                f.el.setAttribute("opacity", (Math.sin(f.prog * Math.PI) * 0.92).toFixed(2));
              }
            },
          };
        },
      },
      {
        id: "mech-spellbook",
        cat: "magic",
        num: "#M14",
        name: "自动翻页小魔法书",
        desc: "摊开的软萌小手账魔法书，书页每隔几秒温柔地从右向左翻过一页、飘起小星点；戳一下翻一页！",
        sampleText: "今天的故事又轻轻翻开新的一页 📖",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Book cover
          g.appendChild(el("path", { d: "M-16,10 Q-8,7 0,10 Q8,7 16,10 L14,-5 Q7,-7.5 0,-5 Q-7,-7.5 -14,-5 Z", fill: p.lav, stroke: p.stroke, "stroke-width": "1.8" }));
          // Left & right static pages
          g.appendChild(el("path", { d: "M-13.5,7.5 Q-6.8,5 0,7.5 V-6.5 Q-6.8,-9 -12.5,-6.5 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.5" }));
          g.appendChild(el("path", { d: "M13.5,7.5 Q6.8,5 0,7.5 V-6.5 Q6.8,-9 12.5,-6.5 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.5" }));
          // Turning page (scales horizontally from +1 to -1 around spine x=0!)
          const turnPage = el("path", { d: "M0,7.5 Q6.5,4.2 12.2,6.8 L11.5,-7 Q6.5,-9.5 0,-6.5 Z", fill: p.yellow, "fill-opacity": "0.55", stroke: p.stroke, "stroke-width": "1.45" });
          g.appendChild(turnPage);
          const star = el("path", { d: "M0,-14 L1.1,-11.5 L3.6,-10.4 L1.1,-9.3 L0,-6.8 L-1.1,-9.3 L-3.6,-10.4 L-1.1,-11.5 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.0" });
          g.appendChild(star);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const cyc = tapAge !== null && tapAge < 1.8 ? frac(tapAge / 1.8) : frac(t / 5.0);
              let flipScale = 1, liftY = 0, starOp = 0;
              if (cyc < 0.55) {
                const u = 0.5 - 0.5 * Math.cos((cyc / 0.55) * Math.PI);
                flipScale = 1 - u * 2; // +1 -> -1
                liftY = -Math.sin(u * Math.PI) * 3.0;
                starOp = Math.sin(u * Math.PI);
              } else {
                flipScale = 1;
                starOp = 0;
              }
              turnPage.setAttribute("transform", `translate(0 ${liftY.toFixed(2)}) scale(${flipScale.toFixed(3)} 1)`);
              turnPage.setAttribute("opacity", cyc < 0.55 ? "1" : "0");
              star.setAttribute("opacity", starOp.toFixed(2));
              star.setAttribute("transform", `translate(0 ${(-starOp * 4).toFixed(1)})`);
              g.setAttribute("transform", `translate(0 ${(Math.sin(t * 1.6) * 1.2).toFixed(2)})`);
            },
          };
        },
      },

      // ==================== 新增治愈日常 (+2) ====================
      {
        id: "mech-vinyl",
        cat: "daily",
        num: "#M15",
        name: "慢转黑胶小唱片机",
        desc: "圆角复古小唱机，黑胶盘温柔匀速旋转、偶冒一颗小音符；戳一下唱针轻点、多飘一颗音符！",
        sampleText: "放一张温柔老唱片慢慢听着聊天 🎵",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          g.appendChild(el("rect", { x: -15.5, y: -12, width: 31, height: 24, rx: 5.5, fill: p.warm, stroke: p.stroke, "stroke-width": "1.85" }));
          // Vinyl disc rotating around (-2.5, 0)
          const disc = el("g");
          disc.appendChild(el("circle", { cx: -2.5, cy: 0, r: 9.2, fill: "#6C6372", stroke: p.stroke, "stroke-width": "1.6" }));
          disc.appendChild(el("path", { d: "M-8,-4 A6.5,6.5 0 0,1 -1,-6.4", fill: "none", stroke: "#FFFFFF", "stroke-width": "1.0", opacity: "0.55" }));
          disc.appendChild(el("circle", { cx: -2.5, cy: 0, r: 3.6, fill: p.pink, stroke: p.stroke, "stroke-width": "1.1" }));
          disc.appendChild(el("circle", { cx: -2.5, cy: 0, r: 1.0, fill: p.fill }));
          g.appendChild(disc);
          // Tonearm
          const arm = el("g");
          arm.appendChild(el("circle", { cx: 10.5, cy: -6.5, r: 2.2, fill: p.fill, stroke: p.stroke, "stroke-width": "1.4" }));
          arm.appendChild(el("path", { d: "M10.5,-6.5 L9.5,3 L6.2,5.5", fill: "none", stroke: p.stroke, "stroke-width": "1.65" }));
          g.appendChild(arm);
          const note = el("text", { x: -12, y: -13, "font-size": "9", "font-weight": "700", fill: p.stroke });
          note.textContent = "♪";
          svg.appendChild(g); svg.appendChild(note);

          return {
            svg,
            animate(t, tapAge) {
              const deg = (t * 48) % 360;
              disc.setAttribute("transform", `rotate(${deg.toFixed(1)} -2.5 0)`);
              let armRot = Math.sin(t * 2.4) * 1.8;
              const np = tapAge !== null && tapAge < 1.4 ? frac(tapAge / 1.4) : frac(t / 3.8);
              if (tapAge !== null && tapAge < 0.8) {
                armRot -= Math.sin((tapAge / 0.8) * Math.PI) * 9;
              }
              arm.setAttribute("transform", `rotate(${armRot.toFixed(1)} 10.5 -6.5)`);
              note.setAttribute("transform", `translate(${(np * 5).toFixed(1)} ${(-np * 7).toFixed(1)})`);
              note.setAttribute("opacity", (Math.sin(np * Math.PI) * 0.85).toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-cuckoo",
        cat: "daily",
        num: "#M16",
        name: "探头咕咕小摆钟",
        desc: "迷你木屋小挂钟，金色小钟摆慢悠悠左右摆动；戳一下屋顶小窗“啾”地探出一只迷你小鸟！",
        sampleText: "整点报时！小圆鸟从钟窗探头问好 🕰️",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Pendulum underneath
          const pend = el("g");
          pend.appendChild(el("line", { x1: 0, y1: 7, x2: 0, y2: 17, stroke: p.stroke, "stroke-width": "1.5" }));
          pend.appendChild(el("circle", { cx: 0, cy: 17.5, r: 2.8, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.4" }));
          g.appendChild(pend);
          // House body
          g.appendChild(el("path", { d: "M-11,8 V-4 L0,-14 L11,-4 V8 Q0,10 -11,8 Z", fill: p.warm, stroke: p.stroke, "stroke-width": "1.8" }));
          // Roof eaves
          g.appendChild(el("path", { d: "M-14,-2.5 L0,-15.5 L14,-2.5", fill: "none", stroke: p.stroke, "stroke-width": "2.1" }));
          // Clock dial
          g.appendChild(el("circle", { cx: 0, cy: 3.2, r: 4.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.3" }));
          g.appendChild(el("path", { d: "M0,3.2 V0.8 M0,3.2 L2.2,3.2", fill: "none", stroke: p.stroke, "stroke-width": "1.2" }));
          // Arched window with clipPath so bird slides smoothly out of the doorway instead of popping
          const wcid = `ck-${uid++}`;
          const defs = el("defs");
          const wcp = el("clipPath", { id: wcid });
          wcp.appendChild(el("rect", { x: -12, y: -18, width: 24, height: 14.8 }));
          defs.appendChild(wcp);
          svg.appendChild(defs);

          g.appendChild(el("path", { d: "M-4.2,-3.2 V-7.2 A4.2,4.2 0 0,1 4.2,-7.2 V-3.2 Z", fill: "#6C606B", opacity: "0.78" }));
          const birdMask = el("g", { "clip-path": `url(#${wcid})` });
          const bird = el("g");
          bird.appendChild(el("path", { d: "M-3.4,-6.0 C-6.4,-7.8 -7.8,-5.4 -5.5,-4.0 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.2" }));
          bird.appendChild(el("path", { d: "M3.4,-6.0 C6.4,-7.8 7.8,-5.4 5.5,-4.0 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.2" }));
          bird.appendChild(el("path", { d: "M-3.6,-3.8 C-4.2,-6.5 -2.6,-9.0 -0.4,-9.2 L0.2,-10.8 L1.3,-9.1 C3.2,-8.6 4.2,-6.4 3.6,-3.8 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.35" }));
          bird.appendChild(el("circle", { cx: -1.5, cy: -6.5, r: 0.65, fill: p.stroke }));
          bird.appendChild(el("circle", { cx: 1.5, cy: -6.5, r: 0.65, fill: p.stroke }));
          bird.appendChild(el("path", { d: "M-1.1,-5.4 L1.1,-5.4 L0,-3.9 Z", fill: p.berry, stroke: p.stroke, "stroke-width": "0.9" }));
          birdMask.appendChild(bird);
          g.appendChild(birdMask);
          // Sill bar at window bottom
          g.appendChild(el("line", { x1: -5.2, y1: -3.2, x2: 5.2, y2: -3.2, stroke: p.stroke, "stroke-width": "1.6" }));
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const swing = Math.sin((t * TWO_PI) / 3.0) * 15;
              pend.setAttribute("transform", `rotate(${swing.toFixed(1)} 0 7)`);
              const cyc = tapAge !== null && tapAge < 3.0 ? frac(tapAge / 3.0) : frac(t / 7.2);
              let slide = 0, nod = 0;
              if (cyc < 0.16) {
                const u = cyc / 0.16;
                slide = 0.5 - 0.5 * Math.cos(u * Math.PI);
              } else if (cyc < 0.44) {
                slide = 1;
                nod = Math.sin(((cyc - 0.16) / 0.28) * TWO_PI) * 5;
              } else if (cyc < 0.60) {
                const u = (cyc - 0.44) / 0.16;
                slide = 0.5 + 0.5 * Math.cos(u * Math.PI);
              }
              const by = 8.2 - slide * 8.6;
              bird.setAttribute("transform", `translate(0 ${by.toFixed(2)}) rotate(${nod.toFixed(1)} 0 -5)`);
              bird.setAttribute("opacity", slide > 0.02 ? "1" : "0");
            },
          };
        },
      },

      // ==================== 海洋夏日 (4) ====================
      {
        id: "mech-lighthouse",
        cat: "ocean",
        num: "#M17",
        name: "扫光海边小灯塔",
        desc: "圆润条纹海边小灯塔，塔顶柔暖淡黄光束缓慢扫过夜空；戳一下灯塔亮起一圈温柔光晕！",
        sampleText: "海边小灯塔一直在亮着柔暖微光 🗼",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Soft rotating light beam
          const beam = el("path", { d: "M0,-9 L20,-15 L20,-3 Z", fill: p.yellow, opacity: "0.55" });
          const halo = el("circle", { cx: 0, cy: -9, r: 6.5, fill: p.yellow, opacity: "0.25" });
          g.appendChild(beam); g.appendChild(halo);
          // Tower body
          g.appendChild(el("path", { d: "M-8.5,15 L-5.5,-5 H5.5 L8.5,15 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" }));
          g.appendChild(el("path", { d: "M-6.8,4 H6.8 L7.5,9 H-7.5 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.3" }));
          // Lamp room & dome
          g.appendChild(el("rect", { x: -4.8, y: -12, width: 9.6, height: 6.8, rx: 1.5, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.6" }));
          g.appendChild(el("path", { d: "M-6,-12 Q0,-18.5 6,-12 Z", fill: p.berry, stroke: p.stroke, "stroke-width": "1.6" }));
          g.appendChild(el("line", { x1: -12, y1: 15, x2: 12, y2: 15, stroke: p.stroke, "stroke-width": "1.85" }));
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const sweep = Math.sin((t * TWO_PI) / 5.4);
              beam.setAttribute("transform", `scale(${sweep.toFixed(3)} 1)`);
              beam.setAttribute("opacity", (Math.abs(sweep) * 0.65).toFixed(2));
              let hOp = 0.25 + 0.2 * Math.sin(t * 2.0), hSc = 1;
              if (tapAge !== null && tapAge < 1.6) {
                const u = tapAge / 1.6;
                hOp = 0.25 + Math.sin(u * Math.PI) * 0.65;
                hSc = 1 + Math.sin(u * Math.PI) * 0.55;
              }
              halo.setAttribute("opacity", hOp.toFixed(2));
              halo.setAttribute("transform", `translate(0 -9) scale(${hSc.toFixed(2)}) translate(0 9)`);
            },
          };
        },
      },
      {
        id: "mech-jellyfish",
        cat: "ocean",
        num: "#M18",
        name: "收缩悠游小水母",
        desc: "马卡龙小水母伞盖缓慢收缩推进 → 舒展滑行，下方三条软触须滞后轻摆；戳一下优雅游高一点！",
        sampleText: "像深海小水母一样慢悠悠漂浮 🪼",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // 4 soft ribbon tentacles trailing gently
          const tent1 = el("path", { d: "M-7.5,2.5 C-9.5,7 -6,10 -7.8,14.5", fill: "none", stroke: p.pink, "stroke-width": "2.4" });
          const tent2 = el("path", { d: "M-2.5,3 C-4.2,8.5 -0.8,11.5 -2.2,16", fill: "none", stroke: p.blue, "stroke-width": "2.4" });
          const tent3 = el("path", { d: "M2.5,3 C4.2,8.5 0.8,11.5 2.2,16", fill: "none", stroke: p.lav, "stroke-width": "2.4" });
          const tent4 = el("path", { d: "M7.5,2.5 C9.5,7 6,10 7.8,14.5", fill: "none", stroke: p.pink, "stroke-width": "2.4" });
          const tLine1 = el("path", { d: "M-7.5,2.5 C-9.5,7 -6,10 -7.8,14.5", fill: "none", stroke: p.stroke, "stroke-width": "1.1", opacity: "0.7" });
          const tLine2 = el("path", { d: "M-2.5,3 C-4.2,8.5 -0.8,11.5 -2.2,16", fill: "none", stroke: p.stroke, "stroke-width": "1.1", opacity: "0.7" });
          const tLine3 = el("path", { d: "M2.5,3 C4.2,8.5 0.8,11.5 2.2,16", fill: "none", stroke: p.stroke, "stroke-width": "1.1", opacity: "0.7" });
          const tLine4 = el("path", { d: "M7.5,2.5 C9.5,7 6,10 7.8,14.5", fill: "none", stroke: p.stroke, "stroke-width": "1.1", opacity: "0.7" });
          const tg1 = el("g"), tg2 = el("g"), tg3 = el("g"), tg4 = el("g");
          tg1.appendChild(tent1); tg1.appendChild(tLine1);
          tg2.appendChild(tent2); tg2.appendChild(tLine2);
          tg3.appendChild(tent3); tg3.appendChild(tLine3);
          tg4.appendChild(tent4); tg4.appendChild(tLine4);
          root.appendChild(tg1); root.appendChild(tg2); root.appendChild(tg3); root.appendChild(tg4);

          // Wide chubby mochi jelly dome + scalloped skirt + big blush + cute low dot eyes
          const bell = el("g");
          bell.appendChild(el("path", {
            d: "M-13.5,1.5 C-15,-7.5 -8.5,-12.2 0,-12.2 C8.5,-12.2 15,-7.5 13.5,1.5 C12.2,4.2 9.2,4.2 7.2,2.4 C5.2,4.5 2.2,4.5 0,2.5 C-2.2,4.5 -5.2,4.5 -7.2,2.4 C-9.2,4.2 -12.2,4.2 -13.5,1.5 Z",
            fill: p.blue, "fill-opacity": "0.82", stroke: p.stroke, "stroke-width": "1.85",
          }));
          // Cute glossy highlight dot on top-left of mochi dome
          bell.appendChild(el("ellipse", { cx: -6.5, cy: -7.5, rx: 2.5, ry: 1.3, fill: "#FFFFFF", opacity: "0.8", transform: "rotate(-22 -6.5 -7.5)" }));
          bell.appendChild(el("circle", { cx: -7.2, cy: -2.2, r: 2.8, fill: p.pink, opacity: "0.85" }));
          bell.appendChild(el("circle", { cx: 7.2, cy: -2.2, r: 2.8, fill: p.pink, opacity: "0.85" }));
          bell.appendChild(el("circle", { cx: -4.8, cy: -3.2, r: 1.38, fill: p.stroke }));
          bell.appendChild(el("circle", { cx: 4.8, cy: -3.2, r: 1.38, fill: p.stroke }));
          root.appendChild(bell);
          svg.appendChild(root);

          return {
            svg,
            animate(t, tapAge) {
              const ph = (t * TWO_PI) / 4.0;
              let pulse = Math.sin(ph);
              let ty = -Math.sin(ph - 0.6) * 2.6;
              if (tapAge !== null && tapAge < 1.8) {
                const u = tapAge / 1.8;
                ty -= Math.sin(u * Math.PI) * 4.2;
                pulse += Math.sin(u * TWO_PI) * 0.45;
              }
              const sx = 1 - pulse * 0.065, sy = 1 + pulse * 0.075;
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)})`);
              bell.setAttribute("transform", `scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
              const sway = Math.sin(ph - 1.1) * 7.5;
              tg1.setAttribute("transform", `rotate(${sway.toFixed(1)} -7.5 2.5)`);
              tg2.setAttribute("transform", `rotate(${(-sway * 0.7).toFixed(1)} -2.5 3)`);
              tg3.setAttribute("transform", `rotate(${(sway * 0.7).toFixed(1)} 2.5 3)`);
              tg4.setAttribute("transform", `rotate(${(-sway).toFixed(1)} 7.5 2.5)`);
            },
          };
        },
      },
      {
        id: "mech-lifebuoy",
        cat: "ocean",
        num: "#M19",
        name: "随浪摇晃小救生圈",
        desc: "圆滚滚粉白条纹小救生圈浮在柔蓝波浪上轻轻晃动微转；戳一下顺浪轻快弹起一截！",
        sampleText: "套上软萌小救生圈去海边漂着吧 🛟",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const buoy = el("g");
          buoy.appendChild(el("circle", { cx: 0, cy: 1, r: 11.2, fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          // 4 pastel stripe bands
          buoy.appendChild(el("path", { d: "M-3,-10 A11.2,11.2 0 0,1 3,-10 L1.8,-4.6 A5.2,5.2 0 0,0 -1.8,-4.6 Z", fill: p.berry, stroke: p.stroke, "stroke-width": "1.2" }));
          buoy.appendChild(el("path", { d: "M-3,12 A11.2,11.2 0 0,0 3,12 L1.8,6.6 A5.2,5.2 0 0,1 -1.8,6.6 Z", fill: p.berry, stroke: p.stroke, "stroke-width": "1.2" }));
          buoy.appendChild(el("path", { d: "M-11,-2 A11.2,11.2 0 0,0 -11,4 L-5.6,2.8 A5.2,5.2 0 0,1 -5.6,-0.8 Z", fill: p.berry, stroke: p.stroke, "stroke-width": "1.2" }));
          buoy.appendChild(el("path", { d: "M11,-2 A11.2,11.2 0 0,1 11,4 L5.6,2.8 A5.2,5.2 0 0,0 5.6,-0.8 Z", fill: p.berry, stroke: p.stroke, "stroke-width": "1.2" }));
          buoy.appendChild(el("circle", { cx: 0, cy: 1, r: 5.2, fill: p.blue, "fill-opacity": "0.35", stroke: p.stroke, "stroke-width": "1.7" }));
          g.appendChild(buoy);
          const wave = el("path", { d: "M-17,12.5 Q-11,9.5 -5,12.5 Q1,15.5 7,12.5 Q13,9.5 18,12.5", fill: "none", stroke: p.blue, "stroke-width": "2.4" });
          const waveLine = el("path", { d: "M-17,12.5 Q-11,9.5 -5,12.5 Q1,15.5 7,12.5 Q13,9.5 18,12.5", fill: "none", stroke: p.stroke, "stroke-width": "1.15", opacity: "0.6" });
          g.appendChild(wave); g.appendChild(waveLine);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const ph = (t * TWO_PI) / 3.8;
              let ty = Math.sin(ph) * 1.8, rot = Math.cos(ph) * 10;
              if (tapAge !== null && tapAge < 1.5) {
                const u = tapAge / 1.5;
                ty -= Math.sin(u * Math.PI) * 3.8;
                rot += (1 - Math.pow(1 - u, 3)) * 90;
              }
              buoy.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(1)} 0 1)`);
              const wx = Math.sin(ph) * 1.6;
              wave.setAttribute("transform", `translate(${wx.toFixed(1)} 0)`);
              waveLine.setAttribute("transform", `translate(${wx.toFixed(1)} 0)`);
            },
          };
        },
      },
      {
        id: "mech-paper-boat",
        cat: "ocean",
        num: "#M20",
        name: "随浪摇曳小纸船",
        desc: "软萌折纸小船浮在柔蓝波浪上，随舒缓海浪一上一下轻摇；戳一下顺着波浪轻快滑一截！",
        sampleText: "折一只小纸船顺着微风慢慢漂 ⛵",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const boat = el("g");
          boat.appendChild(el("path", { d: "M-13,4 L13,4 L8.5,11 H-8.5 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" }));
          boat.appendChild(el("path", { d: "M-6.5,4 L0,-9 L6.5,4 Z", fill: p.blue, "fill-opacity": "0.55", stroke: p.stroke, "stroke-width": "1.75" }));
          boat.appendChild(el("path", { d: "M0,-9 L0,4", fill: "none", stroke: p.stroke, "stroke-width": "1.3", opacity: "0.7" }));
          g.appendChild(boat);
          const wave = el("path", { d: "M-17,12 Q-11,9 -5,12 Q1,15 7,12 Q13,9 18,12", fill: "none", stroke: p.blue, "stroke-width": "2.4" });
          const waveLine = el("path", { d: "M-17,12 Q-11,9 -5,12 Q1,15 7,12 Q13,9 18,12", fill: "none", stroke: p.stroke, "stroke-width": "1.2", opacity: "0.6" });
          g.appendChild(wave); g.appendChild(waveLine);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const ph = (t * TWO_PI) / 3.8;
              let ty = Math.sin(ph) * 2.0, rot = Math.cos(ph) * 6.5, tx = 0;
              if (tapAge !== null && tapAge < 1.6) {
                const u = tapAge / 1.6;
                tx = Math.sin(u * Math.PI) * 5.0;
                rot -= Math.sin(u * Math.PI) * 8;
              }
              boat.setAttribute("transform", `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) rotate(${rot.toFixed(1)} 0 7)`);
              const wx = Math.sin(ph) * 1.8;
              wave.setAttribute("transform", `translate(${wx.toFixed(1)} 0)`);
              waveLine.setAttribute("transform", `translate(${wx.toFixed(1)} 0)`);
            },
          };
        },
      },

      // ==================== 甜品工坊 (4) ====================
      {
        id: "mech-shake-cup",
        cat: "bakery",
        num: "#M21",
        name: "搅吸管草莓奶昔杯",
        desc: "透明感草莓奶昔杯，彩条小吸管慢悠悠左右轻搅、小泡泡轻浮；戳一下欢快多搅两圈！",
        sampleText: "搅一搅冰冰甜甜的草莓奶昔 🥤",
        align: "left",
        build(p) {
          const cid = `shk-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const cupD = "M-10,-4 H10 L7.8,13 Q7.2,15.5 0,15.5 Q-7.2,15.5 -7.8,13 Z";
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("path", { d: cupD }));
          defs.appendChild(cp); svg.appendChild(defs);

          const straw = el("path", { d: "M1,-16 L4,-15.5 L1.5,6 L-1.5,6 Z", fill: p.berry, stroke: p.stroke, "stroke-width": "1.5" });
          g.appendChild(straw);
          g.appendChild(el("path", { d: cupD, fill: p.fill }));
          const liq = el("g", { "clip-path": `url(#${cid})` });
          liq.appendChild(el("rect", { x: -12, y: 0, width: 24, height: 17, fill: p.pink, opacity: "0.85" }));
          g.appendChild(liq);
          g.appendChild(el("path", { d: cupD, fill: "none", stroke: p.stroke, "stroke-width": "1.8" }));
          // Cream puff top
          g.appendChild(el("path", { d: "M-11,-4 C-11,-10 -5,-11.5 0,-11.5 C5,-11.5 11,-10 11,-4 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.75" }));
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              let speed = 1.6, amp = 9;
              if (tapAge !== null && tapAge < 1.5) {
                const u = tapAge / 1.5;
                speed = 4.2;
                amp = 9 + Math.sin(u * Math.PI) * 7;
              }
              const rot = Math.sin(t * speed) * amp;
              straw.setAttribute("transform", `rotate(${rot.toFixed(1)} 0 -4)`);
            },
          };
        },
      },
      {
        id: "mech-gacha",
        cat: "bakery",
        num: "#M22",
        name: "旋转糖果扭蛋机",
        desc: "圆肚肚透明小扭蛋机，下方旋钮每隔几秒温柔转半圈、从出口滚出一颗小扭蛋；戳一下立刻扭一颗！",
        sampleText: "咔哒～今天扭出了一颗好运小扭蛋 🍬",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Glass globe with capsules that gently tumble when knob turns!
          g.appendChild(el("circle", { cx: 0, cy: -5, r: 11.2, fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" }));
          const cap1 = el("circle", { cx: -4.2, cy: -1, r: 3.3, fill: p.pink, stroke: p.stroke, "stroke-width": "1.3" });
          const cap2 = el("circle", { cx: 3.5, cy: -0.5, r: 3.3, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.3" });
          const cap3 = el("circle", { cx: 0, cy: -6.2, r: 3.3, fill: p.blue, stroke: p.stroke, "stroke-width": "1.3" });
          g.appendChild(cap1); g.appendChild(cap2); g.appendChild(cap3);
          // Base machine with real dispenser chute on bottom-right!
          g.appendChild(el("path", { d: "M-10,4 H10 L11.8,17.2 H-11.8 Z", fill: p.berry, "fill-opacity": "0.75", stroke: p.stroke, "stroke-width": "1.8" }));
          // Left knob
          const knob = el("g");
          knob.appendChild(el("circle", { cx: -3.5, cy: 10.2, r: 3.0, fill: p.fill, stroke: p.stroke, "stroke-width": "1.4" }));
          knob.appendChild(el("line", { x1: -6.0, y1: 10.2, x2: -1.0, y2: 10.2, stroke: p.stroke, "stroke-width": "1.4" }));
          g.appendChild(knob);
          // Dispenser chute opening on bottom-right
          g.appendChild(el("rect", { x: 2.2, y: 10.5, width: 6.8, height: 6.2, rx: 1.6, fill: "#6D5E68", opacity: "0.68", stroke: p.stroke, "stroke-width": "1.3" }));
          // Dispensed capsule emerging directly from chute opening
          const outBall = el("circle", { cx: 5.6, cy: 14.2, r: 2.7, fill: p.mint, stroke: p.stroke, "stroke-width": "1.35", opacity: "0" });
          const chuteFlap = el("rect", { x: 2.5, y: 10.8, width: 6.2, height: 3.0, rx: 1.0, fill: p.fill, "fill-opacity": "0.75", stroke: p.stroke, "stroke-width": "1.1" });
          g.appendChild(outBall);
          g.appendChild(chuteFlap);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const cyc = tapAge !== null && tapAge < 2.8 ? frac(tapAge / 2.8) : frac(t / 6.2);
              let kDeg = 0, bOp = 0, bx = 5.6, by = 14.2, flapRot = 0, stir = 0;
              if (cyc < 0.36) {
                const u = cyc / 0.36;
                kDeg = (0.5 - 0.5 * Math.cos(u * Math.PI)) * 180;
                stir = Math.sin(u * Math.PI);
              } else if (cyc < 0.86) {
                const u = (cyc - 0.36) / 0.50;
                kDeg = 180;
                bOp = Math.sin(u * Math.PI);
                bx = 5.6 + u * 10.5;
                by = 14.2 + Math.sin(u * Math.PI) * 1.4;
                flapRot = u < 0.4 ? -Math.sin((u / 0.4) * Math.PI) * 28 : 0;
              }
              // Gentle stirring of capsules inside the globe while turning knob
              const w = Math.sin(t * 5.0) * stir;
              cap1.setAttribute("transform", `translate(${(w * 1.6).toFixed(1)} ${(-Math.abs(w) * 1.8).toFixed(1)})`);
              cap2.setAttribute("transform", `translate(${(-w * 1.4).toFixed(1)} ${(-stir * 1.4).toFixed(1)})`);
              cap3.setAttribute("transform", `translate(${(w * 1.2).toFixed(1)} ${(stir * 1.3).toFixed(1)})`);
              knob.setAttribute("transform", `rotate(${kDeg.toFixed(1)} -3.5 10.2)`);
              outBall.setAttribute("cx", bx.toFixed(1));
              outBall.setAttribute("cy", by.toFixed(1));
              outBall.setAttribute("opacity", bOp.toFixed(2));
              chuteFlap.setAttribute("transform", `rotate(${flapRot.toFixed(1)} 5.6 10.8)`);
            },
          };
        },
      },
      {
        id: "mech-icecream",
        cat: "bakery",
        num: "#M23",
        name: "慢融双球小甜筒",
        desc: "两球圆滚滚马卡龙冰淇淋，边缘一滴奶油慢慢垂落又回润、顶上小樱桃轻晃；戳一下 Q 弹小摇！",
        sampleText: "趁还没化掉快吃一口双球甜筒 🍦",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Chubby short waffle cone (not tall & skinny!)
          root.appendChild(el("path", { d: "M-10.5,2.5 L10.5,2.5 L3.2,16.5 Q0,18.8 -3.2,16.5 Z", fill: p.warm, stroke: p.stroke, "stroke-width": "1.8" }));
          // Subtle waffle criss-cross lines
          root.appendChild(el("path", { d: "M-6.5,5.5 L2.5,14.5 M0.5,5.5 L5.5,10.5 M6.5,5.5 L-2.5,14.5", fill: "none", stroke: p.stroke, "stroke-width": "1.0", opacity: "0.4" }));
          // Plump double scoops nestled cozily together
          root.appendChild(el("circle", { cx: -4.2, cy: -3.2, r: 7.5, fill: p.pink, stroke: p.stroke, "stroke-width": "1.8" }));
          root.appendChild(el("circle", { cx: 4.4, cy: -3.2, r: 7.2, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.8" }));
          root.appendChild(el("circle", { cx: 0, cy: -9.2, r: 6.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" }));
          // Connected melting cream wave dripping smoothly over cone rim
          const meltWave = el("path", { fill: p.pink, stroke: p.stroke, "stroke-width": "1.5" });
          root.appendChild(meltWave);
          // Little cherry on top
          root.appendChild(el("circle", { cx: 1.5, cy: -15.8, r: 2.3, fill: p.berry, stroke: p.stroke, "stroke-width": "1.4" }));
          svg.appendChild(root);

          return {
            svg,
            animate(t, tapAge) {
              const m = 0.5 + 0.5 * Math.sin((t * TWO_PI) / 4.8);
              const d1 = 4.2 + m * 3.8;
              const d2 = 3.2 + (1 - m) * 2.8;
              meltWave.setAttribute("d", `M-10.2,2.2 Q-7,${d1.toFixed(1)} -4.2,2.4 Q-1,${d2.toFixed(1)} 2.2,2.4 Q6,${(d1 * 0.85).toFixed(1)} 10.2,2.2 Q5,0.2 -10.2,2.2 Z`);

              let rot = Math.sin((t * TWO_PI) / 4.2) * 2.8;
              if (tapAge !== null && tapAge < 1.1) {
                const u = tapAge / 1.1;
                rot += Math.sin(u * TWO_PI * 2) * (1 - u) * 7;
              }
              root.setAttribute("transform", `rotate(${rot.toFixed(1)} 0 17)`);
            },
          };
        },
      },
      {
        id: "mech-teapot",
        cat: "bakery",
        num: "#M24",
        name: "倾倒暖茶小茶壶",
        desc: "圆滚滚小瓷茶壶每隔几秒轻轻前倾，壶嘴流出一道柔润暖茶弧线再慢慢回正；戳一下温柔倒杯茶！",
        sampleText: "给你沏一杯暖暖的下午茶 🫖",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Pouring tea arc
          const stream = el("path", { d: "M-13,-1 Q-17,6 -16.5,15", fill: "none", stroke: p.warm, "stroke-width": "2.4", opacity: "0" });
          g.appendChild(stream);
          const pot = el("g");
          // Handle & spout
          pot.appendChild(el("path", { d: "M8.5,-4 C14.5,-4 15,5 8.5,5", fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          pot.appendChild(el("path", { d: "M-8.5,1 Q-13,0 -13.5,-5", fill: "none", stroke: p.stroke, "stroke-width": "2.2" }));
          // Round body & lid
          pot.appendChild(el("ellipse", { cx: 0, cy: 1.5, rx: 10.2, ry: 8.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          pot.appendChild(el("path", { d: "M-6.5,-6.5 Q0,-10 6.5,-6.5 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.65" }));
          pot.appendChild(el("circle", { cx: 0, cy: -10, r: 1.7, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.4" }));
          g.appendChild(pot);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const cyc = tapAge !== null && tapAge < 2.6 ? frac(tapAge / 2.6) : frac(t / 6.2);
              let tilt = 0, stOp = 0;
              if (cyc < 0.62) {
                const u = Math.sin((cyc / 0.62) * Math.PI);
                tilt = -u * 24;
                stOp = u > 0.42 ? (u - 0.42) / 0.58 : 0;
              }
              pot.setAttribute("transform", `rotate(${tilt.toFixed(1)} -4 4)`);
              // Exact rotated spout tip coordinates (local tip (-13.5, -5) rotated around (-4, 4))
              const rad = (tilt * Math.PI) / 180;
              const dx = -13.5 - (-4), dy = -5 - 4;
              const tx = -4 + dx * Math.cos(rad) - dy * Math.sin(rad);
              const ty = 4 + dx * Math.sin(rad) + dy * Math.cos(rad);
              stream.setAttribute("d", `M${tx.toFixed(1)},${ty.toFixed(1)} Q${(tx - 3.5).toFixed(1)},${(ty + 6.5).toFixed(1)} ${(tx - 3.2).toFixed(1)},16.5`);
              stream.setAttribute("opacity", (stOp * 0.92).toFixed(2));
            },
          };
        },
      },

      // ==================== 新增精选 8 款 (#M25 ~ #M32) ====================
      {
        id: "mech-drift-bottle",
        cat: "ocean",
        num: "#M25",
        name: "随浪摇曳漂流瓶",
        desc: "圆肚肚玻璃瓶里卷着系丝带的小纸条，斜斜浮在海浪上轻摇；戳一下漂流瓶浮起并冒小爱心！",
        sampleText: "捡到一只从海那边飘来的小漂流瓶 🍾",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const bottle = el("g");
          // Cork + neck + round bottle tilted slightly
          bottle.appendChild(el("rect", { x: -2.4, y: -15.5, width: 4.8, height: 4.2, rx: 1.2, fill: p.warm, stroke: p.stroke, "stroke-width": "1.5" }));
          bottle.appendChild(el("path", { d: "M-3.4,-11.5 V-7.5 C-9.5,-5.5 -10.5,2 -9,8 C-7.5,11.5 7.5,11.5 9,8 C10.5,2 9.5,-5.5 3.4,-7.5 V-11.5 Z", fill: p.blue, "fill-opacity": "0.35", stroke: p.stroke, "stroke-width": "1.8" }));
          // Rolled parchment scroll inside with pink ribbon
          bottle.appendChild(el("rect", { x: -3.2, y: -3.5, width: 6.4, height: 11.2, rx: 2.0, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.35", transform: "rotate(-12 0 2)" }));
          bottle.appendChild(el("line", { x1: -3.2, y1: 2.0, x2: 3.2, y2: 0.6, stroke: p.berry, "stroke-width": "1.8" }));
          // Gloss highlight
          bottle.appendChild(el("path", { d: "M-6.2,-2 Q-6.8,2 -5.5,5", fill: "none", stroke: "#FFFFFF", "stroke-width": "1.5" }));
          g.appendChild(bottle);
          // Soft wave line at bottom
          const wave = el("path", { d: "M-17,11.5 Q-11,8.5 -5,11.5 Q1,14.5 7,11.5 Q13,8.5 18,11.5", fill: "none", stroke: p.blue, "stroke-width": "2.4" });
          const waveLine = el("path", { d: "M-17,11.5 Q-11,8.5 -5,11.5 Q1,14.5 7,11.5 Q13,8.5 18,11.5", fill: "none", stroke: p.stroke, "stroke-width": "1.15", opacity: "0.6" });
          const heart = el("path", { d: "M0,-16 C0,-17.6 -2.4,-18.4 -2.8,-16.8 C-3.2,-15.2 0,-13.2 0,-13.2 C0,-13.2 3.2,-15.2 2.8,-16.8 C2.4,-18.4 0,-17.6 0,-16 Z", fill: p.berry, opacity: "0" });
          g.appendChild(wave); g.appendChild(waveLine); g.appendChild(heart);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const ph = (t * TWO_PI) / 4.0;
              let ty = Math.sin(ph) * 1.8, rot = 18 + Math.cos(ph) * 6.5;
              if (tapAge !== null && tapAge < 1.5) {
                const u = tapAge / 1.5;
                ty -= Math.sin(u * Math.PI) * 3.5;
                heart.setAttribute("opacity", Math.sin(u * Math.PI).toFixed(2));
                heart.setAttribute("transform", `translate(4 ${(-u * 6).toFixed(1)})`);
              } else heart.setAttribute("opacity", "0");
              bottle.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(1)} 0 4)`);
              const wx = Math.sin(ph) * 1.6;
              wave.setAttribute("transform", `translate(${wx.toFixed(1)} 0)`);
              waveLine.setAttribute("transform", `translate(${wx.toFixed(1)} 0)`);
            },
          };
        },
      },
      {
        id: "mech-goldfish",
        cat: "ocean",
        num: "#M26",
        name: "摆尾吐泡泡小金鱼",
        desc: "圆嘟嘟暖橘粉大福小金鱼，柔纱尾鳍慢悠悠轻摆，嘴边隔几秒慢慢吐出透明小泡泡上浮！",
        sampleText: "咕噜咕噜…小金鱼吐出两颗小泡泡 🐠",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const fish = el("g");
          // Flowing tail fin behind body
          const tail = el("path", { d: "M7,1 C12,-4 18,-5 17,0 C18.5,3 14,7.5 7,4 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.65" });
          fish.appendChild(tail);
          // Chubby round goldfish body
          fish.appendChild(el("ellipse", { cx: -1, cy: 2, rx: 10.5, ry: 8.2, fill: p.warm, stroke: p.stroke, "stroke-width": "1.85" }));
          // Top cute fin
          fish.appendChild(el("path", { d: "M-4,-6 C-2,-10 3,-10 4,-5.5 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.5" }));
          // Face on left side
          fish.appendChild(el("circle", { cx: -6.5, cy: 1.0, r: 1.4, fill: p.stroke }));
          fish.appendChild(el("circle", { cx: -4.5, cy: 3.4, r: 2.3, fill: p.pink, opacity: "0.8" }));
          g.appendChild(fish);
          // Two gentle rising bubbles from mouth (-12.5, 2)
          const b1 = el("circle", { cx: -14, cy: 0, r: 2.1, fill: p.blue, "fill-opacity": "0.35", stroke: p.stroke, "stroke-width": "1.2" });
          const b2 = el("circle", { cx: -16.5, cy: -4, r: 1.4, fill: p.blue, "fill-opacity": "0.35", stroke: p.stroke, "stroke-width": "1.1" });
          g.appendChild(b1); g.appendChild(b2);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const sw = Math.sin((t * TWO_PI) / 2.6) * 12;
              const ty = Math.sin((t * TWO_PI) / 3.4) * 1.6;
              tail.setAttribute("transform", `rotate(${sw.toFixed(1)} 7 2.5)`);
              fish.setAttribute("transform", `translate(0 ${ty.toFixed(2)})`);
              const cyc = tapAge !== null && tapAge < 1.8 ? frac(tapAge / 1.8) : frac(t / 4.2);
              const u1 = cyc, u2 = frac(cyc + 0.18);
              b1.setAttribute("transform", `translate(${(-u1 * 3).toFixed(1)} ${(-u1 * 13).toFixed(1)})`);
              b1.setAttribute("opacity", (Math.sin(u1 * Math.PI) * 0.9).toFixed(2));
              b2.setAttribute("transform", `translate(${(-u2 * 2).toFixed(1)} ${(-u2 * 11).toFixed(1)})`);
              b2.setAttribute("opacity", (Math.sin(u2 * Math.PI) * 0.85).toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-hotair-balloon",
        cat: "park",
        num: "#M27",
        name: "慢浮条纹热气球",
        desc: "圆滚滚马卡龙热气球随气流悠悠浮沉轻晃；戳一下暖黄小火苗轻亮、热气球缓缓升起一截！",
        sampleText: "乘着软萌热气球去看云海啦 🎈",
        align: "left",
        build(p) {
          const cid = `hab-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const balD = "M0,-16 C9.5,-16 13.5,-8.5 11.5,-1 C10,4 5,7 3.5,8.5 H-3.5 C-5,7 -10,4 -11.5,-1 C-13.5,-8.5 -9.5,-16 0,-16 Z";
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("path", { d: balD }));
          defs.appendChild(cp); svg.appendChild(defs);

          // Strings & basket
          root.appendChild(el("line", { x1: -2.8, y1: 8.5, x2: -3.2, y2: 12.5, stroke: p.stroke, "stroke-width": "1.3" }));
          root.appendChild(el("line", { x1: 2.8, y1: 8.5, x2: 3.2, y2: 12.5, stroke: p.stroke, "stroke-width": "1.3" }));
          const flame = el("circle", { cx: 0, cy: 10.2, r: 2.0, fill: p.yellow, opacity: "0.4" });
          root.appendChild(flame);
          root.appendChild(el("rect", { x: -4.2, y: 12.5, width: 8.4, height: 5.5, rx: 1.8, fill: p.warm, stroke: p.stroke, "stroke-width": "1.6" }));

          // Balloon body with clipped pastel vertical stripes
          root.appendChild(el("path", { d: balD, fill: p.pink }));
          const stripes = el("g", { "clip-path": `url(#${cid})` });
          stripes.appendChild(el("path", { d: "M-4.5,-17 Q-7,-4 -3.5,9 H3.5 Q7,-4 4.5,-17 Z", fill: p.yellow }));
          stripes.appendChild(el("path", { d: "M-13,-3 Q0,0 13,-3 V1 Q0,4 -13,1 Z", fill: p.fill, opacity: "0.7" }));
          root.appendChild(stripes);
          root.appendChild(el("path", { d: balD, fill: "none", stroke: p.stroke, "stroke-width": "1.8" }));
          svg.appendChild(root);

          return {
            svg,
            animate(t, tapAge) {
              let ty = Math.sin((t * TWO_PI) / 4.2) * 2.4;
              let rot = Math.cos((t * TWO_PI) / 4.2) * 3.8;
              let fOp = 0.3 + 0.25 * Math.sin(t * 2.5);
              if (tapAge !== null && tapAge < 2.0) {
                const u = tapAge / 2.0;
                ty -= Math.sin(u * Math.PI) * 5.2;
                fOp = 0.4 + Math.sin(u * Math.PI) * 0.6;
              }
              root.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(1)} 0 0)`);
              flame.setAttribute("opacity", fOp.toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-polaroid",
        cat: "daily",
        num: "#M28",
        name: "咔嚓吐片拍立得",
        desc: "圆角马卡龙小拍立得，镜头柔和闪光后、顶部出片口缓缓向上吐出一张爱心小相纸；戳一下立刻拍一张！",
        sampleText: "咔嚓！把这一刻的可爱存成拍立得 📷",
        align: "left",
        build(p) {
          const cid = `pol-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -26 48 50" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const defs = el("defs");
          // Clip above top camera slot so photo emerges cleanly upwards!
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("rect", { x: -12, y: -26, width: 24, height: 18.5 }));
          defs.appendChild(cp); svg.appendChild(defs);

          // Ejecting polaroid photo emerging upwards from top slot
          const photoWrap = el("g", { "clip-path": `url(#${cid})` });
          const photo = el("g");
          photo.appendChild(el("rect", { x: -7.2, y: -8, width: 14.4, height: 14.5, rx: 1.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.5" }));
          photo.appendChild(el("rect", { x: -5.4, y: -6.2, width: 10.8, height: 8.2, rx: 0.8, fill: p.blue, "fill-opacity": "0.4" }));
          photo.appendChild(el("path", { d: "M0,-2.8 C0,-4 -1.8,-4.6 -2.1,-3.4 C-2.4,-2.2 0,-0.6 0,-0.6 C0,-0.6 2.4,-2.2 2.1,-3.4 C1.8,-4.6 0,-4 0,-2.8 Z", fill: p.berry }));
          photoWrap.appendChild(photo);
          g.appendChild(photoWrap);

          // Camera body seated nicely at y = -7.5 .. +12
          g.appendChild(el("rect", { x: -14, y: -7.5, width: 28, height: 19.5, rx: 5.0, fill: p.pink, stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("rect", { x: -14, y: 1.0, width: 28, height: 4.2, fill: p.fill, opacity: "0.7" }));
          g.appendChild(el("rect", { x: -14, y: -7.5, width: 28, height: 19.5, rx: 5.0, fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          // Top photo exit slot
          g.appendChild(el("line", { x1: -8.5, y1: -7.5, x2: 8.5, y2: -7.5, stroke: p.stroke, "stroke-width": "2.2" }));
          // Lens + flash window
          g.appendChild(el("circle", { cx: 0, cy: 2.8, r: 5.6, fill: p.fill, stroke: p.stroke, "stroke-width": "1.7" }));
          g.appendChild(el("circle", { cx: 0, cy: 2.8, r: 3.0, fill: "#6D6270", opacity: "0.75" }));
          g.appendChild(el("circle", { cx: -1.1, cy: 1.8, r: 0.9, fill: "#FFFFFF" }));
          g.appendChild(el("rect", { x: 7.5, y: -5.0, width: 3.8, height: 2.6, rx: 1.0, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.2" }));
          const flashGlow = el("circle", { cx: 9.4, cy: -3.7, r: 5.5, fill: p.yellow, opacity: "0" });
          g.appendChild(flashGlow);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const cyc = tapAge !== null && tapAge < 3.0 ? frac(tapAge / 3.0) : frac(t / 6.8);
              let py = 0, fl = 0;
              if (cyc < 0.12) {
                fl = Math.sin((cyc / 0.12) * Math.PI);
              } else if (cyc < 0.42) {
                const u = 0.5 - 0.5 * Math.cos(((cyc - 0.12) / 0.30) * Math.PI);
                py = -u * 13.5;
              } else if (cyc < 0.78) {
                py = -13.5;
              } else {
                const u = 0.5 - 0.5 * Math.cos(((cyc - 0.78) / 0.22) * Math.PI);
                py = -13.5 * (1 - u);
              }
              photo.setAttribute("transform", `translate(0 ${py.toFixed(1)})`);
              flashGlow.setAttribute("opacity", (fl * 0.85).toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-firefly-jar",
        cat: "magic",
        num: "#M29",
        name: "萤火虫玻璃提灯",
        desc: "圆润玻璃小提灯轻轻单摆，罐子里 3 颗暖黄小萤火虫慢悠悠打转闪烁；戳一下萤火虫温柔亮起！",
        sampleText: "提一盏装满小萤火虫的温柔夜灯 🏮",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const jar = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Wire handle & lid
          jar.appendChild(el("path", { d: "M-6,-11 C-6,-18 6,-18 6,-11", fill: "none", stroke: p.stroke, "stroke-width": "1.6" }));
          jar.appendChild(el("rect", { x: -7.5, y: -12, width: 15, height: 3.4, rx: 1.5, fill: p.warm, stroke: p.stroke, "stroke-width": "1.6" }));
          // Glass jar
          jar.appendChild(el("rect", { x: -10.5, y: -8.6, width: 21, height: 22.5, rx: 6.5, fill: p.yellow, "fill-opacity": "0.22", stroke: p.stroke, "stroke-width": "1.8" }));
          jar.appendChild(el("path", { d: "M-7.2,-4.5 V6.5", fill: "none", stroke: "#FFFFFF", "stroke-width": "1.6", opacity: "0.75" }));
          // 3 warm glowing fireflies drifting gently
          const flies = [
            { cx: -3, cy: 1, rx: 3.8, ry: 4.5, sp: 1.1, ph: 0.2 },
            { cx: 3.5, cy: 4, rx: 3.2, ry: 3.5, sp: 1.35, ph: 2.1 },
            { cx: 0, cy: -2, rx: 4.2, ry: 2.8, sp: 0.95, ph: 4.0 },
          ].map((f) => {
            const fg = el("g");
            fg.appendChild(el("circle", { cx: 0, cy: 0, r: 3.6, fill: p.yellow, opacity: "0.45" }));
            fg.appendChild(el("circle", { cx: 0, cy: 0, r: 1.4, fill: "#FFFDF0", stroke: p.stroke, "stroke-width": "0.6" }));
            jar.appendChild(fg);
            return { el: fg, ...f };
          });
          svg.appendChild(jar);

          return {
            svg,
            animate(t, tapAge) {
              let swing = Math.sin((t * TWO_PI) / 4.2) * 5.5;
              let bright = 1;
              if (tapAge !== null && tapAge < 1.8) {
                const u = tapAge / 1.8;
                swing += Math.sin(u * TWO_PI * 1.5) * (1 - u) * 9;
                bright = 1 + Math.sin(u * Math.PI) * 0.6;
              }
              jar.setAttribute("transform", `rotate(${swing.toFixed(1)} 0 -17)`);
              for (const f of flies) {
                const fx = f.cx + Math.cos(t * f.sp + f.ph) * f.rx;
                const fy = f.cy + Math.sin(t * f.sp * 1.2 + f.ph) * f.ry;
                const tw = Math.min(1, (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2 + f.ph))) * bright);
                f.el.setAttribute("transform", `translate(${fx.toFixed(1)} ${fy.toFixed(1)})`);
                f.el.setAttribute("opacity", tw.toFixed(2));
              }
            },
          };
        },
      },
      {
        id: "mech-musicbox",
        cat: "magic",
        num: "#M30",
        name: "手摇星星音乐盒",
        desc: "迷你复古手摇音乐盒，右侧小金摇柄匀速慢转，盒顶浅黄小星星跟着旋转飘出温柔小音符 ♪！",
        sampleText: "摇一摇小音乐盒，放一首晚安曲 🎶",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Spinning star topper on thin stem
          g.appendChild(el("line", { x1: -2, y1: -5, x2: -2, y2: 1, stroke: p.stroke, "stroke-width": "1.6" }));
          const topper = el("path", {
            d: "M0,-6.2 C1.4,-6.2 2.1,-3.2 3.1,-2.7 C4.1,-2.2 6.6,-2.4 6.9,-1.0 C7.2,0.4 4.9,1.8 4.6,2.8 C4.3,3.8 5.2,5.8 3.6,6.4 C2.0,7.0 1.0,5.2 0,5.2 C-1.0,5.2 -2.0,7.0 -3.6,6.4 C-5.2,5.8 -4.3,3.8 -4.6,2.8 C-4.9,1.8 -7.2,0.4 -6.9,-1.0 C-6.6,-2.4 -4.1,-2.2 -3.1,-2.7 C-2.1,-3.2 -1.4,-6.2 0,-6.2 Z",
            fill: p.yellow, stroke: p.stroke, "stroke-width": "1.55",
          });
          g.appendChild(topper);
          // Box body
          g.appendChild(el("rect", { x: -13.5, y: 1, width: 23, height: 14.5, rx: 4.0, fill: p.lav, stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("path", { d: "M-13.5,5.5 H9.5", stroke: p.stroke, "stroke-width": "1.3", opacity: "0.5" }));
          g.appendChild(el("circle", { cx: -2, cy: 10, r: 2.2, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.2" }));
          // Side hand crank rotating in side Y-Z plane (front view: arm moves up/down with 3D depth)
          g.appendChild(el("line", { x1: 9.5, y1: 8.5, x2: 12.8, y2: 8.5, stroke: p.stroke, "stroke-width": "1.7" }));
          const crankArm = el("line", { x1: 12.8, y1: 8.5, x2: 12.8, y2: 3.5, stroke: p.stroke, "stroke-width": "1.6" });
          const crankGrip = el("line", { x1: 12.8, y1: 3.5, x2: 15.6, y2: 3.5, stroke: p.stroke, "stroke-width": "1.6" });
          const crankKnob = el("circle", { cx: 16.0, cy: 3.5, r: 1.9, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.3" });
          g.appendChild(crankArm);
          g.appendChild(crankGrip);
          g.appendChild(crankKnob);
          const note = el("text", { x: 6, y: -10, "font-size": "9", "font-weight": "700", fill: p.stroke });
          note.textContent = "♪";
          g.appendChild(note);
          svg.appendChild(g);

          let ang = 0, lastT = 0;
          return {
            svg,
            animate(t, tapAge) {
              const dt = Math.min(0.08, Math.max(0, t - lastT));
              lastT = t;
              const spd = (tapAge !== null && tapAge < 1.8) ? 2.2 : 1.0;
              ang = (ang + dt * 65 * spd) % 360;
              const rad = (ang * Math.PI) / 180;
              // Star gently turns in 3D
              const sx = Math.cos(rad);
              const sClamp = (sx >= 0 ? 1 : -1) * Math.max(0.22, Math.abs(sx));
              topper.setAttribute("transform", `translate(-2 -10.5) scale(${sClamp.toFixed(3)} 1)`);

              // Realistic front-view crank motion: arm extends vertically in Y with depth scaling from Z
              const armY = 8.5 - Math.sin(rad) * 5.4;
              const depth = Math.cos(rad); // +1 toward viewer, -1 away
              const gripX = 12.8 + 2.6 + depth * 0.45;
              const knobR = 1.9 + depth * 0.35;
              crankArm.setAttribute("y2", armY.toFixed(2));
              crankGrip.setAttribute("y1", armY.toFixed(2));
              crankGrip.setAttribute("y2", armY.toFixed(2));
              crankGrip.setAttribute("x2", gripX.toFixed(2));
              crankKnob.setAttribute("cx", (gripX + 0.4).toFixed(2));
              crankKnob.setAttribute("cy", armY.toFixed(2));
              crankKnob.setAttribute("r", knobR.toFixed(2));

              const np = frac(t / 3.8);
              note.setAttribute("transform", `translate(${(np * 4).toFixed(1)} ${(-np * 6).toFixed(1)})`);
              note.setAttribute("opacity", (Math.sin(np * Math.PI) * 0.82).toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-retro-tv",
        cat: "daily",
        num: "#M31",
        name: "迷你复古小电视",
        desc: "圆润奶白小电视，顶上小天线轻轻一颤，屏幕里粉红小爱心温柔起伏；戳一下换台出现小星星！",
        sampleText: "叮！小电视正在播今天的开心频道 📺",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Antennas
          const antL = el("line", { x1: -2, y1: -9.5, x2: -8, y2: -17, stroke: p.stroke, "stroke-width": "1.65" });
          const antR = el("line", { x1: 2, y1: -9.5, x2: 8, y2: -17, stroke: p.stroke, "stroke-width": "1.65" });
          g.appendChild(antL); g.appendChild(antR);
          // Feet & TV case
          g.appendChild(el("line", { x1: -9, y1: 12.5, x2: -10.5, y2: 15.5, stroke: p.stroke, "stroke-width": "2.0" }));
          g.appendChild(el("line", { x1: 9, y1: 12.5, x2: 10.5, y2: 15.5, stroke: p.stroke, "stroke-width": "2.0" }));
          g.appendChild(el("rect", { x: -15, y: -9.5, width: 30, height: 22, rx: 5.5, fill: p.blue, "fill-opacity": "0.65", stroke: p.stroke, "stroke-width": "1.85" }));
          // Screen
          g.appendChild(el("rect", { x: -11.5, y: -6, width: 17.5, height: 14.5, rx: 3.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.5" }));
          // Right dial knobs
          g.appendChild(el("circle", { cx: 10.2, cy: -2.2, r: 2.0, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.2" }));
          g.appendChild(el("circle", { cx: 10.2, cy: 3.5, r: 2.0, fill: p.pink, stroke: p.stroke, "stroke-width": "1.2" }));
          // Channel 1: breathing heart; Channel 2 (on tap): glowing star
          const heart = el("path", { d: "M-2.8,-0.5 C-2.8,-2.5 -6.2,-3.6 -6.8,-1.4 C-7.4,0.8 -2.8,3.8 -2.8,3.8 C-2.8,3.8 1.8,0.8 1.2,-1.4 C0.6,-3.6 -2.8,-2.5 -2.8,-0.5 Z", fill: p.berry });
          const star = el("path", { d: "M-2.8,-3.8 L-1.5,-0.5 L2.0,0.6 L-1.5,1.8 L-2.8,5.2 L-4.1,1.8 L-7.6,0.6 L-4.1,-0.5 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.0", opacity: "0" });
          g.appendChild(heart); g.appendChild(star);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const pulse = 1 + Math.sin((t * TWO_PI) / 2.4) * 0.10;
              heart.setAttribute("transform", `translate(-2.8 0.8) scale(${pulse.toFixed(3)}) translate(2.8 -0.8)`);
              const tw = Math.sin((t * TWO_PI) / 3.8) * 4;
              antL.setAttribute("transform", `rotate(${tw.toFixed(1)} -2 -9.5)`);
              antR.setAttribute("transform", `rotate(${(-tw).toFixed(1)} 2 -9.5)`);
              const showStar = tapAge !== null && tapAge < 2.2;
              heart.setAttribute("opacity", showStar ? "0" : "1");
              star.setAttribute("opacity", showStar ? "1" : "0");
              if (showStar) {
                const sRot = Math.sin(tapAge * 4) * 14;
                star.setAttribute("transform", `rotate(${sRot.toFixed(1)} -2.8 0.6)`);
              }
            },
          };
        },
      },
      {
        id: "mech-latte-art",
        cat: "bakery",
        num: "#M32",
        name: "暖热拉花小咖啡",
        desc: "圆润俯视暖奶咖小杯，杯面奶白小爱心拉花极轻柔旋动、热气缓缓上升；戳一下荡出奶泡小波纹！",
        sampleText: "暖暖的一杯爱心拿铁陪你慢慢聊 ☕",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Cup handle + saucer + round top-down mug
          g.appendChild(el("path", { d: "M10.5,-2 C16.5,-2 16.5,6 10.5,6", fill: "none", stroke: p.stroke, "stroke-width": "2.2" }));
          g.appendChild(el("circle", { cx: -1, cy: 2, r: 12.2, fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("circle", { cx: -1, cy: 2, r: 9.2, fill: p.warm, stroke: p.stroke, "stroke-width": "1.2", opacity: "0.95" }));
          // Ripple ring on tap
          const ripple = el("circle", { cx: -1, cy: 2, r: 5.5, fill: "none", stroke: p.fill, "stroke-width": "1.2", opacity: "0" });
          // Latte heart art gently swaying
          const art = el("path", { d: "M-1,0.5 C-1,-1.8 -4.8,-2.8 -5.4,-0.4 C-6,2.0 -1,5.4 -1,5.4 C-1,5.4 4,2.0 3.4,-0.4 C2.8,-2.8 -1,-1.8 -1,0.5 Z", fill: p.fill });
          g.appendChild(ripple); g.appendChild(art);
          // Delicate steam wisps
          const st1 = el("path", { d: "M-5,-12 Q-7,-15 -4.5,-18", fill: "none", stroke: p.stroke, "stroke-width": "1.3" });
          const st2 = el("path", { d: "M3,-12.5 Q5,-15.5 2.5,-18.5", fill: "none", stroke: p.stroke, "stroke-width": "1.3" });
          g.appendChild(st1); g.appendChild(st2);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const rot = Math.sin((t * TWO_PI) / 4.8) * 6;
              let sc = 1 + Math.sin((t * TWO_PI) / 3.4) * 0.04;
              if (tapAge !== null && tapAge < 1.5) {
                const u = tapAge / 1.5;
                sc += Math.sin(u * Math.PI) * 0.12;
                ripple.setAttribute("r", (4.5 + u * 4.5).toFixed(1));
                ripple.setAttribute("opacity", (Math.sin(u * Math.PI) * 0.85).toFixed(2));
              } else ripple.setAttribute("opacity", "0");
              art.setAttribute("transform", `translate(-1 2) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(3)}) translate(1 -2)`);
              const s1 = frac(t / 2.8), s2 = frac((t + 1.4) / 2.8);
              st1.setAttribute("transform", `translate(0 ${(-s1 * 4).toFixed(1)})`);
              st1.setAttribute("opacity", (Math.sin(s1 * Math.PI) * 0.55).toFixed(2));
              st2.setAttribute("transform", `translate(0 ${(-s2 * 4).toFixed(1)})`);
              st2.setAttribute("opacity", (Math.sin(s2 * Math.PI) * 0.55).toFixed(2));
            },
          };
        },
      },

      // ==================== 新增 8 款跨主题机关 (#M33 ~ #M40) ====================
      {
        id: "mech-quill-pen",
        cat: "craft",
        num: "#M33",
        name: "自动写字小羽毛笔",
        desc: "淡彩小羽毛笔轻轻靠在迷你信笺上，笔尖慢悠悠左右书写、纸面缓缓浮现淡彩手写小波浪线！",
        sampleText: "沙沙沙…小羽毛笔在偷偷给你写信 🪶",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Mini note sheet
          g.appendChild(el("rect", { x: -14, y: 2, width: 24, height: 14, rx: 3.0, fill: p.fill, stroke: p.stroke, "stroke-width": "1.7" }));
          // Ink wave gradually revealed via stroke-dasharray
          const ink = el("path", { d: "M-10,9 Q-7,6.5 -4,9 Q-1,11.5 2,9 Q5,6.5 7,9", fill: "none", stroke: p.berry, "stroke-width": "1.6", "stroke-dasharray": "26", "stroke-dashoffset": "26" });
          g.appendChild(ink);
          // Quill feather pen with nib at (0, 0) in local coords
          const pen = el("g");
          pen.appendChild(el("path", { d: "M0,0 L4,-6 C6,-13 13,-18 16,-16 C17,-12 12,-5 5,-3 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.7" }));
          pen.appendChild(el("path", { d: "M0,0 L11,-12", fill: "none", stroke: p.stroke, "stroke-width": "1.2", opacity: "0.65" }));
          g.appendChild(pen);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const cyc = tapAge !== null && tapAge < 2.2 ? frac(tapAge / 2.2) : frac(t / 5.0);
              const u = cyc < 0.72 ? cyc / 0.72 : 1;
              const px = -10 + u * 17;
              const py = 9 + Math.sin(u * TWO_PI * 1.5) * 1.4;
              const tilt = Math.sin(u * TWO_PI * 2) * 5;
              pen.setAttribute("transform", `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${tilt.toFixed(1)})`);
              const dash = cyc < 0.72 ? 26 * (1 - u) : 0;
              ink.setAttribute("stroke-dashoffset", dash.toFixed(1));
              ink.setAttribute("opacity", cyc > 0.88 ? ((1 - cyc) / 0.12).toFixed(2) : "1");
            },
          };
        },
      },
      {
        id: "mech-compass",
        cat: "craft",
        num: "#M34",
        name: "寻北复古小指南针",
        desc: "圆润浅金复古小指南针，双色指针慢悠悠晃动寻北；戳一下优雅旋转一整圈再轻轻定格！",
        sampleText: "小指南针晃呀晃，稳稳指向你的方向 🧭",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Top ring
          g.appendChild(el("circle", { cx: 0, cy: -14.5, r: 2.6, fill: "none", stroke: p.stroke, "stroke-width": "1.6" }));
          // Outer & inner dial
          g.appendChild(el("circle", { cx: 0, cy: 1, r: 12.8, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("circle", { cx: 0, cy: 1, r: 9.6, fill: p.fill, stroke: p.stroke, "stroke-width": "1.2" }));
          // Cardinal tiny dots
          for (const [cx, cy] of [[0, -6.5], [0, 8.5], [-7.5, 1], [7.5, 1]]) {
            g.appendChild(el("circle", { cx, cy, r: 0.85, fill: p.stroke, opacity: "0.55" }));
          }
          // Compass needle
          const needle = el("g");
          needle.appendChild(el("path", { d: "M0,-5.8 L2.4,1 L-2.4,1 Z", fill: p.berry, stroke: p.stroke, "stroke-width": "1.1" }));
          needle.appendChild(el("path", { d: "M0,7.8 L2.4,1 L-2.4,1 Z", fill: p.blue, stroke: p.stroke, "stroke-width": "1.1" }));
          needle.appendChild(el("circle", { cx: 0, cy: 1, r: 1.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.1" }));
          g.appendChild(needle);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              let deg = Math.sin((t * TWO_PI) / 4.4) * 18 + Math.sin((t * TWO_PI) / 2.3) * 6;
              if (tapAge !== null && tapAge < 1.8) {
                const u = tapAge / 1.8;
                deg += (1 - Math.pow(1 - u, 3)) * 360 + Math.sin(u * TWO_PI * 2) * (1 - u) * 18;
              }
              needle.setAttribute("transform", `rotate(${deg.toFixed(1)} 0 1)`);
            },
          };
        },
      },
      {
        id: "mech-watering-can",
        cat: "daily",
        num: "#M35",
        name: "倾倒小浇水壶",
        desc: "圆润淡蓝小浇水壶轻轻前倾，壶嘴严丝合缝洒出 3 颗柔蓝小水珠淋下再温柔回正；戳一下浇次水！",
        sampleText: "给今天的心情小花浇一点点甜水 🚿",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const drops = [0, 1, 2].map(() => el("circle", { cx: 0, cy: 0, r: 1.4, fill: p.blue, stroke: p.stroke, "stroke-width": "0.9", opacity: "0" }));
          drops.forEach((d) => g.appendChild(d));
          const can = el("g");
          // Handle & spout
          can.appendChild(el("path", { d: "M7.5,-4 C14.5,-5 15,6 7.5,6", fill: "none", stroke: p.stroke, "stroke-width": "1.8" }));
          can.appendChild(el("path", { d: "M-6.5,2 L-13.5,-5.5", fill: "none", stroke: p.stroke, "stroke-width": "2.2" }));
          can.appendChild(el("ellipse", { cx: -14.2, cy: -6.2, rx: 1.8, ry: 2.8, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.3", transform: "rotate(-45 -14.2 -6.2)" }));
          // Body
          can.appendChild(el("rect", { x: -7.5, y: -5.5, width: 15.5, height: 13.5, rx: 4.0, fill: p.blue, stroke: p.stroke, "stroke-width": "1.8" }));
          can.appendChild(el("circle", { cx: 0.2, cy: 1.2, r: 2.5, fill: p.pink, opacity: "0.75" }));
          g.appendChild(can);
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const cyc = tapAge !== null && tapAge < 2.6 ? frac(tapAge / 2.6) : frac(t / 6.0);
              let tilt = 0, pouring = 0;
              if (cyc < 0.62) {
                const u = Math.sin((cyc / 0.62) * Math.PI);
                tilt = -u * 24;
                pouring = u > 0.4 ? (u - 0.4) / 0.6 : 0;
              }
              can.setAttribute("transform", `rotate(${tilt.toFixed(1)} -2 2)`);
              const rad = (tilt * Math.PI) / 180;
              const dx = -14.5 - (-2), dy = -6.2 - 2;
              const tx = -2 + dx * Math.cos(rad) - dy * Math.sin(rad);
              const ty = 2 + dx * Math.sin(rad) + dy * Math.cos(rad);
              drops.forEach((d, i) => {
                const pDrop = frac(t * 1.1 + i * 0.33);
                d.setAttribute("cx", (tx - 1.5 - pDrop * 2.5 + (i - 1) * 2.0).toFixed(1));
                d.setAttribute("cy", (ty + 2 + pDrop * 12).toFixed(1));
                d.setAttribute("opacity", (pouring * Math.sin(pDrop * Math.PI)).toFixed(2));
              });
            },
          };
        },
      },
      {
        id: "mech-mini-fan",
        cat: "daily",
        num: "#M36",
        name: "微风桌面小风扇",
        desc: "马卡龙复古小风扇，三片柔彩扇叶舒缓匀速旋转，旁边飘过两缕极轻小微风；戳一下柔和提速！",
        sampleText: "呼呼～送你一阵凉凉爽爽的小微风 🌀",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Stand & base
          g.appendChild(el("line", { x1: 0, y1: 8, x2: 0, y2: 15, stroke: p.stroke, "stroke-width": "2.2" }));
          g.appendChild(el("ellipse", { cx: 0, cy: 15.5, rx: 8.5, ry: 2.8, fill: p.mint, stroke: p.stroke, "stroke-width": "1.75" }));
          // Outer guard circle
          g.appendChild(el("circle", { cx: 0, cy: -2.5, r: 12.2, fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          // 3 soft fan blades rotating around (0, -2.5)
          const blades = el("g");
          const bCols = [p.mint, p.blue, p.pink];
          for (let i = 0; i < 3; i++) {
            blades.appendChild(el("path", {
              d: "M0,0 C-3.2,-3.5 -3.5,-9.5 0,-10 C3.5,-9.5 3.2,-3.5 0,0 Z",
              fill: bCols[i], stroke: p.stroke, "stroke-width": "1.35",
              transform: `rotate(${i * 120})`,
            }));
          }
          const rotor = el("g", { transform: "translate(0 -2.5)" });
          rotor.appendChild(blades);
          rotor.appendChild(el("circle", { cx: 0, cy: 0, r: 2.8, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.4" }));
          g.appendChild(rotor);
          // Gentle breeze wisps on right
          const w1 = el("path", { d: "M13,-6 Q17,-7.5 19,-5.5", fill: "none", stroke: p.stroke, "stroke-width": "1.3" });
          const w2 = el("path", { d: "M13.5,1 Q17.5,2.5 19.5,0.5", fill: "none", stroke: p.stroke, "stroke-width": "1.3" });
          g.appendChild(w1); g.appendChild(w2);
          svg.appendChild(g);

          let ang = 0, lastT = 0;
          return {
            svg,
            animate(t, tapAge) {
              const dt = Math.min(0.08, Math.max(0, t - lastT));
              lastT = t;
              let vel = 120;
              if (tapAge !== null && tapAge < 1.8) vel += Math.sin((tapAge / 1.8) * Math.PI) * 260;
              ang = (ang + dt * vel) % 360;
              blades.setAttribute("transform", `rotate(${ang.toFixed(1)})`);
              const p1 = frac(t / 1.8), p2 = frac((t + 0.9) / 1.8);
              w1.setAttribute("transform", `translate(${(p1 * 3).toFixed(1)} 0)`);
              w1.setAttribute("opacity", (Math.sin(p1 * Math.PI) * 0.65).toFixed(2));
              w2.setAttribute("transform", `translate(${(p2 * 3).toFixed(1)} 0)`);
              w2.setAttribute("opacity", (Math.sin(p2 * Math.PI) * 0.65).toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-candle",
        cat: "craft",
        num: "#M37",
        name: "摇曳暖光小蜡烛",
        desc: "奶油小蜡烛顶着泪滴形暖黄小火苗，随微风轻柔摇曳呼吸；戳一下火苗温柔亮起冒小星光！",
        sampleText: "点亮一根暖暖小蜡烛许个好梦 🕯️",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Warm glow halo behind flame
          const halo = el("circle", { cx: 0, cy: -10, r: 8.5, fill: p.yellow, opacity: "0.4" });
          g.appendChild(halo);
          // Flame teardrop pivoted at wick (0, -5)
          const flame = el("g");
          flame.appendChild(el("path", { d: "M0,-5 C-3.6,-6.5 -3.8,-11.5 0,-16.5 C3.8,-11.5 3.6,-6.5 0,-5 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.5" }));
          flame.appendChild(el("path", { d: "M0,-6.5 C-1.4,-7.5 -1.4,-10 0,-12.2 C1.4,-10 1.4,-7.5 0,-6.5 Z", fill: p.fill }));
          g.appendChild(flame);
          // Wick + candle body + melted wax drip
          g.appendChild(el("line", { x1: 0, y1: -5, x2: 0, y2: -2, stroke: p.stroke, "stroke-width": "1.6" }));
          g.appendChild(el("rect", { x: -7.5, y: -2, width: 15, height: 17.5, rx: 3.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("path", { d: "M-7.5,1 Q-4,5 -1.5,1.5 Q1,6 3.5,1.5 Q5.5,4 7.5,1 V-2 H-7.5 Z", fill: p.pink, opacity: "0.85", stroke: p.stroke, "stroke-width": "1.35" }));
          // Little dish
          g.appendChild(el("ellipse", { cx: 0, cy: 16, rx: 11.5, ry: 2.6, fill: p.warm, stroke: p.stroke, "stroke-width": "1.6" }));
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              const sway = Math.sin((t * TWO_PI) / 3.2) * 5.5 + Math.sin((t * TWO_PI) / 1.9) * 2.5;
              let sc = 1 + Math.sin((t * TWO_PI) / 2.6) * 0.05;
              let hOp = 0.35 + 0.15 * Math.sin((t * TWO_PI) / 2.6);
              if (tapAge !== null && tapAge < 1.5) {
                const u = tapAge / 1.5;
                sc += Math.sin(u * Math.PI) * 0.22;
                hOp += Math.sin(u * Math.PI) * 0.45;
              }
              flame.setAttribute("transform", `translate(0 -5) rotate(${sway.toFixed(1)}) scale(${sc.toFixed(3)}) translate(0 5)`);
              halo.setAttribute("opacity", Math.min(0.9, hOp).toFixed(2));
              halo.setAttribute("transform", `translate(0 -10) scale(${sc.toFixed(2)}) translate(0 10)`);
            },
          };
        },
      },
      {
        id: "mech-jingle-bells",
        cat: "craft",
        num: "#M38",
        name: "轻碰双铃蝴蝶结",
        desc: "两只浅金小铃铛系在淡粉蝴蝶结下，像门铃一样一左一右温柔轻碰摇摆；戳一下欢快多摇两下！",
        sampleText: "叮当叮当～双铃铛带来今日好运 🔔",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const bellL = el("g");
          bellL.appendChild(el("path", { d: "M-2,-5 C-11,-3 -13,6 -15,10 H-1 C-3,6 -3,-1 -2,-5 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.75" }));
          bellL.appendChild(el("circle", { cx: -8, cy: 11.2, r: 2.0, fill: p.warm, stroke: p.stroke, "stroke-width": "1.4" }));
          const bellR = el("g");
          bellR.appendChild(el("path", { d: "M2,-5 C11,-3 13,6 15,10 H1 C3,6 3,-1 2,-5 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.75" }));
          bellR.appendChild(el("circle", { cx: 8, cy: 11.2, r: 2.0, fill: p.warm, stroke: p.stroke, "stroke-width": "1.4" }));
          g.appendChild(bellL); g.appendChild(bellR);
          // Cute pastel bow on top
          g.appendChild(el("path", { d: "M0,-7 C-4,-15 -13,-13 -11,-7.5 C-9,-3.5 -3,-5 0,-7 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.75" }));
          g.appendChild(el("path", { d: "M0,-7 C4,-15 13,-13 11,-7.5 C9,-3.5 3,-5 0,-7 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.75" }));
          g.appendChild(el("circle", { cx: 0, cy: -7, r: 2.4, fill: p.berry, stroke: p.stroke, "stroke-width": "1.5" }));
          svg.appendChild(g);

          return {
            svg,
            animate(t, tapAge) {
              let amp = 7.5;
              if (tapAge !== null && tapAge < 1.5) {
                amp += Math.sin((tapAge / 1.5) * Math.PI) * 14;
              }
              const s = Math.sin((t * TWO_PI) / 3.0) * amp;
              bellL.setAttribute("transform", `rotate(${(s + 4).toFixed(1)} -2 -5)`);
              bellR.setAttribute("transform", `rotate(${(-s - 4).toFixed(1)} 2 -5)`);
            },
          };
        },
      },
      {
        id: "mech-donut-spin",
        cat: "bakery",
        num: "#M39",
        name: "慢转糖针甜甜圈",
        desc: "草莓淋面小甜甜圈撒着彩色小糖针，慢悠悠匀速自转；戳一下 Q 弹轻跳并温柔多转半圈！",
        sampleText: "下午茶来一只草莓糖针小甜甜圈 🍩",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const donut = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          donut.appendChild(el("circle", { cx: 0, cy: 0, r: 12.2, fill: p.warm, stroke: p.stroke, "stroke-width": "1.85" }));
          // Scalloped strawberry icing ring
          donut.appendChild(el("path", { d: "M0,-10.5 C4,-11 6,-8.5 8.5,-7 C11,-5 10.5,-1 10.2,1.5 C10.8,5 8,8.5 5,9.5 C2,11 -2,10.5 -5,9.2 C-8.5,8.5 -10.5,5 -10.2,1.5 C-11,-2 -10,-6 -7.5,-8 C-5,-10 -2.5,-10.2 0,-10.5 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.4" }));
          donut.appendChild(el("circle", { cx: 0, cy: 0, r: 4.2, fill: p.fill, stroke: p.stroke, "stroke-width": "1.65" }));
          // Colorful sprinkles
          donut.appendChild(el("line", { x1: -6.5, y1: -4.5, x2: -4.2, y2: -6.2, stroke: p.yellow, "stroke-width": "2.0" }));
          donut.appendChild(el("line", { x1: 5.0, y1: -6.0, x2: 7.2, y2: -4.0, stroke: p.blue, "stroke-width": "2.0" }));
          donut.appendChild(el("line", { x1: 6.5, y1: 4.0, x2: 4.5, y2: 6.2, stroke: p.mint, "stroke-width": "2.0" }));
          donut.appendChild(el("line", { x1: -5.5, y1: 5.5, x2: -7.5, y2: 3.5, stroke: p.fill, "stroke-width": "2.0" }));
          svg.appendChild(donut);

          let ang = 0, lastT = 0;
          return {
            svg,
            animate(t, tapAge) {
              const dt = Math.min(0.08, Math.max(0, t - lastT));
              lastT = t;
              let vel = 24, sc = 1;
              if (tapAge !== null && tapAge < 1.3) {
                const u = tapAge / 1.3;
                vel += Math.sin(u * Math.PI) * 160;
                sc = 1 + Math.sin(u * Math.PI) * 0.11;
              }
              ang = (ang + dt * vel) % 360;
              donut.setAttribute("transform", `rotate(${ang.toFixed(1)}) scale(${sc.toFixed(3)})`);
            },
          };
        },
      },
      {
        id: "mech-day-night-dial",
        cat: "magic",
        num: "#M40",
        name: "昼夜日月小转盘",
        desc: "复古星夜圆窗下方衬着软萌小云朵，转盘慢悠悠转出暖黄小太阳与星夜小弯月；戳一下温柔切换昼夜！",
        sampleText: "不管是晴天还是星夜都陪着你 ☀️🌙",
        align: "right",
        build(p) {
          const cid = `dnd-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("circle", { cx: 0, cy: 0, r: 10.2 }));
          defs.appendChild(cp); svg.appendChild(defs);
          g.appendChild(el("circle", { cx: 0, cy: 0, r: 12.6, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.8" }));
          const win = el("g", { "clip-path": `url(#${cid})` });
          const wheel = el("g");
          wheel.appendChild(el("rect", { x: -12, y: -12, width: 24, height: 12, fill: p.blue }));
          wheel.appendChild(el("circle", { cx: 0, cy: -5.2, r: 3.4, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.2" }));
          wheel.appendChild(el("rect", { x: -12, y: 0, width: 24, height: 12, fill: p.lav }));
          wheel.appendChild(el("path", { d: "M1.2,2.2 C-2.2,2.5 -3.6,5.8 -2.2,8.2 C-0.8,9.8 2.2,9.8 3.6,8.2 C1.2,8.2 0,6.2 0.4,4.2 C0.6,3.2 0.8,2.6 1.2,2.2 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.1" }));
          wheel.appendChild(el("circle", { cx: -5.2, cy: 5.0, r: 0.9, fill: p.fill }));
          wheel.appendChild(el("circle", { cx: 5.6, cy: 4.2, r: 0.8, fill: p.fill }));
          win.appendChild(wheel);
          g.appendChild(win);
          g.appendChild(el("circle", { cx: 0, cy: 0, r: 10.2, fill: "none", stroke: p.stroke, "stroke-width": "1.3" }));
          g.appendChild(el("path", { d: "M-12.5,6.5 C-15,6 -15.5,2 -12,1 C-11,-2 -6.5,-2.5 -4,0 C-1.5,-2.5 2.5,-2.5 4.5,0 C7.5,-2 11.5,-1 12,1.5 C15,2.5 14.5,6.5 11.5,7 C6,8.5 -6,8.5 -12.5,6.5 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.7" }));
          svg.appendChild(g);

          let ang = 0, targetOffset = 0, lastT = 0, tapLatched = false;
          return {
            svg,
            animate(t, tapAge) {
              const dt = Math.min(0.08, Math.max(0, t - lastT));
              lastT = t;
              if (tapAge !== null && tapAge < 0.2 && !tapLatched) {
                targetOffset += 180;
                tapLatched = true;
              } else if (tapAge === null) tapLatched = false;
              const target = t * 18 + targetOffset;
              ang += (target - ang) * Math.min(1, dt * 4.5);
              wheel.setAttribute("transform", `rotate(${(ang % 360).toFixed(1)})`);
            },
          };
        },
      },

      // ==================== 新增 10 款脑洞机关 (#M41 ~ #M50) ====================
      {
        id: "mech-dandelion",
        cat: "nature",
        num: "#M41",
        name: "轻吹散蒲公英",
        desc: "圆润白绒球蒲公英轻轻摇曳，顶上慢悠悠飘出带小伞的小绒毛种子随风飞远；戳一下轻轻吹散！",
        sampleText: "呼——把愿望托付给小蒲公英飞走吧 🌼",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const stem = el("g");
          stem.appendChild(el("path", { d: "M-2,17 Q-4,6 -2,-3", fill: "none", stroke: p.stroke, "stroke-width": "1.8" }));
          stem.appendChild(el("circle", { cx: -2, cy: -5, r: 8.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.7", "stroke-dasharray": "3 2.5" }));
          stem.appendChild(el("circle", { cx: -2, cy: -5, r: 3.2, fill: p.mint, stroke: p.stroke, "stroke-width": "1.3" }));
          g.appendChild(stem);
          const seeds = [0, 1].map(() => {
            const sg = el("g");
            sg.appendChild(el("path", { d: "M-2.2,-2 Q0,-4 2.2,-2 M0,-3.2 V1.5", fill: "none", stroke: p.stroke, "stroke-width": "1.2" }));
            sg.appendChild(el("circle", { cx: 0, cy: 2.2, r: 1.0, fill: p.warm }));
            g.appendChild(sg);
            return sg;
          });
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              stem.setAttribute("transform", `rotate(${(Math.sin((t * TWO_PI) / 4.0) * 5).toFixed(1)} -2 17)`);
              const fast = tapAge !== null && tapAge < 2.2;
              seeds.forEach((sg, i) => {
                const prog = fast ? frac(tapAge / 2.2 + i * 0.25) : frac(t / 4.6 + i * 0.5);
                const sx = 4 + prog * 14, sy = -7 - prog * 9 + Math.sin(prog * TWO_PI) * 2.5;
                sg.setAttribute("transform", `translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${(prog * 25).toFixed(1)})`);
                sg.setAttribute("opacity", (Math.sin(prog * Math.PI) * 0.92).toFixed(2));
              });
            },
          };
        },
      },
      {
        id: "mech-snail",
        cat: "nature",
        num: "#M42",
        name: "探角小蜗牛团",
        desc: "背着螺旋粉彩小壳的圆润小蜗牛，两只可爱小触角慢悠悠轻摆；戳一下害羞微缩再探头！",
        sampleText: "慢吞吞也没关系，小蜗牛也在前进 🐌",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Fixed snail foot base stays planted on the ground!
          g.appendChild(el("path", { d: "M-8,9 H11 C13,9 13,5.5 10,5.5 H-7 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.8" }));
          // Only front head + antennae tuck cleanly behind the shell on tap
          const head = el("g");
          const antG = el("g");
          antG.appendChild(el("path", { d: "M-8,-1 L-11,-9 M-5,-2 L-6,-10", fill: "none", stroke: p.stroke, "stroke-width": "1.6" }));
          antG.appendChild(el("circle", { cx: -11.3, cy: -9.5, r: 1.5, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.1" }));
          antG.appendChild(el("circle", { cx: -6.2, cy: -10.5, r: 1.5, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.1" }));
          head.appendChild(antG);
          head.appendChild(el("path", { d: "M-13,8 C-15,5 -13,-2 -8,-2 C-4,-2 -1,2 1,5.5 V9 H-10 C-12,9 -13,8.5 -13,8 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.8" }));
          head.appendChild(el("circle", { cx: -9.5, cy: 3.5, r: 1.25, fill: p.stroke }));
          head.appendChild(el("circle", { cx: -7.2, cy: 5.5, r: 2.0, fill: p.pink, opacity: "0.8" }));
          g.appendChild(head);
          // Cozy spiral shell sits on top covering the neck entry
          g.appendChild(el("circle", { cx: 4, cy: 0, r: 8.8, fill: p.pink, stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("path", { d: "M4,0 C6.5,-2 8,1 6,3.5 C3.5,6 -1,4 -1,0 C-1,-4.5 3.5,-6 7,-4", fill: "none", stroke: p.stroke, "stroke-width": "1.5" }));
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              const retract = tapAge !== null && tapAge < 2.0 ? Math.sin((tapAge / 2.0) * Math.PI) : 0;
              antG.setAttribute("transform", `rotate(${(Math.sin((t * TWO_PI) / 3.4) * 6).toFixed(1)} -7 -1)`);
              head.setAttribute("transform", `translate(${(retract * 7.2).toFixed(1)} ${(retract * 0.6).toFixed(1)}) scale(${(1 - retract * 0.25).toFixed(3)} ${(1 - retract * 0.15).toFixed(3)})`);
            },
          };
        },
      },
      {
        id: "mech-teacup-ride",
        cat: "park",
        num: "#M43",
        name: "旋转咖啡杯游乐",
        desc: "游乐园马卡龙大茶杯里坐着一颗迷你小团子，茶杯在圆盘上慢悠悠左右公转并微倾；戳一下欢快多转一圈！",
        sampleText: "坐进旋转咖啡杯里慢悠悠转圈圈 ☕",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          g.appendChild(el("ellipse", { cx: 0, cy: 11.5, rx: 16, ry: 4.8, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.75" }));
          const cup = el("g");
          cup.appendChild(el("circle", { cx: 0, cy: -3.5, r: 4.6, fill: p.fill, stroke: p.stroke, "stroke-width": "1.5" }));
          cup.appendChild(el("circle", { cx: -1.6, cy: -3.5, r: 0.75, fill: p.stroke }));
          cup.appendChild(el("circle", { cx: 1.6, cy: -3.5, r: 0.75, fill: p.stroke }));
          cup.appendChild(el("circle", { cx: -2.8, cy: -2.6, r: 1.1, fill: p.pink, opacity: "0.85" }));
          cup.appendChild(el("circle", { cx: 2.8, cy: -2.6, r: 1.1, fill: p.pink, opacity: "0.85" }));
          cup.appendChild(el("path", { d: "M9.5,-1 C14,-1 14,5.5 9.2,5.5", fill: "none", stroke: p.stroke, "stroke-width": "1.8" }));
          cup.appendChild(el("path", { d: "M-10,-2 H10 C10,7 6,10.5 0,10.5 C-6,10.5 -10,7 -10,-2 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.8" }));
          cup.appendChild(el("path", { d: "M-6.5,3.5 Q0,6.5 6.5,3.5", fill: "none", stroke: p.fill, "stroke-width": "1.5" }));
          g.appendChild(cup);
          svg.appendChild(g);
          let ph = 0, lastT = 0;
          return {
            svg,
            animate(t, tapAge) {
              const dt = Math.min(0.08, Math.max(0, t - lastT)); lastT = t;
              ph = (ph + dt * 1.1 * (tapAge !== null && tapAge < 1.8 ? 2.6 : 1.0)) % TWO_PI;
              cup.setAttribute("transform", `translate(${(Math.sin(ph) * 4.2).toFixed(1)} ${(Math.cos(ph) * 1.4).toFixed(1)}) rotate(${(Math.cos(ph) * 5.5).toFixed(1)} 0 8)`);
            },
          };
        },
      },
      {
        id: "mech-popcorn",
        cat: "park",
        num: "#M44",
        name: "轻蹦小爆米花筒",
        desc: "粉白条纹小爆米花筒，顶上两颗圆滚滚奶白小爆米花每隔几秒“啵”地轻轻向上一跳！",
        sampleText: "啵！来看场电影配一筒甜爆米花 🍿",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const puff1 = el("path", { d: "M-6,-6 C-9,-9 -7,-13 -3,-12 C-1,-15 3,-13 2,-9 C4,-7 1,-4 -3,-5 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.6" });
          const puff2 = el("path", { d: "M2,-6 C0,-10 3,-14 7,-12 C10,-13 12,-9 9,-6 C10,-4 5,-3 2,-6 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.6" });
          g.appendChild(puff1); g.appendChild(puff2);
          g.appendChild(el("path", { d: "M-11,-5 H11 L8.5,14 Q0,16 -8.5,14 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("path", { d: "M-4.5,-5 H-0.5 L-1,14.8 H-4.2 Z", fill: p.pink, opacity: "0.85" }));
          g.appendChild(el("path", { d: "M3.5,-5 H7.2 L5.8,14.2 H2.8 Z", fill: p.pink, opacity: "0.85" }));
          g.appendChild(el("path", { d: "M-11,-5 H11 L8.5,14 Q0,16 -8.5,14 Z", fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              const c1 = tapAge !== null && tapAge < 1.6 ? frac(tapAge / 1.6) : frac(t / 4.2);
              const c2 = tapAge !== null && tapAge < 1.6 ? frac(tapAge / 1.6 + 0.2) : frac(t / 4.2 + 0.45);
              puff1.setAttribute("transform", `translate(0 ${(c1 < 0.35 ? -Math.sin((c1 / 0.35) * Math.PI) * 5.2 : 0).toFixed(1)})`);
              puff2.setAttribute("transform", `translate(0 ${(c2 < 0.35 ? -Math.sin((c2 / 0.35) * Math.PI) * 4.6 : 0).toFixed(1)})`);
            },
          };
        },
      },
      {
        id: "mech-desk-lamp",
        cat: "daily",
        num: "#M45",
        name: "柔光复古小台灯",
        desc: "圆润马卡龙小台灯洒下一束柔暖光锥轻轻明暗呼吸；戳一下切换暖黄 / 梦幻淡紫柔光！",
        sampleText: "夜深啦，小台灯陪你亮着一盏暖光 💡",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const cone = el("path", { d: "M-7.5,-3 L-14,15 H10 L5.5,-3 Z", fill: p.yellow, opacity: "0.45" });
          g.appendChild(cone);
          g.appendChild(el("path", { d: "M3,14 L9,3 L2,-6", fill: "none", stroke: p.stroke, "stroke-width": "2.0" }));
          g.appendChild(el("ellipse", { cx: 3, cy: 14.5, rx: 8.5, ry: 2.8, fill: p.mint, stroke: p.stroke, "stroke-width": "1.75" }));
          const shade = el("path", { d: "M-10,-2 C-9,-11 -4,-13 1,-12 C6,-11 8,-6 7,-2 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.8" });
          g.appendChild(shade);
          svg.appendChild(g);
          let modePurple = false, latched = false;
          return {
            svg,
            animate(t, tapAge) {
              if (tapAge !== null && tapAge < 0.2 && !latched) { modePurple = !modePurple; cone.setAttribute("fill", modePurple ? p.lav : p.yellow); latched = true; }
              else if (tapAge === null) latched = false;
              cone.setAttribute("opacity", (0.35 + 0.22 * Math.sin((t * TWO_PI) / 3.8)).toFixed(2));
              shade.setAttribute("transform", `rotate(${(Math.sin((t * TWO_PI) / 4.8) * 3).toFixed(1)} 2 -6)`);
            },
          };
        },
      },
      {
        id: "mech-calendar",
        cat: "daily",
        num: "#M46",
        name: "翻页桌面小台历",
        desc: "圆角迷你桌面小台历每隔几秒柔和向上翻过一页，在 ♥ 与 ✦ 之间切换新的一天；戳一下翻页！",
        sampleText: "翻开新的一页，今天也要顺顺利利 📅",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          g.appendChild(el("rect", { x: -12.5, y: -10, width: 25, height: 24, rx: 4.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("path", { d: "M-12.5,-4 H12.5 V-6 Q12.5,-10 8.5,-10 H-8.5 Q-12.5,-10 -12.5,-6 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.6" }));
          g.appendChild(el("line", { x1: -6, y1: -13, x2: -6, y2: -7.5, stroke: p.stroke, "stroke-width": "2.0" }));
          g.appendChild(el("line", { x1: 6, y1: -13, x2: 6, y2: -7.5, stroke: p.stroke, "stroke-width": "2.0" }));
          g.appendChild(el("path", { d: "M0,3.2 C0,1.2 -3.4,0 -4,2.2 C-4.6,4.4 0,7.4 0,7.4 C0,7.4 4.6,4.4 4,2.2 C3.4,0 0,1.2 0,3.2 Z", fill: p.berry }));
          const topPage = el("g");
          const pageRect = el("rect", { x: -11.5, y: -3.5, width: 23, height: 16.5, rx: 3.2, fill: p.fill, stroke: p.stroke, "stroke-width": "1.2" });
          const pageStar = el("path", { d: "M0,0.5 L1.4,4.0 L5.0,5.2 L1.4,6.4 L0,9.8 L-1.4,6.4 L-5.0,5.2 L-1.4,4.0 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.0" });
          topPage.appendChild(pageRect);
          topPage.appendChild(pageStar);
          g.appendChild(topPage);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              const cyc = tapAge !== null && tapAge < 2.4 ? frac(tapAge / 2.4) : frac(t / 5.8);
              // Flip smoothly across the top hinge (-3.5) from +1 through 0 into the upper half (-0.72)!
              let sy = 1;
              if (cyc < 0.45) {
                const u = 0.5 - 0.5 * Math.cos((cyc / 0.45) * Math.PI);
                sy = 1 - u * 1.72; // +1 -> -0.72
              } else if (cyc < 0.72) {
                sy = -0.72;
              } else {
                const u = 0.5 - 0.5 * Math.cos(((cyc - 0.72) / 0.28) * Math.PI);
                sy = -0.72 + u * 1.72;
              }
              topPage.setAttribute("transform", `translate(0 -3.5) scale(1 ${sy.toFixed(3)}) translate(0 3.5)`);
              pageStar.setAttribute("opacity", sy > 0.05 ? "1" : "0");
              pageRect.setAttribute("fill", sy >= 0 ? p.fill : p.yellow);
              pageRect.setAttribute("fill-opacity", sy >= 0 ? "1" : "0.45");
            },
          };
        },
      },
      {
        id: "mech-honey-jar",
        cat: "bakery",
        num: "#M47",
        name: "蘸蜜小蜂蜜罐",
        desc: "圆肚肚暖金小蜂蜜罐，木头蜂蜜棒在罐口慢悠悠轻提、垂下一滴晶莹蜂蜜；戳一下温柔蘸一次！",
        sampleText: "甜滋滋的小蜂蜜罐分你一勺 🍯",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const dipper = el("g");
          dipper.appendChild(el("line", { x1: 2, y1: -4, x2: 10, y2: -15, stroke: p.stroke, "stroke-width": "1.8" }));
          dipper.appendChild(el("ellipse", { cx: 2, cy: -4, rx: 3.4, ry: 2.5, fill: p.warm, stroke: p.stroke, "stroke-width": "1.4", transform: "rotate(-45 2 -4)" }));
          const drop = el("circle", { cx: 0.5, cy: 0, r: 1.5, fill: p.yellow, stroke: p.stroke, "stroke-width": "0.9" });
          dipper.appendChild(drop);
          g.appendChild(dipper);
          g.appendChild(el("path", { d: "M-8,-4 H8 C13,-1 13,11 8,14.5 H-8 C-13,11 -13,-1 -8,-4 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("rect", { x: -9.5, y: -6.2, width: 19, height: 3.6, rx: 1.8, fill: p.fill, stroke: p.stroke, "stroke-width": "1.6" }));
          g.appendChild(el("rect", { x: -6.5, y: 2.5, width: 13, height: 6.5, rx: 2.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.3" }));
          g.appendChild(el("circle", { cx: 0, cy: 5.8, r: 1.6, fill: p.warm }));
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              const cyc = tapAge !== null && tapAge < 2.2 ? frac(tapAge / 2.2) : frac(t / 5.0);
              const lift = Math.sin(cyc * Math.PI);
              dipper.setAttribute("transform", `translate(${(lift * 1.5).toFixed(1)} ${(-lift * 5.2).toFixed(1)})`);
              drop.setAttribute("cy", (lift * 4.5).toFixed(1));
              drop.setAttribute("opacity", (lift * 0.95).toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-onigiri",
        cat: "bakery",
        num: "#M48",
        name: "不倒翁海苔小饭团",
        desc: "圆润三角小饭团坐在粉彩小碟上，像不倒翁一样温柔左右摇摆；戳一下开心多晃两下！",
        sampleText: "暖乎乎的小饭团也要乖乖吃饭呀 🍙",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          g.appendChild(el("ellipse", { cx: 0, cy: 12.5, rx: 13.5, ry: 3.4, fill: p.blue, stroke: p.stroke, "stroke-width": "1.65" }));
          const rice = el("g");
          rice.appendChild(el("path", { d: "M0,-12.5 C4.5,-12.5 13,2 13,7.5 C13,11.5 8,12.2 0,12.2 C-8,12.2 -13,11.5 -13,7.5 C-13,2 -4.5,-12.5 0,-12.5 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          rice.appendChild(el("path", { d: "M-5.8,4.2 H5.8 L6.2,12.0 H-6.2 Z", fill: "#69616E", stroke: p.stroke, "stroke-width": "1.4" }));
          rice.appendChild(el("circle", { cx: -6.5, cy: 1.8, r: 2.4, fill: p.pink, opacity: "0.8" }));
          rice.appendChild(el("circle", { cx: 6.5, cy: 1.8, r: 2.4, fill: p.pink, opacity: "0.8" }));
          rice.appendChild(el("circle", { cx: -3.8, cy: 0.4, r: 1.35, fill: p.stroke }));
          rice.appendChild(el("circle", { cx: 3.8, cy: 0.4, r: 1.35, fill: p.stroke }));
          g.appendChild(rice);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              let deg = Math.sin((t * TWO_PI) / 3.4) * 7.5;
              if (tapAge !== null && tapAge < 1.4) deg += Math.sin((tapAge / 1.4) * TWO_PI * 2.5) * (1 - tapAge / 1.4) * 16;
              rice.setAttribute("transform", `rotate(${deg.toFixed(1)} 0 12)`);
            },
          };
        },
      },
      {
        id: "mech-sakura-branch",
        cat: "craft",
        num: "#M49",
        name: "飘落樱花小花枝",
        desc: "斜斜一枝粉嫩樱花轻轻微晃，两片小花瓣悠悠打转飘落；戳一下花枝轻摇飘起小樱花雨！",
        sampleText: "风吹过，樱花瓣慢悠悠飘落在消息上 🌸",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const branch = el("g");
          branch.appendChild(el("path", { d: "M-16,-6 Q-4,-9 14,-2", fill: "none", stroke: p.stroke, "stroke-width": "2.0" }));
          // Two soft 5-petal blossoms
          function addBlossom(cx, cy, r) {
            const bg = el("g", { transform: `translate(${cx} ${cy})` });
            for (let i = 0; i < 5; i++) {
              bg.appendChild(el("circle", { cx: 0, cy: -r, r: r * 0.72, fill: p.pink, stroke: p.stroke, "stroke-width": "1.2", transform: `rotate(${i * 72})` }));
            }
            bg.appendChild(el("circle", { cx: 0, cy: 0, r: r * 0.45, fill: p.yellow }));
            branch.appendChild(bg);
          }
          addBlossom(-5, -8, 3.6);
          addBlossom(7, -5, 3.2);
          g.appendChild(branch);
          // 2 drifting petals
          const petals = [0, 1].map(() => {
            const pt = el("path", { d: "M0,-2.6 C2.2,-2.2 2.6,1.2 0,2.8 C-2.6,1.2 -2.2,-2.2 0,-2.6 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.0" });
            g.appendChild(pt);
            return pt;
          });
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              let sway = Math.sin((t * TWO_PI) / 4.2) * 4;
              const fast = tapAge !== null && tapAge < 2.2;
              if (fast) sway += Math.sin((tapAge / 2.2) * TWO_PI * 2) * (1 - tapAge / 2.2) * 7;
              branch.setAttribute("transform", `rotate(${sway.toFixed(1)} -16 -6)`);
              petals.forEach((pt, i) => {
                const prog = fast ? frac(tapAge / 2.2 + i * 0.35) : frac(t / 4.8 + i * 0.5);
                const px = (i === 0 ? -4 : 6) + Math.sin(prog * TWO_PI) * 5.5 - prog * 3;
                const py = -4 + prog * 21;
                pt.setAttribute("transform", `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(prog * 140).toFixed(1)})`);
                pt.setAttribute("opacity", (Math.sin(prog * Math.PI) * 0.92).toFixed(2));
              });
            },
          };
        },
      },
      {
        id: "mech-sky-lantern",
        cat: "craft",
        num: "#M50",
        name: "升空许愿孔明灯",
        desc: "暖黄圆拱小孔明灯底灯轻柔呼吸，随夜风悠悠上下浮沉微晃；戳一下暖光变亮缓缓升起一截！",
        sampleText: "放一盏暖暖小孔明灯，愿你所愿皆成 🏮",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const lantern = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const aura = el("circle", { cx: 0, cy: 2, r: 14, fill: p.yellow, opacity: "0.28" });
          lantern.appendChild(aura);
          lantern.appendChild(el("path", { d: "M-8,10 L-11,-3 C-11.5,-11 -6,-14.5 0,-14.5 C6,-14.5 11.5,-11 11,-3 L8,10 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.8" }));
          lantern.appendChild(el("path", { d: "M-4.5,-14 Q-5,-2 -3.8,10 M4.5,-14 Q5,-2 3.8,10", fill: "none", stroke: p.stroke, "stroke-width": "1.1", opacity: "0.45" }));
          lantern.appendChild(el("ellipse", { cx: 0, cy: 10, rx: 8, ry: 2.2, fill: p.warm, stroke: p.stroke, "stroke-width": "1.5" }));
          lantern.appendChild(el("circle", { cx: 0, cy: 8.5, r: 3.2, fill: "#FFFDF2", opacity: "0.85" }));
          svg.appendChild(lantern);
          return {
            svg,
            animate(t, tapAge) {
              let ty = Math.sin((t * TWO_PI) / 4.4) * 2.6, rot = Math.cos((t * TWO_PI) / 4.4) * 3.2, aOp = 0.25 + 0.15 * Math.sin((t * TWO_PI) / 2.8);
              if (tapAge !== null && tapAge < 2.0) {
                const u = tapAge / 2.0; ty -= Math.sin(u * Math.PI) * 5.2; aOp += Math.sin(u * Math.PI) * 0.4;
              }
              lantern.setAttribute("transform", `translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(1)})`);
              aura.setAttribute("opacity", Math.min(0.85, aOp).toFixed(2));
            },
          };
        },
      },

      // ==================== 新增 10 款跨主题脑洞机关 (#M51 ~ #M60) ====================
      {
        id: "mech-mini-train",
        cat: "park",
        num: "#M51",
        name: "呜呜冒烟小火车",
        desc: "圆润马卡龙蒸汽小火车头，车轮慢悠悠滚动、烟囱口缓缓吐出圆圆小白烟圈；戳一下连冒两朵小烟！",
        sampleText: "呜呜——开往开心站的小火车出发啦 🚂",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const puff1 = el("circle", { cx: -7.5, cy: -10, r: 2.6, fill: p.fill, stroke: p.stroke, "stroke-width": "1.2" });
          const puff2 = el("circle", { cx: -4, cy: -14, r: 3.4, fill: p.fill, stroke: p.stroke, "stroke-width": "1.2" });
          g.appendChild(puff1); g.appendChild(puff2);
          const body = el("g");
          // Chimney + boiler + cab
          body.appendChild(el("rect", { x: -10, y: -9, width: 4.8, height: 6.5, rx: 1.5, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.6" }));
          body.appendChild(el("rect", { x: -13.5, y: -2.5, width: 16, height: 11.5, rx: 4.0, fill: p.blue, stroke: p.stroke, "stroke-width": "1.8" }));
          body.appendChild(el("rect", { x: 1, y: -8.5, width: 11.5, height: 17.5, rx: 3.5, fill: p.pink, stroke: p.stroke, "stroke-width": "1.8" }));
          body.appendChild(el("rect", { x: 3.6, y: -5.5, width: 6.2, height: 5.5, rx: 1.8, fill: p.fill, stroke: p.stroke, "stroke-width": "1.3" }));
          // Wheels
          const w1 = el("g"), w2 = el("g");
          for (const [wg, cx] of [[w1, -8], [w2, 6.5]]) {
            wg.appendChild(el("circle", { cx: 0, cy: 0, r: 4.0, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.6" }));
            wg.appendChild(el("line", { x1: -3.2, y1: 0, x2: 3.2, y2: 0, stroke: p.stroke, "stroke-width": "1.1" }));
            wg.setAttribute("transform", `translate(${cx} 10.5)`);
            body.appendChild(wg);
          }
          g.appendChild(body);
          svg.appendChild(g);

          let ang = 0, smokePhase = 0, lastT = 0;
          return {
            svg,
            animate(t, tapAge) {
              const dt = Math.min(0.08, Math.max(0, t - lastT)); lastT = t;
              const spd = (tapAge !== null && tapAge < 1.8) ? 2.2 : 1.0;
              ang = (ang - dt * 95 * spd) % 360;
              smokePhase = (smokePhase + dt * (spd > 1 ? 0.95 : 0.38)) % 1;
              w1.setAttribute("transform", `translate(-8 10.5) rotate(${ang.toFixed(1)})`);
              w2.setAttribute("transform", `translate(6.5 10.5) rotate(${ang.toFixed(1)})`);
              body.setAttribute("transform", `translate(0 ${(Math.sin(t * 5) * 0.6).toFixed(2)})`);
              const p1 = smokePhase, p2 = frac(smokePhase + 0.5);
              puff1.setAttribute("transform", `translate(${(p1 * 7).toFixed(1)} ${(-p1 * 8).toFixed(1)}) scale(${(0.7 + p1 * 0.6).toFixed(2)})`);
              puff1.setAttribute("opacity", (Math.sin(p1 * Math.PI) * 0.9).toFixed(2));
              puff2.setAttribute("transform", `translate(${(p2 * 8).toFixed(1)} ${(-p2 * 9).toFixed(1)}) scale(${(0.7 + p2 * 0.6).toFixed(2)})`);
              puff2.setAttribute("opacity", (Math.sin(p2 * Math.PI) * 0.85).toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-rocket",
        cat: "park",
        num: "#M52",
        name: "浮飞复古小火箭",
        desc: "圆润马卡龙复古小火箭斜斜轻盈浮飞，尾端一簇暖黄小尾焰轻闪；戳一下尾焰亮起向前轻冲一截！",
        sampleText: "咻——坐上马卡龙小火箭去兜风 🚀",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const rocket = el("g", { transform: "rotate(38)" });
          const flame = el("path", { d: "M-3.5,11 Q0,19 3.5,11 Q0,14 -3.5,11 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.2" });
          rocket.appendChild(flame);
          // Side fins
          rocket.appendChild(el("path", { d: "M-6.5,4 L-11,10.5 L-5.5,10 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.5" }));
          rocket.appendChild(el("path", { d: "M6.5,4 L11,10.5 L5.5,10 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.5" }));
          // Chubby capsule body
          rocket.appendChild(el("path", { d: "M0,-14.5 C6.5,-9.5 7.5,2 6,10.5 H-6 C-7.5,2 -6.5,-9.5 0,-14.5 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" }));
          rocket.appendChild(el("path", { d: "M-4.6,-8.5 Q0,-6.5 4.6,-8.5 L0,-14.5 Z", fill: p.berry, stroke: p.stroke, "stroke-width": "1.4" }));
          rocket.appendChild(el("circle", { cx: 0, cy: -1, r: 3.3, fill: p.blue, stroke: p.stroke, "stroke-width": "1.45" }));
          root.appendChild(rocket);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              let dy = Math.sin((t * TWO_PI) / 3.4) * 2.2, dx = 0;
              let fSc = 0.85 + 0.25 * Math.sin(t * 7);
              if (tapAge !== null && tapAge < 1.5) {
                const u = tapAge / 1.5;
                dx = Math.sin(u * Math.PI) * 4.5;
                dy -= Math.sin(u * Math.PI) * 5.2;
                fSc = 1.25;
              }
              root.setAttribute("transform", `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
              flame.setAttribute("transform", `translate(0 11) scale(1 ${fSc.toFixed(2)}) translate(0 -11)`);
            },
          };
        },
      },
      {
        id: "mech-palm-island",
        cat: "ocean",
        num: "#M53",
        name: "掉椰子小海岛",
        desc: "迷你金黄小沙滩岛上弯弯椰子树随海风摇曳；戳一下树上掉下一颗圆滚滚小椰子轻轻弹一下！",
        sampleText: "去暖暖的小椰子树海岛度假吧 🏝️",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Sand mound
          g.appendChild(el("path", { d: "M-15,13 Q0,5 15,13 Q0,16 -15,13 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.75" }));
          // Swaying palm tree
          const tree = el("g");
          tree.appendChild(el("path", { d: "M-1,10 Q-4,0 1,-9", fill: "none", stroke: p.stroke, "stroke-width": "2.4" }));
          tree.appendChild(el("path", { d: "M1,-9 C-4,-15 -12,-14 -13,-9 C-8,-10 -3,-9 1,-9 Z", fill: p.mint, stroke: p.stroke, "stroke-width": "1.5" }));
          tree.appendChild(el("path", { d: "M1,-9 C6,-16 13,-14 14,-9 C9,-10 4,-9 1,-9 Z", fill: p.mint, stroke: p.stroke, "stroke-width": "1.5" }));
          tree.appendChild(el("path", { d: "M1,-9 C-2,-16 4,-19 8,-15 C5,-13 2,-10 1,-9 Z", fill: p.mint, stroke: p.stroke, "stroke-width": "1.5" }));
          tree.appendChild(el("circle", { cx: -1.5, cy: -7.5, r: 2.1, fill: p.warm, stroke: p.stroke, "stroke-width": "1.2" }));
          g.appendChild(tree);
          // Dropping coconut
          const coco = el("circle", { cx: 3.5, cy: -7, r: 2.2, fill: p.warm, stroke: p.stroke, "stroke-width": "1.3" });
          g.appendChild(coco);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              const sw = Math.sin((t * TWO_PI) / 4.2) * 5;
              tree.setAttribute("transform", `rotate(${sw.toFixed(1)} -1 10)`);
              const cyc = tapAge !== null && tapAge < 2.0 ? frac(tapAge / 2.0) : frac(t / 6.2);
              let cy = -7, op = 1;
              if (cyc < 0.35) {
                const u = cyc / 0.35;
                cy = -7 + u * u * 18.5;
              } else if (cyc < 0.55) {
                const u = (cyc - 0.35) / 0.20;
                cy = 11.5 - Math.sin(u * Math.PI) * 3.2;
              } else if (cyc < 0.85) {
                cy = 11.5;
                op = 1 - (cyc - 0.55) / 0.30;
              } else {
                cy = -7;
                op = (cyc - 0.85) / 0.15;
              }
              coco.setAttribute("cy", cy.toFixed(1));
              coco.setAttribute("opacity", op.toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-beach-umbrella",
        cat: "ocean",
        num: "#M54",
        name: "海风条纹遮阳伞",
        desc: "粉白条纹海边小遮阳伞随海风轻轻摇晃，伞下小沙滩球慢悠悠滚一下；戳一下沙滩球轻蹦！",
        sampleText: "在海边遮阳伞下吹着海风发呆 ⛱️",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Beach sand curve
          g.appendChild(el("path", { d: "M-16,13.5 Q0,8.5 16,13.5 Q0,16 -16,13.5 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.65" }));
          // Umbrella pivoting at base (-2, 11)
          const umb = el("g");
          umb.appendChild(el("line", { x1: -2, y1: 11, x2: -4, y2: -10, stroke: p.stroke, "stroke-width": "1.9" }));
          umb.appendChild(el("path", { d: "M-16,-4 C-15,-13 -7,-16 -4,-15 C2,-16 10,-12 10,-3 Q4,-5 -2,-4 Q-9,-5 -16,-4 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" }));
          umb.appendChild(el("path", { d: "M-9,-4 C-8,-12 -6,-15 -4,-15 C-1,-15 2,-12 3,-4 Q-3,-5 -9,-4 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.35" }));
          g.appendChild(umb);
          // Mini beach ball rolling beside umbrella
          const ball = el("g");
          ball.appendChild(el("circle", { cx: 0, cy: 0, r: 3.8, fill: p.blue, stroke: p.stroke, "stroke-width": "1.45" }));
          ball.appendChild(el("path", { d: "M-2.8,-2.5 Q0,0 2.8,2.5 M-2.8,2.5 Q0,0 2.8,-2.5", fill: "none", stroke: p.fill, "stroke-width": "1.2" }));
          g.appendChild(ball);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              const sw = Math.sin((t * TWO_PI) / 4.2) * 4.5;
              umb.setAttribute("transform", `rotate(${sw.toFixed(1)} -2 11)`);
              let bx = 8 + Math.sin((t * TWO_PI) / 4.6) * 2.4;
              let by = 9.5;
              if (tapAge !== null && tapAge < 1.2) by -= Math.sin((tapAge / 1.2) * Math.PI) * 5.2;
              ball.setAttribute("transform", `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${((bx - 8) * 22).toFixed(1)})`);
            },
          };
        },
      },
      {
        id: "mech-swing",
        cat: "nature",
        num: "#M55",
        name: "小团荡秋千",
        desc: "两根细绳顶部牢牢挂在横杆小环上，木板和软萌小团子做真实平行摆动荡秋千；戳一下温柔荡高！",
        sampleText: "乘着傍晚微风慢慢荡秋千 🌿",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Top horizontal bar + two fixed anchor rings at (-7.5, -16) and (+7.5, -16)
          g.appendChild(el("line", { x1: -15, y1: -16, x2: 15, y2: -16, stroke: p.stroke, "stroke-width": "2.1" }));
          const ropeL = el("line", { x1: -7.5, y1: -16, x2: -7.5, y2: 9, stroke: p.stroke, "stroke-width": "1.35" });
          const ropeR = el("line", { x1: 7.5, y1: -16, x2: 7.5, y2: 9, stroke: p.stroke, "stroke-width": "1.35" });
          g.appendChild(ropeL); g.appendChild(ropeR);
          g.appendChild(el("circle", { cx: -7.5, cy: -16, r: 1.7, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.2" }));
          g.appendChild(el("circle", { cx: 7.5, cy: -16, r: 1.7, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.2" }));
          // Seat + mini mochi staying level via true parallelogram swing!
          const seat = el("g");
          seat.appendChild(el("rect", { x: -10, y: -1.5, width: 20, height: 3.4, rx: 1.7, fill: p.warm, stroke: p.stroke, "stroke-width": "1.6" }));
          seat.appendChild(el("ellipse", { cx: 0, cy: -6.5, rx: 6.2, ry: 5.2, fill: p.fill, stroke: p.stroke, "stroke-width": "1.7" }));
          seat.appendChild(el("circle", { cx: -2.2, cy: -6.2, r: 0.9, fill: p.stroke }));
          seat.appendChild(el("circle", { cx: 2.2, cy: -6.2, r: 0.9, fill: p.stroke }));
          seat.appendChild(el("circle", { cx: -3.8, cy: -5.2, r: 1.4, fill: p.pink, opacity: "0.8" }));
          seat.appendChild(el("circle", { cx: 3.8, cy: -5.2, r: 1.4, fill: p.pink, opacity: "0.8" }));
          g.appendChild(seat);
          svg.appendChild(g);
          const L = 25.0;
          return {
            svg,
            animate(t, tapAge) {
              let amp = 0.22; // radians (~12.6 deg)
              if (tapAge !== null && tapAge < 2.0) amp += Math.sin((tapAge / 2.0) * Math.PI) * 0.20;
              const rad = Math.sin((t * TWO_PI) / 3.8) * amp;
              const dx = Math.sin(rad) * L;
              const dy = -16 + Math.cos(rad) * L;
              ropeL.setAttribute("x2", (-7.5 + dx).toFixed(2));
              ropeL.setAttribute("y2", dy.toFixed(2));
              ropeR.setAttribute("x2", (7.5 + dx).toFixed(2));
              ropeR.setAttribute("y2", dy.toFixed(2));
              seat.setAttribute("transform", `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
            },
          };
        },
      },
      {
        id: "mech-magic-broom",
        cat: "magic",
        num: "#M56",
        name: "悬浮魔法小扫把",
        desc: "暖木小魔法扫把系着淡粉蝴蝶结，轻盈上下悬停微晃、尾端飘出两颗小星点；戳一下轻飞一截！",
        sampleText: "骑着小魔法扫把去送信啦 ✨",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const broom = el("g");
          broom.appendChild(el("line", { x1: -15, y1: -4, x2: 7, y2: 3, stroke: p.stroke, "stroke-width": "2.4" }));
          broom.appendChild(el("path", { d: "M6,2.5 L16,-2 C18,2 17,9 13,11 L5,4 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.7" }));
          broom.appendChild(el("path", { d: "M6,2.5 L14,4 M5.5,3.5 L12.5,8", fill: "none", stroke: p.stroke, "stroke-width": "1.1", opacity: "0.55" }));
          // Cute ribbon bow tied at bristles
          broom.appendChild(el("circle", { cx: 6, cy: 2.5, r: 2.4, fill: p.pink, stroke: p.stroke, "stroke-width": "1.3" }));
          g.appendChild(broom);
          const s1 = el("circle", { cx: 17, cy: 7, r: 1.5, fill: p.yellow });
          const s2 = el("circle", { cx: 14, cy: 12, r: 1.1, fill: p.pink });
          g.appendChild(s1); g.appendChild(s2);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              let ty = Math.sin((t * TWO_PI) / 3.4) * 2.2, tx = 0, rot = Math.cos((t * TWO_PI) / 3.4) * 3.5;
              if (tapAge !== null && tapAge < 1.5) {
                const u = tapAge / 1.5; tx = -Math.sin(u * Math.PI) * 5.0; ty -= Math.sin(u * Math.PI) * 3.2;
              }
              broom.setAttribute("transform", `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${rot.toFixed(1)})`);
              s1.setAttribute("opacity", (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.6))).toFixed(2));
              s2.setAttribute("opacity", (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.6 + 2.0))).toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-bath-duck",
        cat: "daily",
        num: "#M57",
        name: "泡泡浴缸小鸭鸭",
        desc: "奶白小浴缸里漂着浅黄小鸭鸭，水面慢慢冒出两颗透明小肥皂泡上浮；戳一下小鸭开心点头！",
        sampleText: "泡个香喷喷的暖水泡泡浴放松一下 🛁",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Cute rubber duck peeking from tub
          const duck = el("g");
          duck.appendChild(el("circle", { cx: -2, cy: -5, r: 5.0, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.65" }));
          duck.appendChild(el("path", { d: "M-6.8,-4.5 L-9.8,-3.5 L-6.8,-2.2 Z", fill: p.warm, stroke: p.stroke, "stroke-width": "1.2" }));
          duck.appendChild(el("circle", { cx: -3.6, cy: -5.5, r: 0.9, fill: p.stroke }));
          g.appendChild(duck);
          // Bubbles rising
          const b1 = el("circle", { cx: 7, cy: -4, r: 2.4, fill: p.blue, "fill-opacity": "0.35", stroke: p.stroke, "stroke-width": "1.15" });
          const b2 = el("circle", { cx: 11, cy: -8, r: 1.6, fill: p.pink, "fill-opacity": "0.35", stroke: p.stroke, "stroke-width": "1.1" });
          g.appendChild(b1); g.appendChild(b2);
          // Tub body
          g.appendChild(el("path", { d: "M-14,0 H14 C14,10 10,13.5 0,13.5 C-10,13.5 -14,10 -14,0 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("rect", { x: -15.5, y: -1.8, width: 31, height: 3.0, rx: 1.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.6" }));
          g.appendChild(el("line", { x1: -9, y1: 13.5, x2: -10.5, y2: 16, stroke: p.stroke, "stroke-width": "2.0" }));
          g.appendChild(el("line", { x1: 9, y1: 13.5, x2: 10.5, y2: 16, stroke: p.stroke, "stroke-width": "2.0" }));
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              let dy = Math.sin((t * TWO_PI) / 3.2) * 1.2, drot = Math.cos((t * TWO_PI) / 3.2) * 4;
              if (tapAge !== null && tapAge < 1.2) {
                const u = tapAge / 1.2; dy -= Math.sin(u * Math.PI) * 2.8; drot -= Math.sin(u * TWO_PI) * 10;
              }
              duck.setAttribute("transform", `translate(0 ${dy.toFixed(1)}) rotate(${drot.toFixed(1)} -2 -2)`);
              const p1 = frac(t / 3.4), p2 = frac(t / 3.4 + 0.45);
              b1.setAttribute("transform", `translate(0 ${(-p1 * 9).toFixed(1)})`);
              b1.setAttribute("opacity", (Math.sin(p1 * Math.PI) * 0.9).toFixed(2));
              b2.setAttribute("transform", `translate(0 ${(-p2 * 9).toFixed(1)})`);
              b2.setAttribute("opacity", (Math.sin(p2 * Math.PI) * 0.85).toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-yarn-ball",
        cat: "daily",
        num: "#M58",
        name: "慢滚粉彩毛线球",
        desc: "圆滚滚淡粉小毛线球拖着软软毛线尾巴，像被小猫轻拨了一样温柔左右慢滚；戳一下多滚半圈！",
        sampleText: "骨碌碌～软乎乎的小毛线球滚过来啦 🧶",
        align: "right",
        build(p) {
          const cid = `yb-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("circle", { cx: 0, cy: 0, r: 10.5 }));
          defs.appendChild(cp); svg.appendChild(defs);
          // Trailing yarn tail
          g.appendChild(el("path", { d: "M-16,12 Q-10,9 -4,11 Q4,13 15,10", fill: "none", stroke: p.stroke, "stroke-width": "1.6" }));
          const ball = el("g");
          ball.appendChild(el("circle", { cx: 0, cy: 0, r: 10.5, fill: p.pink }));
          const lines = el("g", { "clip-path": `url(#${cid})`, fill: "none", stroke: p.stroke, "stroke-width": "1.35", opacity: "0.7" });
          lines.appendChild(el("path", { d: "M-10,-4 Q0,-9 10,-2 M-11,2 Q0,-3 11,4 M-8,8 Q0,4 9,9 M-5,-10 Q2,0 -4,10 M2,-10 Q8,0 2,10" }));
          ball.appendChild(lines);
          ball.appendChild(el("circle", { cx: 0, cy: 0, r: 10.5, fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(ball);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              let x = Math.sin((t * TWO_PI) / 4.8) * 5.0;
              let extra = 0;
              if (tapAge !== null && tapAge < 1.5) extra = Math.sin((tapAge / 1.5) * Math.PI) * 90;
              const deg = x * 12 + extra;
              ball.setAttribute("transform", `translate(${x.toFixed(1)} 1) rotate(${deg.toFixed(1)})`);
            },
          };
        },
      },
      {
        id: "mech-marshmallow",
        cat: "bakery",
        num: "#M59",
        name: "慢烤小棉花糖串",
        desc: "小木签串着两颗胖乎乎白棉花糖，在暖光上方慢悠悠自转烘烤、泛出浅暖焦糖光泽；戳一下轻摇！",
        sampleText: "烤得外脆里软的甜甜小棉花糖串 🍡",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const stick = el("g");
          stick.appendChild(el("line", { x1: -14, y1: 12, x2: 12, y2: -14, stroke: p.stroke, "stroke-width": "2.0" }));
          const m1 = el("rect", { x: -8, y: -3, width: 11, height: 10, rx: 4.0, fill: p.fill, stroke: p.stroke, "stroke-width": "1.75", transform: "rotate(-45 -2.5 2)" });
          const m2 = el("rect", { x: 0, y: -11, width: 11, height: 10, rx: 4.0, fill: p.fill, stroke: p.stroke, "stroke-width": "1.75", transform: "rotate(-45 5.5 -6)" });
          const toast1 = el("ellipse", { cx: -2.5, cy: 2, rx: 3.6, ry: 2.2, fill: p.warm, opacity: "0.2", transform: "rotate(-45 -2.5 2)" });
          const toast2 = el("ellipse", { cx: 5.5, cy: -6, rx: 3.6, ry: 2.2, fill: p.warm, opacity: "0.2", transform: "rotate(-45 5.5 -6)" });
          stick.appendChild(m1); stick.appendChild(m2); stick.appendChild(toast1); stick.appendChild(toast2);
          g.appendChild(stick);
          // Soft warm embers below
          const ember = el("ellipse", { cx: 2, cy: 14, rx: 10, ry: 3.0, fill: p.yellow, opacity: "0.55" });
          g.appendChild(ember);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              const w = 0.5 + 0.5 * Math.sin((t * TWO_PI) / 4.4);
              toast1.setAttribute("opacity", (0.15 + w * 0.65).toFixed(2));
              toast2.setAttribute("opacity", (0.15 + w * 0.65).toFixed(2));
              let rot = Math.sin((t * TWO_PI) / 3.8) * 5;
              if (tapAge !== null && tapAge < 1.2) rot += Math.sin((tapAge / 1.2) * TWO_PI * 2) * (1 - tapAge / 1.2) * 10;
              stick.setAttribute("transform", `rotate(${rot.toFixed(1)} -12 10)`);
              ember.setAttribute("opacity", (0.4 + w * 0.35).toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-wax-seal",
        cat: "craft",
        num: "#M60",
        name: "盖爱心火漆小印章",
        desc: "复古小火漆印章轻轻向下压一下 → 抬起后留下一枚粉粉爱心火漆印！戳一下立刻温柔盖一枚！",
        sampleText: "盖上一枚粉粉爱心火漆印封存今日份开心 💌",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Stamped wax seal revealed on paper below
          const seal = el("g");
          seal.appendChild(el("circle", { cx: 0, cy: 11.5, r: 6.5, fill: p.berry, stroke: p.stroke, "stroke-width": "1.5" }));
          seal.appendChild(el("path", { d: "M0,10.2 C0,8.8 -2.4,8 -2.8,9.6 C-3.2,11.2 0,13.5 0,13.5 C0,13.5 3.2,11.2 2.8,9.6 C2.4,8 0,8.8 0,10.2 Z", fill: p.fill }));
          g.appendChild(seal);
          // Stamp handle
          const stamp = el("g");
          stamp.appendChild(el("path", { d: "M-3.5,-13 C-3.5,-17 3.5,-17 3.5,-13 C3.5,-9 2,-6 2,-2 H-2 C-2,-6 -3.5,-9 -3.5,-13 Z", fill: p.warm, stroke: p.stroke, "stroke-width": "1.75" }));
          stamp.appendChild(el("rect", { x: -7, y: -2, width: 14, height: 4.2, rx: 1.8, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.65" }));
          g.appendChild(stamp);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              const cyc = tapAge !== null && tapAge < 2.6 ? frac(tapAge / 2.6) : frac(t / 5.6);
              let sy = 0, sealOp = 1;
              if (cyc < 0.25) {
                const u = 0.5 - 0.5 * Math.cos((cyc / 0.25) * Math.PI);
                sy = u * 9.5;
                sealOp = 0;
              } else if (cyc < 0.5) {
                const u = 0.5 - 0.5 * Math.cos(((cyc - 0.25) / 0.25) * Math.PI);
                sy = 9.5 * (1 - u);
                sealOp = 1;
              } else {
                sy = 0;
                sealOp = cyc > 0.88 ? (1 - cyc) / 0.12 : 1;
              }
              stamp.setAttribute("transform", `translate(0 ${sy.toFixed(1)})`);
              seal.setAttribute("opacity", sealOp.toFixed(2));
            },
          };
        },
      },

      // ==================== 凑满 100 款大满贯 · 新增 10 款 (#M61 ~ #M70) ====================
      {
        id: "mech-circus-tent",
        cat: "park",
        num: "#M61",
        name: "飘旗游乐园小帐篷",
        desc: "粉白条纹圆顶游乐园小帐篷，顶上小彩旗随微风飘扬；戳一下帐篷 Q 弹轻跳冒小星光！",
        sampleText: "欢迎光临今天的梦幻小帐篷 🎪",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const root = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const flag = el("path", { d: "M0,-12 V-18 L6,-15.5 L0,-13.5", fill: p.berry, stroke: p.stroke, "stroke-width": "1.35" });
          root.appendChild(flag);
          // Tent base
          root.appendChild(el("path", { d: "M-12.5,0 H12.5 L11,13.5 H-11 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" }));
          root.appendChild(el("path", { d: "M-4,13.5 V5 A4,4 0 0,1 4,5 V13.5 Z", fill: p.lav, stroke: p.stroke, "stroke-width": "1.4" }));
          // Striped conical roof
          root.appendChild(el("path", { d: "M-14.5,0 L0,-12.5 L14.5,0 Q7,2.5 0,0 Q-7,2.5 -14.5,0 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.8" }));
          root.appendChild(el("path", { d: "M-5,0.5 L0,-12.5 L5,0.5 Q0,2 -5,0.5 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.35" }));
          // Two clear twinkling four-point stars above the tent!
          const starL = el("path", { d: "M-12,-14 L-10.8,-11 L-7.8,-9.8 L-10.8,-8.6 L-12,-5.6 L-13.2,-8.6 L-16.2,-9.8 L-13.2,-11 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.0" });
          const starR = el("path", { d: "M12,-12 L13,-9.5 L15.5,-8.5 L13,-7.5 L12,-5 L11,-7.5 L8.5,-8.5 L11,-9.5 Z", fill: p.yellow, stroke: p.stroke, "stroke-width": "1.0" });
          svg.appendChild(starL); svg.appendChild(starR);
          svg.appendChild(root);
          return {
            svg,
            animate(t, tapAge) {
              flag.setAttribute("transform", `rotate(${(Math.sin((t * TWO_PI) / 2.6) * 8).toFixed(1)} 0 -15)`);
              let sx = 1, sy = 1, pop = 0;
              if (tapAge !== null && tapAge < 1.1) {
                const u = tapAge / 1.1;
                const d = Math.exp(-u * 4) * Math.sin(u * Math.PI * 3);
                sx = 1 + d * 0.1; sy = 1 - d * 0.1;
                pop = Math.sin(u * Math.PI);
              }
              root.setAttribute("transform", `translate(0 13.5) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(0 -13.5)`);
              const tw1 = Math.min(1, 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.5)) + pop * 0.5);
              const tw2 = Math.min(1, 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.5 + 2.0)) + pop * 0.5);
              starL.setAttribute("opacity", tw1.toFixed(2));
              starR.setAttribute("opacity", tw2.toFixed(2));
              starL.setAttribute("transform", `translate(0 ${(-pop * 4.5).toFixed(1)}) scale(${(0.85 + tw1 * 0.25).toFixed(2)})`);
              starL.setAttribute("transform-origin", "-12px -9.8px");
              starR.setAttribute("transform", `translate(0 ${(-pop * 4.0).toFixed(1)}) scale(${(0.85 + tw2 * 0.25).toFixed(2)})`);
              starR.setAttribute("transform-origin", "12px -8.5px");
            },
          };
        },
      },
      {
        id: "mech-acorn",
        cat: "nature",
        num: "#M62",
        name: "单摆森系小橡果",
        desc: "圆滚滚暖棕小橡果戴着格子小帽子，挂在细枝上温柔单摆轻晃；戳一下开心多晃两下！",
        sampleText: "森林里捡到一颗圆润润小橡果 🌰",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const nut = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          nut.appendChild(el("path", { d: "M0,-16 Q1.5,-13 0,-10", fill: "none", stroke: p.stroke, "stroke-width": "1.9" }));
          nut.appendChild(el("path", { d: "M-9.5,-2 C-10,7 -5,13.5 0,14.5 C5,13.5 10,7 9.5,-2 Z", fill: p.warm, stroke: p.stroke, "stroke-width": "1.8" }));
          nut.appendChild(el("path", { d: "M-11.5,-2 C-11.5,-9 -5.5,-11.5 0,-11.5 C5.5,-11.5 11.5,-9 11.5,-2 Q0,1 -11.5,-2 Z", fill: p.caramel || "#D9A982", stroke: p.stroke, "stroke-width": "1.8" }));
          nut.appendChild(el("path", { d: "M-6,-9.5 L-2,-2 M0,-11 L3,-2 M5,-9.5 L7,-2.5", fill: "none", stroke: p.stroke, "stroke-width": "1.1", opacity: "0.45" }));
          svg.appendChild(nut);
          return {
            svg,
            animate(t, tapAge) {
              let deg = Math.sin((t * TWO_PI) / 3.8) * 7.5;
              if (tapAge !== null && tapAge < 1.5) deg += Math.sin((tapAge / 1.5) * TWO_PI * 2) * (1 - tapAge / 1.5) * 14;
              nut.setAttribute("transform", `rotate(${deg.toFixed(1)} 0 -16)`);
            },
          };
        },
      },
      {
        id: "mech-clover",
        cat: "nature",
        num: "#M63",
        name: "幸运摇曳四叶草",
        desc: "四片圆润心形嫩绿小叶随微风左右轻摇、叶尖泛出小露珠微光；戳一下开心地轻转半圈！",
        sampleText: "把这株幸运四叶草夹进聊天记录里 🍀",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          g.appendChild(el("path", { d: "M0,2 Q2,10 -1,17", fill: "none", stroke: p.stroke, "stroke-width": "1.85" }));
          const leaves = el("g");
          for (let i = 0; i < 4; i++) {
            leaves.appendChild(el("path", {
              d: "M0,0 C-5,-3 -6,-10 -1,-10.5 C0,-9.2 0,-9.2 1,-10.5 C6,-10 5,-3 0,0 Z",
              fill: p.mint, stroke: p.stroke, "stroke-width": "1.6",
              transform: `rotate(${i * 90 + 45})`,
            }));
          }
          g.appendChild(leaves);
          const dew = el("circle", { cx: 6.5, cy: -6.5, r: 1.5, fill: "#FFFFFF", opacity: "0.9" });
          g.appendChild(dew);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              let rot = Math.sin((t * TWO_PI) / 4.2) * 8;
              if (tapAge !== null && tapAge < 1.4) rot += (1 - Math.pow(1 - tapAge / 1.4, 3)) * 180;
              leaves.setAttribute("transform", `rotate(${rot.toFixed(1)})`);
              dew.setAttribute("opacity", (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.4))).toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-crystal",
        cat: "magic",
        num: "#M64",
        name: "悬浮魔法小水晶",
        desc: "淡紫菱形魔法水晶轻盈上下悬浮，两颗细小星芒交替闪烁；戳一下水晶温柔发光上升一截！",
        sampleText: "一颗正在悄悄充能的淡紫魔法水晶 💎",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const aura = el("circle", { cx: 0, cy: 0, r: 13, fill: p.lav, opacity: "0.28" });
          const gem = el("g");
          gem.appendChild(el("path", { d: "M0,-14.5 L9.5,-2 L0,14.5 L-9.5,-2 Z", fill: p.lav, stroke: p.stroke, "stroke-width": "1.8" }));
          gem.appendChild(el("path", { d: "M0,-14.5 L3,-2 L0,14.5 M-9.5,-2 H9.5", fill: "none", stroke: "#FFFFFF", "stroke-width": "1.2", opacity: "0.7" }));
          const s1 = el("path", { d: "M-12,-10 V-6 M-14,-8 H-10", stroke: p.yellow, "stroke-width": "1.5" });
          const s2 = el("path", { d: "M12,6 V10 M10,8 H14", stroke: p.pink, "stroke-width": "1.5" });
          g.appendChild(aura); g.appendChild(gem); g.appendChild(s1); g.appendChild(s2);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              let ty = Math.sin((t * TWO_PI) / 3.4) * 2.5, aOp = 0.25 + 0.15 * Math.sin(t * 2.0);
              if (tapAge !== null && tapAge < 1.5) {
                const u = tapAge / 1.5; ty -= Math.sin(u * Math.PI) * 4.5; aOp += Math.sin(u * Math.PI) * 0.45;
              }
              gem.setAttribute("transform", `translate(0 ${ty.toFixed(1)})`);
              aura.setAttribute("opacity", Math.min(0.85, aOp).toFixed(2));
              s1.setAttribute("opacity", (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.4))).toFixed(2));
              s2.setAttribute("opacity", (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.4 + 2.2))).toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-pocket-watch",
        cat: "magic",
        num: "#M65",
        name: "星盘复古小怀表",
        desc: "浅金圆润小怀表轻轻单摆摇曳，表盘指针慢悠悠走动；戳一下怀表温柔轻摆两下！",
        sampleText: "叮当～复古小怀表把温柔时光留住 ⏱️",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const watch = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          watch.appendChild(el("circle", { cx: 0, cy: -15.5, r: 2.8, fill: "none", stroke: p.stroke, "stroke-width": "1.6" }));
          watch.appendChild(el("rect", { x: -2.2, y: -12.8, width: 4.4, height: 3.0, rx: 1, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.4" }));
          watch.appendChild(el("circle", { cx: 0, cy: 1.5, r: 11.8, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.85" }));
          watch.appendChild(el("circle", { cx: 0, cy: 1.5, r: 8.8, fill: p.fill, stroke: p.stroke, "stroke-width": "1.2" }));
          const hHand = el("line", { x1: 0, y1: 1.5, x2: 0, y2: -3.0, stroke: p.stroke, "stroke-width": "1.7" });
          const mHand = el("line", { x1: 0, y1: 1.5, x2: 4.5, y2: 1.5, stroke: p.stroke, "stroke-width": "1.35" });
          watch.appendChild(hHand); watch.appendChild(mHand);
          watch.appendChild(el("circle", { cx: 0, cy: 1.5, r: 1.3, fill: p.berry }));
          svg.appendChild(watch);
          return {
            svg,
            animate(t, tapAge) {
              let sw = Math.sin((t * TWO_PI) / 4.2) * 5.0;
              if (tapAge !== null && tapAge < 1.6) sw += Math.sin((tapAge / 1.6) * TWO_PI * 2) * (1 - tapAge / 1.6) * 12;
              watch.setAttribute("transform", `rotate(${sw.toFixed(1)} 0 -16)`);
              mHand.setAttribute("transform", `rotate(${((t * 14) % 360).toFixed(1)} 0 1.5)`);
              hHand.setAttribute("transform", `rotate(${((t * 1.8) % 360).toFixed(1)} 0 1.5)`);
            },
          };
        },
      },
      {
        id: "mech-washer",
        cat: "daily",
        num: "#M66",
        name: "冒泡滚筒小洗衣机",
        desc: "马卡龙迷你小洗衣机，圆窗里泡泡水与小粉衣慢悠悠翻滚旋转；戳一下温柔提速转一圈！",
        sampleText: "把坏情绪丢进小洗衣机洗香香 🫧",
        align: "left",
        build(p) {
          const cid = `wsh-${uid++}`;
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          const defs = el("defs");
          const cp = el("clipPath", { id: cid }); cp.appendChild(el("circle", { cx: 0, cy: 2.5, r: 7.4 }));
          defs.appendChild(cp); svg.appendChild(defs);
          g.appendChild(el("rect", { x: -12.5, y: -13, width: 25, height: 27, rx: 4.8, fill: p.fill, stroke: p.stroke, "stroke-width": "1.85" }));
          g.appendChild(el("line", { x1: -12.5, y1: -7.5, x2: 12.5, y2: -7.5, stroke: p.stroke, "stroke-width": "1.35" }));
          g.appendChild(el("circle", { cx: -7.5, cy: -10.2, r: 1.4, fill: p.pink }));
          g.appendChild(el("circle", { cx: -3.2, cy: -10.2, r: 1.4, fill: p.yellow }));
          // Drum window
          g.appendChild(el("circle", { cx: 0, cy: 2.5, r: 7.4, fill: p.blue, "fill-opacity": "0.35" }));
          const drum = el("g", { "clip-path": `url(#${cid})` });
          const spin = el("g");
          spin.appendChild(el("path", { d: "M-8,2.5 Q-4,-1 0,2.5 Q4,6 8,2.5 L8,11 H-8 Z", fill: p.blue, opacity: "0.7" }));
          spin.appendChild(el("circle", { cx: -3.2, cy: -1.5, r: 2.2, fill: p.pink, stroke: p.stroke, "stroke-width": "1.0" }));
          spin.appendChild(el("circle", { cx: 3.5, cy: 3.5, r: 1.6, fill: "#FFFFFF" }));
          drum.appendChild(spin);
          g.appendChild(drum);
          g.appendChild(el("circle", { cx: 0, cy: 2.5, r: 7.4, fill: "none", stroke: p.stroke, "stroke-width": "1.75" }));
          svg.appendChild(g);
          let ang = 0, lastT = 0;
          return {
            svg,
            animate(t, tapAge) {
              const dt = Math.min(0.08, Math.max(0, t - lastT)); lastT = t;
              let vel = 55;
              if (tapAge !== null && tapAge < 1.6) vel += Math.sin((tapAge / 1.6) * Math.PI) * 180;
              ang = (ang + dt * vel) % 360;
              spin.setAttribute("transform", `rotate(${ang.toFixed(1)} 0 2.5)`);
            },
          };
        },
      },
      {
        id: "mech-teru-doll",
        cat: "daily",
        num: "#M67",
        name: "摇摆晴天小娃娃",
        desc: "圆头软萌晴天娃娃挂在细绳下随微风温柔单摆；戳一下开心摇两下带来好天气！",
        sampleText: "挂一只小晴天娃娃，明天一定放晴 ☀️",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const doll = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          doll.appendChild(el("line", { x1: 0, y1: -18, x2: 0, y2: -12, stroke: p.stroke, "stroke-width": "1.5" }));
          // Flowing white dress
          doll.appendChild(el("path", { d: "M-5,-1 C-8,6 -10,12 -11,15 Q-6,13 -3,16 Q0,13 3,16 Q6,13 11,15 C10,12 8,6 5,-1 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" }));
          // Cute ribbon bow at neck
          doll.appendChild(el("path", { d: "M-5.5,-1 H5.5", stroke: p.berry, "stroke-width": "2.4" }));
          // Round mochi head
          doll.appendChild(el("circle", { cx: 0, cy: -6.8, r: 6.5, fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" }));
          doll.appendChild(el("circle", { cx: -2.4, cy: -6.6, r: 1.0, fill: p.stroke }));
          doll.appendChild(el("circle", { cx: 2.4, cy: -6.6, r: 1.0, fill: p.stroke }));
          doll.appendChild(el("circle", { cx: -4.2, cy: -5.2, r: 1.6, fill: p.pink, opacity: "0.8" }));
          doll.appendChild(el("circle", { cx: 4.2, cy: -5.2, r: 1.6, fill: p.pink, opacity: "0.8" }));
          svg.appendChild(doll);
          return {
            svg,
            animate(t, tapAge) {
              let sw = Math.sin((t * TWO_PI) / 3.8) * 7.5;
              if (tapAge !== null && tapAge < 1.6) sw += Math.sin((tapAge / 1.6) * TWO_PI * 2) * (1 - tapAge / 1.6) * 15;
              doll.setAttribute("transform", `rotate(${sw.toFixed(1)} 0 -18)`);
            },
          };
        },
      },
      {
        id: "mech-piping-bag",
        cat: "bakery",
        num: "#M68",
        name: "挤奶油小裱花袋",
        desc: "粉彩小裱花袋在小蛋糕上方慢悠悠左右画圈挤出一层软绵绵白奶油；戳一下顶上落下一颗小樱桃！",
        sampleText: "正在给你的小蛋糕挤满软绵绵奶油 🧁",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Cupcake wrapper base
          g.appendChild(el("path", { d: "M-10,5 H10 L8,15.5 Q0,17 -8,15.5 Z", fill: p.warm, stroke: p.stroke, "stroke-width": "1.75" }));
          g.appendChild(el("path", { d: "M-4,5.5 L-3,15.5 M4,5.5 L3,15.5", fill: "none", stroke: p.stroke, "stroke-width": "1.1", opacity: "0.45" }));
          // Swirled cream layers that plump up smoothly as piping bag moves
          const cream1 = el("path", { d: "M-11,5 C-11,0 11,0 11,5 Q0,7.2 -11,5 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.7" });
          const cream2 = el("path", { d: "M-7.5,1.2 C-7.5,-3.5 7.5,-3.5 7.5,1.2 Q0,3 -7.5,1.2 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.6" });
          g.appendChild(cream1); g.appendChild(cream2);
          // Cherry that drops gently on tap
          const cherry = el("circle", { cx: 0, cy: -4.2, r: 2.3, fill: p.berry, stroke: p.stroke, "stroke-width": "1.35", opacity: "0" });
          g.appendChild(cherry);
          // Piping bag cone hovering above
          const bag = el("g");
          bag.appendChild(el("path", { d: "M0,0 L7,-13 L15,-8 Z", fill: p.pink, stroke: p.stroke, "stroke-width": "1.65" }));
          bag.appendChild(el("path", { d: "M-1.2,0.8 L1.8,-0.5 L0.5,-2.2 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.2" }));
          g.appendChild(bag);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              const ph = (t * TWO_PI) / 3.4;
              const bx = Math.sin(ph) * 5.2;
              const by = -3.8 + Math.cos(ph * 2) * 1.0;
              bag.setAttribute("transform", `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(Math.cos(ph) * 6).toFixed(1)})`);
              const sc = 0.88 + 0.14 * (0.5 + 0.5 * Math.sin(ph));
              cream2.setAttribute("transform", `translate(0 1.5) scale(${sc.toFixed(3)}) translate(0 -1.5)`);
              if (tapAge !== null && tapAge < 2.2) {
                const u = tapAge / 2.2;
                const cy = u < 0.25 ? -14 + (u / 0.25) * 9.8 : -4.2;
                cherry.setAttribute("cy", cy.toFixed(1));
                cherry.setAttribute("opacity", (u > 0.8 ? (1 - u) / 0.2 : 1).toFixed(2));
              } else cherry.setAttribute("opacity", "0");
            },
          };
        },
      },
      {
        id: "mech-single-bell",
        cat: "craft",
        num: "#M69",
        name: "叮铃圆润小铃铛",
        desc: "单独一颗圆滚滚浅奶黄小圆铃铛，顶部小挂环随微风温柔单摆；戳一下清脆轻摇两下并亮出小声波！",
        sampleText: "叮铃铃～小铃铛摇响今日份好消息 🔔",
        align: "right",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Sound wave arcs on left & right when tapped
          const waves = el("g", { fill: "none", stroke: p.stroke, "stroke-width": "1.45", opacity: "0" });
          waves.appendChild(el("path", { d: "M-14.5,-2 Q-17.5,2.5 -14.5,7" }));
          waves.appendChild(el("path", { d: "M14.5,-2 Q17.5,2.5 14.5,7" }));
          g.appendChild(waves);

          const bell = el("g");
          // Top suspension ring
          bell.appendChild(el("circle", { cx: 0, cy: -12.8, r: 2.6, fill: "none", stroke: p.stroke, "stroke-width": "1.75" }));
          // Plump round cat-collar bell body
          bell.appendChild(el("circle", { cx: 0, cy: 1.5, r: 11.4, fill: p.yellow, stroke: p.stroke, "stroke-width": "1.85" }));
          // Soft curved waist band across bell
          bell.appendChild(el("path", { d: "M-11.2,0.5 Q0,4.5 11.2,0.5", fill: "none", stroke: p.stroke, "stroke-width": "1.5" }));
          bell.appendChild(el("path", { d: "M-11.0,3.2 Q0,7.2 11.0,3.2", fill: "none", stroke: p.stroke, "stroke-width": "1.15", opacity: "0.55" }));
          // Keyhole bell slit at bottom front
          bell.appendChild(el("circle", { cx: 0, cy: 8.6, r: 1.85, fill: p.stroke }));
          bell.appendChild(el("line", { x1: 0, y1: 8.6, x2: 0, y2: 12.6, stroke: p.stroke, "stroke-width": "1.7" }));
          // Cute glossy highlight dot on upper-left
          bell.appendChild(el("ellipse", { cx: -4.8, cy: -4.2, rx: 2.4, ry: 1.3, fill: "#FFFFFF", opacity: "0.85", transform: "rotate(-28 -4.8 -4.2)" }));
          g.appendChild(bell);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              let sw = Math.sin((t * TWO_PI) / 3.8) * 7.0;
              let wOp = 0;
              if (tapAge !== null && tapAge < 1.3) {
                const u = tapAge / 1.3;
                sw += Math.sin(u * TWO_PI * 2.5) * (1 - u) * 18;
                wOp = Math.sin(u * Math.PI) * 0.85;
              }
              bell.setAttribute("transform", `rotate(${sw.toFixed(1)} 0 -13)`);
              waves.setAttribute("opacity", wOp.toFixed(2));
            },
          };
        },
      },
      {
        id: "mech-paper-plane",
        cat: "craft",
        num: "#M70",
        name: "航迹轻飞小纸飞机",
        desc: "奶白小纸飞机拖着一条淡彩虚线航迹，顺着柔和弧线轻盈浮飞；戳一下优雅向前滑翔一截！",
        sampleText: "折一架小纸飞机把思念寄过去 ✈️",
        align: "left",
        build(p) {
          const svg = el("svg", { viewBox: "-24 -24 48 48" });
          const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" });
          // Dotted flight trail behind plane
          const trail = el("path", { d: "M-18,13 Q-10,12 -6,5", fill: "none", stroke: p.stroke, "stroke-width": "1.5", "stroke-dasharray": "2.5 3.5", opacity: "0.65" });
          g.appendChild(trail);
          const plane = el("g");
          plane.appendChild(el("path", { d: "M-10,-1 L14,-11 L5,11 L-1,3.5 Z", fill: p.fill, stroke: p.stroke, "stroke-width": "1.8" }));
          plane.appendChild(el("path", { d: "M14,-11 L-1,3.5 L-1,9 L3,5.5", fill: p.blue, "fill-opacity": "0.55", stroke: p.stroke, "stroke-width": "1.5" }));
          g.appendChild(plane);
          svg.appendChild(g);
          return {
            svg,
            animate(t, tapAge) {
              let tx = Math.sin((t * TWO_PI) / 4.2) * 2.4;
              let ty = Math.cos((t * TWO_PI) / 4.2) * 2.2;
              let rot = Math.sin((t * TWO_PI) / 4.2) * 4.5;
              if (tapAge !== null && tapAge < 1.5) {
                const u = tapAge / 1.5;
                tx += Math.sin(u * Math.PI) * 5.0;
                ty -= Math.sin(u * Math.PI) * 4.5;
              }
              plane.setAttribute("transform", `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${rot.toFixed(1)})`);
              trail.setAttribute("stroke-dashoffset", (-t * 10).toFixed(1));
            },
          };
        },
      },
    ];

  const ALL_DEFS = [
    ...MOCHI_DEFS.map((d) => ({ ...d, group: "mochi" })),
    ...MECH_DEFS.map((d) => ({ ...d, group: "mechanism" })),
  ];

  const BY_ID = Object.create(null);
  for (const def of ALL_DEFS) BY_ID[def.id] = def;

  function resolvePalette(paletteKeyOrObj, overrides) {
    const base = typeof paletteKeyOrObj === "string"
      ? (PALETTES[paletteKeyOrObj] || PALETTES.sakura)
      : (paletteKeyOrObj || PALETTES.sakura);
    return overrides ? { ...base, ...overrides } : base;
  }

  function createCharm(id, paletteKeyOrObj = "sakura", overrides = null) {
    const def = BY_ID[id];
    if (!def) return null;
    const p = resolvePalette(paletteKeyOrObj, overrides);
    return def.build(p);
  }

  const api = {
    version: "1.0",
    total: ALL_DEFS.length,
    PALETTES,
    CATALOG: ALL_DEFS.map(({ id, num, name, cat, group, desc, sampleText }) => ({
      id, num, name, category: cat, group, desc, sampleText,
    })),
    BY_ID,
    createCharm,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    global.MotiCharms100 = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
