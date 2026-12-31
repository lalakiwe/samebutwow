import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadProject, resolveBrandKit } from "../engine/project.mjs";
import { buildSceneHtml } from "../engine/renderer.mjs";
import { LOOKS, SIZES } from "../engine/presets.mjs";
import { ROOT } from "./helpers.mjs";

test("BK-1: examples/brand-kit loads cleanly with custom colors, fonts, logo data URI, and voice", () => {
  const dir = path.join(ROOT, "examples", "brand-kit");
  const { config, scenes, warnings } = loadProject(dir);
  assert.deepEqual(warnings, []);
  assert.equal(scenes.length, 3);
  const { look, voice, brand } = resolveBrandKit(config, dir);
  assert.equal(brand.name, "Second Coffee");
  assert.equal(look.bg, "#18120e");
  assert.equal(look.accent, "#e07a3f");
  assert.match(look.fontSans, /Georgia/);
  assert.match(look.brandLogoDataUri, /^data:image\/svg\+xml;base64,/);
  assert.equal(voice, "en-US-AndrewNeural");
});

test("BK-2: resolveBrandKit rejects path traversal and absolute paths", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sbw-bk-"));
  try {
    assert.throws(() => resolveBrandKit({ brandKit: "../secret.json" }, tmp), /escapes the project folder/);
    assert.throws(() => resolveBrandKit({ brandKit: "/etc/passwd" }, tmp), /must stay inside the project folder/);
    fs.writeFileSync(path.join(tmp, "brand.json"), JSON.stringify({ logo: "../outside.svg" }));
    assert.throws(() => resolveBrandKit({ brandKit: "brand.json" }, tmp), /escapes the project folder/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("BK-3: examples/night-mail original and revised share the same 3 SVG illustrations with 8s total timing", () => {
  const orig = loadProject(path.join(ROOT, "examples", "night-mail", "original"));
  const rev = loadProject(path.join(ROOT, "examples", "night-mail", "revised"));
  assert.deepEqual(orig.warnings, []);
  assert.deepEqual(rev.warnings, []);
  assert.deepEqual(
    orig.scenes.map((s) => s.imagePath),
    rev.scenes.map((s) => s.imagePath),
    "both Night Mail cuts must reuse the exact same SVG illustrations"
  );
  const sum = (scenes) => scenes.reduce((acc, s) => acc + s.durationSec, 0);
  assert.equal(sum(orig.scenes), 8);
  assert.equal(sum(rev.scenes), 8);
  assert.equal(orig.scenes[1].durationSec, 2.0);
  assert.equal(rev.scenes[1].durationSec, 1.0);
  assert.equal(orig.scenes[2].durationSec, 2.5);
  assert.equal(rev.scenes[2].durationSec, 3.5);
});

test("BK-4: examples/anti-template commits shared beats.json and scene.js for 3+ styles", () => {
  const dir = path.join(ROOT, "examples", "anti-template");
  const beats = JSON.parse(fs.readFileSync(path.join(dir, "beats.json"), "utf8"));
  const sceneSrc = fs.readFileSync(path.join(dir, "scene.js"), "utf8");
  assert.equal(beats.beats.length, 3);
  assert.match(sceneSrc, /SAMEBUTWOW_SCENE/);
  assert.match(sceneSrc, /\bpal\b/);
});

test("BK-5: feature layout embeds SVG imagePath with valid image/svg+xml MIME type", async () => {
  const dir = path.join(ROOT, "examples", "night-mail", "original");
  const { scenes } = loadProject(dir);
  const html = await buildSceneHtml(scenes[0], LOOKS.midnight, SIZES["16:9"], 1.0, 3.5, [], dir, { sizeKey: "16:9" });
  assert.match(html, /src="data:image\/svg\+xml;base64,/);
  assert.doesNotMatch(html, /src="data:image\/svg;base64,/);
});
