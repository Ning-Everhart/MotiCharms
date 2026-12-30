#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const MotiBubbles = require("../web/moti-bubbles.js");
const MotiCharms100 = require("../web/moti-charms-100.js");

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const presets = JSON.parse(fs.readFileSync(path.join(root, "shared/presets/presets.json"), "utf8"));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "shared/assets/moti-catalog-100.json"), "utf8"));

// 1. Verify exact parity values matching iOS MotiBubblesTests.swift
const sampleRecipe = {
  style: "mochi",
  shape: "cat",
  motion: { entrance: "jelly-pop", bubbleIdle: "breathe", charmIdle: "gentle", tap: "squish-sparkle", speed: 1.0, intensity: 1.0 },
  performance: { mode: "balanced", pauseOffscreen: true, respectReducedMotion: true, maxActiveInList: 6 },
};

const s = MotiBubbles.evaluateBubble(sampleRecipe, 0.85, 2.0, null);
assert.ok(Math.abs(s.transform.scaleX - 1.008) < 1e-4, `scaleX mismatch: ${s.transform.scaleX}`);
assert.ok(Math.abs(s.transform.scaleY - 0.994) < 1e-4, `scaleY mismatch: ${s.transform.scaleY}`);
assert.ok(Math.abs(s.transform.ty - 0.45) < 1e-4, `ty mismatch: ${s.transform.ty}`);

const jellyRecipe = { ...sampleRecipe, motion: { ...sampleRecipe.motion, bubbleIdle: "jelly-sway" } };
const j = MotiBubbles.evaluateBubble(jellyRecipe, 0.3, 2.0, null);
assert.equal(j.transform.rotationDeg, 0);
assert.equal(j.transform.tx, 0);

const blink = MotiBubbles.evaluateCharmLayer("blink", sampleRecipe, 3.458);
assert.ok(Math.abs(blink.scaleY - 0.12) < 1e-3, `blink scaleY mismatch: ${blink.scaleY}`);

// 2. Verify 100-charm catalog & module counts
assert.equal(catalog.total, 100);
assert.equal(MotiCharms100.total, 100);
assert.equal(catalog.items.filter((x) => x.group === "mochi").length, 30);
assert.equal(catalog.items.filter((x) => x.group === "mechanism").length, 70);

// 3. Verify all 12 presets reference valid charms in MotiCharms100
for (const preset of presets) {
  for (const corner of ["topLeft", "topRight", "bottomLeft", "bottomRight"]) {
    const slot = preset.charms?.[corner];
    if (slot) {
      assert.ok(MotiCharms100.BY_ID[slot.id], `Preset ${preset.id} references unknown charm ${slot.id}`);
    }
  }
}

// 4. Verify Web / iOS / Android shared assets are byte-identical
for (const [srcRel, targets] of [
  [
    "shared/assets/moti-charms-100.js",
    [
      "web/moti-charms-100.js",
      "ios/Sources/MotiBubbles/Resources/moti-charms-100.js",
      "android/src/main/assets/moti/moti-charms-100.js",
    ],
  ],
  [
    "shared/assets/moti-catalog-100.json",
    [
      "web/data/moti-catalog-100.json",
      "ios/Sources/MotiBubbles/Resources/moti-catalog-100.json",
      "android/src/main/assets/moti/moti-catalog-100.json",
    ],
  ],
]) {
  const srcBytes = fs.readFileSync(path.join(root, srcRel));
  for (const rel of targets) {
    const dstBytes = fs.readFileSync(path.join(root, rel));
    assert.ok(srcBytes.equals(dstBytes), `Asset drift detected in ${rel}`);
  }
}

// 5. Verify Web studio inline script syntax
const studioHtml = fs.readFileSync(path.join(root, "web/index.html"), "utf8");
const m = studioHtml.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(m, "Studio inline script missing");
new Function(m[1]);

console.log(`Parity OK: 100 live charms (30 mochi + 70 mechanisms), ${presets.length} presets, 3-platform asset hashes identical.`);
