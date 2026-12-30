#!/usr/bin/env python3
"""
Builds the unified 100-charm MotiCharms100 module (30 Mochi Daifuku + 70 Theme Mechanisms)
directly from the user-approved charms-lab.html and mechanisms-lab.html sources,
and syncs all shared assets into Web, iOS, and Android targets.
"""

import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHARMS_HTML = ROOT / "web" / "charms-lab.html"
MECHS_HTML = ROOT / "web" / "mechanisms-lab.html"

SHARED_JS = ROOT / "shared" / "assets" / "moti-charms-100.js"
SHARED_CATALOG = ROOT / "shared" / "assets" / "moti-catalog-100.json"
PRESETS_SRC = ROOT / "shared" / "presets" / "presets.json"


def extract_array_block(html: str, const_name: str) -> str:
    start_pat = rf"const\s+{const_name}\s*=\s*\["
    m = re.search(start_pat, html)
    if not m:
        raise RuntimeError(f"Could not find {const_name} in source HTML")
    idx = m.end() - 1  # pointing at '['
    depth = 0
    in_str = None
    escape = False
    for pos in range(idx, len(html)):
        ch = html[pos]
        if in_str:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == in_str:
                in_str = None
            continue
        if ch in ('"', "'", "`"):
            in_str = ch
        elif ch == "[":
            depth += 1
        elif ch == "]":
            depth -= 1
            if depth == 0:
                return html[idx : pos + 1]
    raise RuntimeError(f"Unclosed array for {const_name}")


def extract_catalog_meta(js_array: str, group: str) -> list[dict]:
    items = []
    # Match each top-level object's id, cat, num, name, desc, align
    pattern = re.compile(
        r'\{\s*id:\s*"([^"]+)",\s*cat:\s*"([^"]+)",\s*num:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*desc:\s*"([^"]+)"',
        re.S,
    )
    for m in pattern.finditer(js_array):
        items.append(
            {
                "id": m.group(1),
                "category": m.group(2),
                "num": m.group(3),
                "name": m.group(4),
                "desc": m.group(5),
                "group": group,
            }
        )
    return items


