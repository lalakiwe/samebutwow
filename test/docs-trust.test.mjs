// Ensures PRIVACY.md and SECURITY.md exist, are linked from both READMEs, and match actual external service usage.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

test("DT-1: PRIVACY.md and SECURITY.md exist and are linked from README.md and README.zh-TW.md", () => {
  for (const doc of ["PRIVACY.md", "SECURITY.md"]) {
    assert.ok(fs.existsSync(path.join(ROOT, doc)), `${doc} should exist at repo root`);
  }
  for (const readme of ["README.md", "README.zh-TW.md"]) {
    const content = read(readme);
    assert.match(content, /\(PRIVACY\.md\)/, `${readme} should link PRIVACY.md`);
    assert.match(content, /\(SECURITY\.md\)/, `${readme} should link SECURITY.md`);
  }
});

test("DT-2: PRIVACY.md declared external services match actual source code references", () => {
  const privacy = read("PRIVACY.md");
  const sectionMatch = privacy.match(/## Declared external services[\s\S]*?(?=\n## )/);
  assert.ok(sectionMatch, "PRIVACY.md should contain a '## Declared external services' section");
  const table = sectionMatch[0];

  const expectations = [
    { file: "engine/tts.mjs", sourcePattern: /edge-tts/, docToken: "edge-tts" },
    { file: "engine/tts.mjs", sourcePattern: /piper\.download_voices/, docToken: "piper.download_voices" },
    { file: "engine/assets.mjs", sourcePattern: /fonts\.googleapis\.com/, docToken: "fonts.googleapis.com" },
    { file: "engine/capture.mjs", sourcePattern: /page\.goto\(url/, docToken: "samebutwow capture <url>" },
    { file: "engine/record.mjs", sourcePattern: /page\.goto\(url/, docToken: "samebutwow record <url>" },
    { file: "scripts/analyze_ref_video.py", sourcePattern: /yt-dlp/, docToken: "yt-dlp" },
    { file: "scripts/setup.sh", sourcePattern: /brew\.sh/, docToken: "brew.sh" },
    { file: "website/public/cloud-waitlist.js", sourcePattern: /script\.google\.com/, docToken: "script.google.com" },
  ];

  for (const { file, sourcePattern, docToken } of expectations) {
    const src = read(file);
    assert.match(src, sourcePattern, `${file} should still match ${sourcePattern}`);
    assert.ok(table.includes(docToken), `PRIVACY.md declared-services table must document '${docToken}' (from ${file})`);
  }
});

test("DT-3: SECURITY.md documents reporting path, supported versions, and input safety helpers", () => {
  const security = read("SECURITY.md");
  assert.match(security, /## Supported versions/i);
  assert.match(security, /## Reporting a vulnerability/i);
  assert.match(security, /lalakiwe@gmail\.com/);
  assert.match(security, /toSafeId\(\)/);
  assert.match(security, /safeJson\(\)/);
  assert.match(security, /PRIVACY\.md#declared-external-services/);
});

test("DT-4: prompt gallery links resolve to real references/demos and both READMEs carry the capability ladder and versioning story", () => {
  const galleryPath = path.join(ROOT, "docs", "prompt-gallery.md");
  assert.ok(fs.existsSync(galleryPath), "docs/prompt-gallery.md should exist");
  const gallery = fs.readFileSync(galleryPath, "utf8");
  assert.match(gallery, /## Keep-Original Versioning/);

  const links = [...gallery.matchAll(/\]\((\.\.\/(?:references|demo_modes)\/[^)#]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length >= 10, `expected at least 10 reference/demo links in prompt gallery, got ${links.length}`);
  for (const rel of links) {
    assert.ok(fs.existsSync(path.resolve(path.dirname(galleryPath), rel)), `broken gallery link: ${rel}`);
  }

  for (const readme of ["README.md", "README.zh-TW.md"]) {
    const content = read(readme);
    assert.match(content, /\(docs\/prompt-gallery\.md\)/, `${readme} should link docs/prompt-gallery.md`);
    assert.match(content, /Keep-Original Versioning/, `${readme} should name Keep-Original Versioning`);
  }
  assert.match(read("README.md"), /## Zero-key capability ladder/);
  assert.match(read("README.zh-TW.md"), /## 零金鑰能力階梯/);
});

test("DT-5: READMEs group examples by use case (#21) and use customer-voice Solstice prompts (#40)", () => {
  const en = read("README.md");
  const zh = read("README.zh-TW.md");
  assert.match(en, /## Examples by use case/);
  assert.match(zh, /## 依使用情境找範例/);
  for (const rel of ["examples/brand-kit/", "examples/anti-template/", "examples/night-mail/"]) {
    assert.ok(en.includes(rel), `README.md should link ${rel}`);
    assert.ok(zh.includes(rel), `README.zh-TW.md should link ${rel}`);
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `${rel} should exist`);
  }
  assert.match(en, /Make an eight-second product video for an orange ceramic coffee cup\./);
  assert.match(zh, /幫我做一支 8 秒的橘色陶瓷咖啡杯商品影片。/);
});