def main() -> None:
    charms_html = CHARMS_HTML.read_text(encoding="utf-8")
    mechs_html = MECHS_HTML.read_text(encoding="utf-8")

    mochi_arr = extract_array_block(charms_html, "CHARM_DEFS")
    mechs_arr = extract_array_block(mechs_html, "MECH_DEFS")

    mochi_meta = extract_catalog_meta(mochi_arr, "mochi")
    mechs_meta = extract_catalog_meta(mechs_arr, "mechanism")

    if len(mochi_meta) != 30:
        raise RuntimeError(f"Expected 30 mochi charms, found {len(mochi_meta)}")
    if len(mechs_meta) != 70:
        raise RuntimeError(f"Expected 70 mechanism charms, found {len(mechs_meta)}")

    catalog = mochi_meta + mechs_meta
    catalog_json = {
        "version": "1.0",
        "total": len(catalog),
        "groups": {
            "mochi": len(mochi_meta),
            "mechanism": len(mechs_meta),
        },
        "items": catalog,
    }
    SHARED_CATALOG.parent.mkdir(parents=True, exist_ok=True)
    SHARED_CATALOG.write_text(json.dumps(catalog_json, ensure_ascii=False, indent=2), encoding="utf-8")

    module_code = f"""/**
 * MotiBubbles — Unified 100 Live Charms Library (30 Mochi Daifuku + 70 Theme Mechanisms)
 * Auto-built by tools/build_charms_100.py from approved studio sources. MIT License.
 */
(function (global) {{
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const TWO_PI = Math.PI * 2;
  let uid = 1;

  const PALETTES = {{
    sakura: {{
      name: "柔粉樱花",
      stroke: "#9E8D93", fill: "#FFFCFD", bubbleBg: "#FFF9FB", bubbleBorder: "#F2D5DF", bubbleText: "#6E5A63",
      blush: "#FADCE4", accent: "#F7C5D6", gold: "#FCE3A6", softYellow: "#FFF4C8", leaf: "#C5E6CA", lavender: "#E4D8F8",
      foxTint: "#FAD7B8", bearTint: "#EED5BE", whaleTint: "#CDE6F8", tea: "#EFE0CF", caramel: "#E5B48A", berry: "#F49CB2", mint: "#CBECE0",
      pink: "#FADCE4", yellow: "#FFF3C4", blue: "#CDE6F8", lav: "#E4D8F8", warm: "#F4D5B8",
    }},
    oat: {{
      name: "燕麦奶咖",
      stroke: "#968579", fill: "#FFFDF9", bubbleBg: "#FCF9F4", bubbleBorder: "#E8DACB", bubbleText: "#6B5A4E",
      blush: "#F8D8CE", accent: "#EBC5A8", gold: "#F7DC9C", softYellow: "#FDF0C2", leaf: "#CDE0C8", lavender: "#E2D7E8",
      foxTint: "#F2CCA6", bearTint: "#E6C7A8", whaleTint: "#D2E2EC", tea: "#E8D2BA", caramel: "#D9A679", berry: "#EAA09C", mint: "#D2E5D8",
      pink: "#F8D8CE", yellow: "#FDF0C2", blue: "#D0E2EC", lav: "#E2D7E8", warm: "#EDD0B0",
    }},
    sky: {{
      name: "晴空浅蓝",
      stroke: "#8295A6", fill: "#FCFEFF", bubbleBg: "#F6FAFD", bubbleBorder: "#CFE2F2", bubbleText: "#516578",
      blush: "#FADCE4", accent: "#C2DFF7", gold: "#FCE4A8", softYellow: "#FFF5CB", leaf: "#C4E6D6", lavender: "#DFD9F6",
      foxTint: "#F7D9BC", bearTint: "#EAD8C8", whaleTint: "#C3E2FA", tea: "#DCEBF5", caramel: "#E3BC98", berry: "#F2A4BC", mint: "#C8ECE2",
      pink: "#FADCE4", yellow: "#FFF4C8", blue: "#C2E2FA", lav: "#DFD9F6", warm: "#F5D9BC",
    }},
    silver: {{
      name: "月光冷银",
      stroke: "#8D93A3", fill: "#FCFDFE", bubbleBg: "#F6F7FA", bubbleBorder: "#D6DBE6", bubbleText: "#575D6E",
      blush: "#F4D5E0", accent: "#CFD6E6", gold: "#EFE4B8", softYellow: "#F8F2D6", leaf: "#CFDCD8", lavender: "#DDDCEB",
      foxTint: "#DFE3ED", bearTint: "#DDE0EA", whaleTint: "#D3DFEE", tea: "#E3E7F0", caramel: "#CFC7D4", berry: "#E5B4C6", mint: "#D4E4E2",
      pink: "#F4D5E0", yellow: "#F8F2D6", blue: "#D3DFEE", lav: "#DDDCEB", warm: "#E3E0D8",
    }},
  }};

  function el(tag, attrs = {{}}) {{
    const n = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {{
      if (v !== undefined && v !== null) n.setAttribute(k, String(v));
    }}
    return n;
  }}

  function frac(x) {{
    const f = x - Math.floor(x);
    return f < 0 ? f + 1 : f;
  }}

  function blinkScaleY(phase) {{
    const p = frac(phase);
    if (p < 0.87 || p > 0.96) return 1;
    if (p <= 0.915) return 1 - 0.88 * Math.sin(((p - 0.87) / 0.045) * Math.PI * 0.5);
    return 0.12 + 0.88 * Math.sin(((p - 0.915) / 0.045) * Math.PI * 0.5);
  }}

  function makeMochiEyes(st, cx = 5.8, cy = 1.1, r = 1.45, sw = 1.5) {{
    const dots = el("g");
    dots.appendChild(el("circle", {{ cx: -cx, cy, r, fill: st }}));
    dots.appendChild(el("circle", {{ cx, cy, r, fill: st }}));

    const winkLeft = el("g", {{ opacity: "0" }});
    winkLeft.appendChild(el("path", {{
      d: `M ${{-cx - 1.4}} ${{cy - 1.4}} L ${{-cx + 1.3}} ${{cy}} L ${{-cx - 1.4}} ${{cy + 1.4}}`,
      fill: "none", stroke: st, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round",
    }}));
    winkLeft.appendChild(el("circle", {{ cx, cy, r, fill: st }}));

    const winkBoth = el("g", {{ opacity: "0" }});
    winkBoth.appendChild(el("path", {{
      d: `M ${{-cx - 1.4}} ${{cy - 1.4}} L ${{-cx + 1.3}} ${{cy}} L ${{-cx - 1.4}} ${{cy + 1.4}}`,
      fill: "none", stroke: st, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round",
    }}));
    winkBoth.appendChild(el("path", {{
      d: `M ${{cx + 1.4}} ${{cy - 1.4}} L ${{cx - 1.3}} ${{cy}} L ${{cx + 1.4}} ${{cy + 1.4}}`,
      fill: "none", stroke: st, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round",
    }}));

    return {{ dots, winkLeft, winkBoth }};
  }}

  const MOCHI_DEFS = {mochi_arr};
  const MECH_DEFS = {mechs_arr};

  const ALL_DEFS = [
    ...MOCHI_DEFS.map((d) => ({{ ...d, group: "mochi" }})),
    ...MECH_DEFS.map((d) => ({{ ...d, group: "mechanism" }})),
  ];

  const BY_ID = Object.create(null);
  for (const def of ALL_DEFS) BY_ID[def.id] = def;

  function resolvePalette(paletteKeyOrObj, overrides) {{
    const base = typeof paletteKeyOrObj === "string"
      ? (PALETTES[paletteKeyOrObj] || PALETTES.sakura)
      : (paletteKeyOrObj || PALETTES.sakura);
    return overrides ? {{ ...base, ...overrides }} : base;
  }}

  function createCharm(id, paletteKeyOrObj = "sakura", overrides = null) {{
    const def = BY_ID[id];
    if (!def) return null;
    const p = resolvePalette(paletteKeyOrObj, overrides);
    return def.build(p);
  }}

  const api = {{
    version: "1.0",
    total: ALL_DEFS.length,
    PALETTES,
    CATALOG: ALL_DEFS.map(({{ id, num, name, cat, group, desc, sampleText }}) => ({{
      id, num, name, category: cat, group, desc, sampleText,
    }})),
    BY_ID,
    createCharm,
  }};

  if (typeof module !== "undefined" && module.exports) {{
    module.exports = api;
  }} else {{
    global.MotiCharms100 = api;
  }}
}})(typeof window !== "undefined" ? window : globalThis);
"""
    SHARED_JS.write_text(module_code, encoding="utf-8")

    # Sync to Web, iOS, and Android
    for dst in [
        ROOT / "web" / "moti-charms-100.js",
        ROOT / "ios" / "Sources" / "MotiBubbles" / "Resources" / "moti-charms-100.js",
        ROOT / "android" / "src" / "main" / "assets" / "moti" / "moti-charms-100.js",
    ]:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(SHARED_JS, dst)

    for dst in [
        ROOT / "web" / "data" / "moti-catalog-100.json",
        ROOT / "ios" / "Sources" / "MotiBubbles" / "Resources" / "moti-catalog-100.json",
        ROOT / "android" / "src" / "main" / "assets" / "moti" / "moti-catalog-100.json",
    ]:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(SHARED_CATALOG, dst)

    print(f"Built & synced MotiCharms100: {len(mochi_meta)} mochi + {len(mechs_meta)} mechanisms = {len(catalog)} live charms.")


if __name__ == "__main__":
    main()
