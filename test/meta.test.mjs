import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { IS_WIN, POSIX_SKIP } from "./helpers.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const CLI = path.join(ROOT, "bin", "samebutwow.mjs");

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));

test("The CLI reports the locked package version outside the repository", () => {
  const lock = JSON.parse(fs.readFileSync(path.join(ROOT, "package-lock.json"), "utf8"));
  assert.equal(lock.version, pkg.version);
  assert.equal(lock.packages[""].version, pkg.version);
  const version = execFileSync(process.execPath, [CLI, "--version"], { cwd: path.dirname(ROOT), encoding: "utf8" });
  assert.equal(version.trim(), pkg.version);
});

const guides = path.join(ROOT, "references");
const guideFiles = fs.readdirSync(guides).filter((file) => file.endsWith(".md"));
const readGuide = (name) => fs.readFileSync(path.join(guides, name + ".md"), "utf8");

test("The skill routes to every bundled guide without loading unrelated workflows", () => {
  const core = fs.readFileSync(path.join(ROOT, "SKILL.md"), "utf8");
  const links = [...core.matchAll(/\(references\/([a-z0-9-]+\.md)\)/g)].map((match) => match[1]);
  assert.deepEqual([...new Set(links)].sort(), [...guideFiles].sort());
  for (const name of ["slideshow", "motion-graphics", "creative-animation", "blender-3d", "flow-prompts",
    "repo-ingestion", "reference-analysis", "turnaround-and-naming", "series", "parallax", "packaging", "tools"]) {
    assert.ok(links.includes(name + ".md"), name);
  }
  assert.doesNotMatch(core, /## Mode 1B Project Reference|def configure_render|## Built-In CLI/);
  const flow = readGuide("flow-prompts");
  for (const mode of [2, 3, 4, 5]) assert.ok(flow.includes(`**Mode ${mode} (`));
  assert.match(readGuide("turnaround-and-naming"), /p02-2\.png/);
  assert.match(readGuide("packaging"), /Catchy Title Ideas[\s\S]*Cover \(`cover`\)[\s\S]*Outro \(`outro`\)[\s\S]*BGM Prompt/);

  // Modularization budget (#15): core SKILL.md stays slim (< 26% of total skill+references),
  // and single-workflow requests (revision-only or slideshow) load core + exactly one guide.
  const coreBytes = Buffer.byteLength(core, "utf8");
  const refBytes = guideFiles.reduce((sum, f) => sum + fs.statSync(path.join(guides, f)).size, 0);
  assert.ok(coreBytes < 17_000, `SKILL.md core should stay slim (<17 KB), got ${coreBytes} bytes`);
  assert.ok(coreBytes / (coreBytes + refBytes) < 0.26, `SKILL.md should be <26% of total skill corpus (${coreBytes}/${coreBytes + refBytes})`);
  assert.match(core, /Focus timer headline edit needs only this file and the Motion Graphics guide/);
  assert.match(core, /three-photo slideshow needs only this file and the Slideshow guide/);
  assert.match(core, /For a partial deliverable or a revision-only edit, skip packaging/);
});

test("DX-1: lint script exists, passes, and CI runs lint + split tests covering every file", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  assert.ok(pkg.scripts?.lint, "package.json must define a lint script");
  assert.ok(pkg.scripts?.test, "package.json must define a test script");
  assert.ok(pkg.scripts?.["test:fast"], "package.json must define a test:fast script");
  assert.ok(pkg.scripts?.["test:e2e"], "package.json must define a test:e2e script");
  execFileSync(process.execPath, [path.join(ROOT, "scripts", "lint.mjs")], { cwd: ROOT, stdio: "pipe" });
  const ci = fs.readFileSync(path.join(ROOT, ".github", "workflows", "ci.yml"), "utf8");
  assert.match(ci, /npm run lint/);
  assert.match(ci, /npm run test:fast/);
  assert.ok(ci.includes("npm run test:e2e:${{ matrix.suite }}"));
  const suites = ci.match(/suite: \[([^\]]+)\]/)[1].split(/,\s*/);
  const testFiles = (script) => [...script.matchAll(/test\/([\w.-]+\.test\.mjs)/g)].map((m) => m[1]);
  const shards = suites.flatMap((suite) => testFiles(pkg.scripts[`test:e2e:${suite}`]));
  assert.deepEqual(shards.sort(), testFiles(pkg.scripts["test:e2e"]).sort(), "CI runs each E2E file exactly once per OS");
  assert.match(ci, /concurrency:/);
  assert.match(ci, /timeout-minutes:/);
  const all = fs.readdirSync(path.join(ROOT, "test")).filter((f) => f.endsWith(".test.mjs")).sort();
  const covered = [...testFiles(pkg.scripts["test:fast"]), ...shards].sort();
  assert.deepEqual(covered, all, "fast and E2E jobs cover every test file exactly once");
});
test("CI timing summary keeps failures visible and reports skipped tests", async () => {
  const { tmpdir } = await import("node:os");
  const dir = fs.mkdtempSync(path.join(tmpdir(), "samebutwow-reporter-"));
  try {
    const file = path.join(dir, "sample.mjs");
    const summary = path.join(dir, "summary.md");
    fs.writeFileSync(file, `import test from "node:test";
      test("works", () => {});
      test.skip("skipped", () => {});
      test("broken | sample", () => { throw new Error("intentional failure"); });`);
    const env = { ...process.env, GITHUB_STEP_SUMMARY: summary };
    delete env.NODE_TEST_CONTEXT;
    const result = spawnSync(process.execPath, ["--test", "--test-reporter=./scripts/ci-reporter.mjs", file],
      { cwd: ROOT, env, encoding: "utf8" });
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stdout, /intentional failure/);
    const report = fs.readFileSync(summary, "utf8");
    assert.match(report, /1 pass · 1 fail · 1 skip/);
    assert.ok(report.includes("broken \\| sample"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("DX-5: temp and review directories are git-ignored", () => {
  const ignore = fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8").split(/\r?\n/);
  for (const entry of [".parallax_frames/", ".trio_frames/", ".raw_record/", ".agents/"]) {
    assert.ok(ignore.includes(entry), `.gitignore should list ${entry}`);
  }
});

test("CQ-4: --help reports the package.json version", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const help = execFileSync(process.execPath, [CLI, "--help"], { encoding: "utf8" });
  assert.ok(help.includes(`(v${pkg.version})`), `help should mention v${pkg.version}`);
});

test("RL-3: init refuses to overwrite an existing project unless --force is given", async () => {
  const os = await import("node:os");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "samebutwow-init-"));
  try {
    const run = (extra = []) => {
      try {
        execFileSync(process.execPath, [CLI, "init", dir, ...extra], { encoding: "utf8", stdio: "pipe" });
        return 0;
      } catch (err) {
        return { status: err.status, stderr: String(err.stderr) };
      }
    };
    assert.equal(run(), 0);
    const mine = '[{"id":"mine","layout":"hero","headline":"MY EDITS"}]';
    fs.writeFileSync(path.join(dir, "scenes.json"), mine);
    const second = run();
    assert.equal(second.status, 1, "second init must fail");
    assert.match(second.stderr, /already contains .*--force/);
    assert.equal(fs.readFileSync(path.join(dir, "scenes.json"), "utf8"), mine, "user edits are untouched");
    assert.equal(run(["--force"]), 0);
    assert.notEqual(fs.readFileSync(path.join(dir, "scenes.json"), "utf8"), mine);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("DX-2: doctor probes for real, separates required from optional, and setup --check agrees", async () => {
  const { collectDoctorChecks, doctorExitCode, formatDoctorReport } = await import("../engine/doctor.mjs");
  assert.equal(doctorExitCode([{ name: "ffmpeg", ok: false, required: true, detail: "" }]), 1);
  assert.equal(doctorExitCode([{ name: "yt-dlp", ok: false, required: false, detail: "" }, { name: "node", ok: true, required: true, detail: "" }]), 0);
  assert.match(formatDoctorReport([{ name: "chrome", ok: false, required: true, detail: "x" }]), /\[FAIL\] chrome/);

  const checks = await collectDoctorChecks();
  const by = Object.fromEntries(checks.map((c) => [c.name, c]));
  for (const name of ["node", "ffmpeg", "ffprobe", "libx264", "playwright", "chrome"]) assert.equal(by[name].required, true, `${name} is required`);
  for (const name of ["edge-tts", "yt-dlp", "blender", "libass"]) assert.equal(by[name].required, false, `${name} is optional`);
  assert.match(by.ffmpeg.detail, /ffmpeg version/, "doctor prints the FFmpeg version");
  if (by.chrome.ok) {
    assert.ok(by.webgl && by.webgl.detail !== "Hardware/Default", "WebGL renderer comes from the browser, not a guess");
    assert.ok(by.record, "doctor reports whether 'samebutwow record' can capture video");
  }

  const json = JSON.parse(execFileSync(process.execPath, [CLI, "doctor", "--json"], { encoding: "utf8" }));
  assert.equal(json.ok, doctorExitCode(checks) === 0);

  // setup.sh --check must not fail only because optional tools (edge-tts with a say fallback, yt-dlp) are missing.
  if (!IS_WIN && json.ok && (by.say.ok || by["edge-tts"].ok)) {
    execFileSync("bash", [path.join(ROOT, "scripts", "setup.sh"), "--check"], { cwd: ROOT, stdio: "pipe" });
  }
});

test("TS-2: tests do not depend on the working directory", () => {
  for (const file of fs.readdirSync(path.join(ROOT, "test")).filter((f) => f.endsWith(".test.mjs"))) {
    const src = fs.readFileSync(path.join(ROOT, "test", file), "utf8");
    assert.doesNotMatch(src, /\[\s*"bin\/samebutwow\.mjs"/, `${file} invokes the CLI through a cwd-relative path`);
    assert.doesNotMatch(src, /path\.resolve\("\."\)/, `${file} resolves paths against the cwd`);
  }
});

test("DX-3: README Quick Start only uses commands and files that exist; spec inputs are validated", async () => {
  const os = await import("node:os");
  for (const readme of ["README.md", "README.zh-TW.md", "docs/advanced.md", "docs/advanced.zh-TW.md"]) {
    const text = fs.readFileSync(path.join(ROOT, readme), "utf8");
    assert.doesNotMatch(text, /^chmod \+x render_mode1c\.sh/m, `${readme} runs a script that is not in the repository`);
    assert.doesNotMatch(text, /--from-spec beats\.json/, `${readme} reuses the audio-beat file name as a story spec`);
    const help = execFileSync(process.execPath, [CLI, "--help"], { encoding: "utf8" });
    for (const m of text.matchAll(/^node bin\/samebutwow\.mjs ([a-z-]+)/gm)) {
      assert.ok(help.includes(`samebutwow ${m[1]}`), `${readme}: unknown command '${m[1]}'`);
    }
    for (const m of text.matchAll(/--from-spec (examples\/[\w.\/-]+)/g)) {
      assert.ok(fs.existsSync(path.join(ROOT, m[1])), `${readme}: ${m[1]} does not exist`);
    }
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "samebutwow-spec-"));
  try {
    const audioBeats = path.join(dir, "audio_beats.json");
    fs.writeFileSync(audioBeats, JSON.stringify({ audioPath: "bgm.wav", durationSec: 20, beats: [{ index: 1, timeSec: 4.6, strength: 0.1 }] }));
    let failed = null;
    try {
      execFileSync(process.execPath, [CLI, "blender", "init", path.join(dir, "b"), "--from-spec", audioBeats, "--no-tts"], { stdio: "pipe" });
    } catch (err) {
      failed = String(err.stderr);
    }
    assert.match(failed || "", /no beat has a title or narration.*samebutwow beats/s);
    execFileSync(process.execPath, [CLI, "blender", "init", path.join(dir, "ok"), "--from-spec", path.join(ROOT, "examples", "story.json"), "--no-tts"], { stdio: "pipe" });
    const timeline = JSON.parse(fs.readFileSync(path.join(dir, "ok", "timeline.json"), "utf8"));
    assert.equal(timeline.beats.length, 3);
    assert.equal(timeline.beats[0].title, "The 92 degree rule");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("DX-4: the copied agent skill contains a working CLI", { skip: POSIX_SKIP }, async () => {
  const os = await import("node:os");
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "samebutwow-home-"));
  try {
    execFileSync("bash", [path.join(ROOT, "scripts", "install_agents.sh"), "--agents", "claude", "--no-deps"], { env: { ...process.env, HOME: home }, stdio: "pipe" });
    const dest = path.join(home, ".claude", "skills", "samebutwow");
    for (const f of ["SKILL.md", "LICENSE", "NOTICE", "examples/focus/scenes.json", "package.json", "package-lock.json", "bin/samebutwow.mjs", "engine/renderer.mjs", "scripts/render_ffmpeg.sh"]) {
      assert.ok(fs.existsSync(path.join(dest, f)), `installed skill is missing ${f}`);
    }
    for (const file of guideFiles) {
      assert.deepEqual(fs.readFileSync(path.join(dest, "references", file)), fs.readFileSync(path.join(guides, file)));
    }
    const help = execFileSync(process.execPath, [path.join(dest, "bin", "samebutwow.mjs"), "--help"], { encoding: "utf8" });
    assert.match(help, /samebutwow render/);
    const installed = path.join(dest, "bin", "samebutwow.mjs");
    assert.equal(execFileSync(process.execPath, [installed, "--version"], { encoding: "utf8" }).trim(), pkg.version);
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
});

test("CQ-2: one tool PATH definition that honors SAMEBUTWOW_VENV_DIR", async () => {
  const { buildToolPath } = await import("../engine/env.mjs");
  assert.match(buildToolPath({ HOME: "/home/u", PATH: "/bin" }, "linux"), /:\/home\/u\/\.samebutwow-venv\/bin:\/bin$/);
  assert.match(buildToolPath({ HOME: "/home/u", PATH: "/bin", SAMEBUTWOW_VENV_DIR: "/opt/venv" }, "linux"), /:\/opt\/venv\/bin:\/bin$/);
  assert.equal(buildToolPath({ USERPROFILE: "C:\\Users\\u", Path: "C:\\Windows" }, "win32"), "C:\\Users\\u\\.samebutwow-venv\\Scripts;C:\\Windows");
  assert.equal(buildToolPath({ USERPROFILE: "C:\\Users\\u", PATH: "C:\\Windows", SAMEBUTWOW_VENV_DIR: "D:\\venv" }, "win32"), "D:\\venv\\Scripts;C:\\Windows");
  const sources = [...fs.readdirSync(path.join(ROOT, "engine")).map((f) => path.join("engine", f)), ...fs.readdirSync(path.join(ROOT, "scripts")).map((f) => path.join("scripts", f))].filter((f) => f.endsWith(".mjs"));
  const definers = sources.filter((f) => /const ENV_WITH_PATH\s*=/.test(fs.readFileSync(path.join(ROOT, f), "utf8")));
  assert.deepEqual(definers, [path.join("engine", "env.mjs")]);
});

test("RL-6: the Blender time limit scales with the job and can be overridden", async () => {
  const { blenderTimeoutMs } = await import("../engine/blender.mjs");
  assert.equal(blenderTimeoutMs({ totalFrames: 100 }, "draft"), 600_000, "never under 10 minutes");
  assert.equal(blenderTimeoutMs({ totalFrames: 481 }, "final"), 481 * 30 * 1000);
  assert.equal(blenderTimeoutMs({ totalFrames: 481 }, "final", "120"), 120_000);
  const help = execFileSync(process.execPath, [CLI, "--help"], { encoding: "utf8" });
  assert.match(help, /blender render <dir> .*--timeout/);
});

test("DL-1: KaTeX is at a release without the known advisory and still renders formulas with its stylesheet", async () => {
  const { createRequire } = await import("node:module");
  const require = createRequire(import.meta.url);
  const version = require("katex/package.json").version.split(".").map(Number);
  // GHSA-238p-pmpm-9mq7 affects 0.11.0 to 0.18.1.
  assert.ok(version[0] > 0 || version[1] >= 19, `katex ${version.join(".")} is in the range affected by GHSA-238p-pmpm-9mq7`);
  const { renderKatex } = await import("../engine/assets.mjs");
  const out = await renderKatex("\\frac{\\sqrt{\\pi}}{2}", true);
  assert.match(out.html, /class="katex/);
  assert.match(out.html, /mfrac|frac-line/);
  assert.ok(out.css.length > 10_000, "katex.min.css is inlined");
});

test("T4-7-1: the skill narrates in the language of the request when none is named", () => {
  const skill = fs.readFileSync(path.join(ROOT, "SKILL.md"), "utf8");
  assert.ok(!/If omitted or default is chosen, \*\*default to English\*\*/.test(skill), "English is no longer the blanket default");
  assert.match(skill, /use the language the request is written in/);
  assert.match(skill, /Traditional Chinese.*Taiwanese Mandarin narration/);
});

test("T7A-7-1 / T7B-7-5 / T2-7-5: the skill states the timing each renderer really uses, and Mode 1D writes it down", async () => {
  const skill = fs.readFileSync(path.join(ROOT, "SKILL.md"), "utf8");
  assert.ok(!/audio_duration \+ 0\.6s/.test(skill), "the 0.6 s rule never matched the script");
  assert.match(skill, /clip length \+ `0\.5s`/);
  assert.match(skill, /speech \+ `0\.45s`/);
  assert.match(skill, /Only a hand-written Mode 1C render script places clips itself/);
  const script = fs.readFileSync(path.join(ROOT, "scripts", "render_ffmpeg.sh"), "utf8");
  assert.match(script, /d \+ 0\.5/, "the script still pads by 0.5 s, as documented");

  const { initBlenderProject } = await import("../engine/blender.mjs");
  const dir = fs.mkdtempSync(path.join((await import("node:os")).tmpdir(), "samebutwow-timeline-"));
  try {
    const res = initBlenderProject(dir, { title: "T", size: "9:16", fps: 30, noTts: true, beats: [{ id: "01", title: "Hook", narration: "Opening beat.", durationSec: 2 }] });
    const beat = JSON.parse(fs.readFileSync(res.timelinePath, "utf8")).beats[0];
    for (const key of ["narrationStartSec", "narrationEndSec", "words", "cueTiming", "voice"]) assert.ok(key in beat, `timeline.json beats carry ${key}`);
    assert.equal(beat.cueTiming, "none", "no narration was synthesized with --no-tts");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("T7B-7-1 / FU-6-10: every scene key is documented, and unknown keys, effects and missing pictures are reported", async () => {
  const { SCENE_KEYS, SFX_NAMES, sceneWarnings, normalizeScenes } = await import("../engine/project.mjs");
  for (const doc of ["references/motion-graphics.md", "docs/advanced.md"]) {
    const text = fs.readFileSync(path.join(ROOT, doc), "utf8");
    for (const key of SCENE_KEYS.filter((k) => k !== "targetDurationSec")) assert.ok(text.includes(`\`${key}\``), `${doc} does not document scene key '${key}'`);
    for (const name of [...SFX_NAMES, "frame-counter", "stitch-line", "tape-measure", "beat-pulse", "diagonal", "iris"]) assert.ok(text.includes(`\`${name}\``), `${doc} does not list '${name}'`);
  }
  // The renderer reads no scene key that is missing from the documented list.
  const renderer = fs.readFileSync(path.join(ROOT, "engine", "renderer.mjs"), "utf8");
  const read = new Set([...renderer.matchAll(/\bscene\.([A-Za-z]+)\b/g)].map((m) => m[1]));
  for (const key of read) assert.ok(SCENE_KEYS.includes(key), `renderer reads scene.${key}, which is not in SCENE_KEYS`);

  const scenes = normalizeScenes([
    { id: "a", layout: "hero", headline: "A", duration: 2, sfx: "boom" },
    { id: "b", layout: "feature", headline: "B", imagePath: "assets/missing.png", bullets: ["x"] },
    { id: "c", layout: "cta", headline: "C", sfx: "pop", durationSec: 1 },
  ]);
  const warnings = sceneWarnings(scenes, ROOT);
  assert.equal(warnings.length, 3, JSON.stringify(warnings));
  assert.match(warnings[0], /Scene 1 \('a'\): unknown key 'duration' is ignored \(did you mean 'durationSec'\?\)/);
  assert.match(warnings[1], /unknown sfx 'boom' \(use pop, chime, whoosh\)/);
  assert.match(warnings[2], /Scene 2 \('b'\): imagePath 'assets\/missing\.png' does not exist/);
});

test("FU-8-6 / T8-8-9: a production read-out hud, an unknown hud and an unknown icon are reported, and scene-counter is the hud for any subject", async () => {
  const { sceneWarnings, normalizeScenes, HUD_NAMES } = await import("../engine/project.mjs");
  const { buildSceneHtml } = await import("../engine/renderer.mjs");
  const { LOOKS, SIZES } = await import("../engine/presets.mjs");
  assert.deepEqual(HUD_NAMES, ["scene-counter", "frame-counter", "stitch-line", "tape-measure", "beat-pulse"]);
  const scenes = normalizeScenes([
    { id: "a", layout: "hero", headline: "A", durationSec: 2, hud: "frame-counter", icon: "rocket" },
    { id: "b", layout: "hero", headline: "B", durationSec: 2, hud: "frame-counter", icon: "no-such-icon-name" },
    { id: "c", layout: "hero", headline: "C", durationSec: 2, hud: "scene-counter" },
    { id: "d", layout: "hero", headline: "D", durationSec: 2, hud: "progress-bar" },
  ]);
  const warnings = sceneWarnings(scenes, ROOT);
  assert.deepEqual(warnings, [
    "Scene 2 ('b'): unknown icon 'no-such-icon-name' (not a Lucide icon name), so no icon is shown.",
    "Scene 4 ('d'): unknown hud 'progress-bar' (use scene-counter, frame-counter, stitch-line, tape-measure, beat-pulse); no read-out is shown.",
    "Scenes 1, 2: hud 'frame-counter' prints a production read-out (\"FRAME 0123 / 0400\") in the corner of the picture. Keep it only in a video about how videos are made; for any other subject use 'scene-counter' (\"2 / 5\") or leave hud out.",
  ]);
  const html = await buildSceneHtml(scenes[2], LOOKS.studio, SIZES["16:9"], 1.0, 2.0, [], ROOT, { fps: 24, sceneNumber: 3, sceneTotal: 4 });
  assert.match(html, /<div class="sf-hud">3 \/ 4<\/div>/);
  for (const doc of ["references/motion-graphics.md", "docs/advanced.md"]) {
    const text = fs.readFileSync(path.join(ROOT, doc), "utf8");
    assert.match(text, /`scene-counter` prints the scene's place \("2 \/ 5"\) and suits any subject/, doc);
  }
  assert.doesNotMatch(readGuide("motion-graphics"), /progress HUD ticker/);
});

test("T6-7-1: The Blender guide has a Mode 1D procedure that matches the commands", () => {
  const section = readGuide("blender-3d");
  assert.ok(section.length > 1500, "Mode 1D has its own procedure in Step 2");
  for (const piece of ["blender init", "--stills", "--draft", "--final", "--samples", "--scale", "build_beat_geometry()", "add_text()", "word_time(", "subtitles.srt", "placeholder", "narrationStartSec"]) {
    assert.ok(section.includes(piece), `the Mode 1D procedure does not mention ${piece}`);
  }
  const help = execFileSync(process.execPath, [CLI, "--help"], { encoding: "utf8" });
  for (const flag of ["--stills", "--samples", "--scale", "--no-captions"]) assert.ok(help.includes(flag), `--help lacks ${flag}`);
});

test("T2-7-2: The creative animation guide sends 2D Mode 1C work through the built-in player and a scene file", () => {
  const section = readGuide("creative-animation");
  for (const piece of ["--new-scene", "--scene", "--styles", "drawBeat(ctx, s)", "Do not hand-write a player", "fewer than 12 elements", "Three.js / WebGL 3D scenes"]) {
    assert.ok(section.includes(piece), `the Mode 1C section does not mention ${piece}`);
  }
  assert.ok(!/Always generate `index\.html` as a \*\*standalone React 18/.test(section), "React is no longer required");
  const template = fs.readFileSync(path.join(ROOT, "engine", "mode1c", "scene_template.js"), "utf8");
  const api = fs.readFileSync(path.join(ROOT, "engine", "mode1c", "scene_api.js"), "utf8");
  for (const helper of ["reveal", "said", "drift", "enter", "stroke", "wash", "shape", "ellipse", "circle", "rect", "text"]) {
    assert.ok(new RegExp(`\\b${helper}\\b`).test(api.slice(api.lastIndexOf("return {"))), `the toolkit does not export ${helper}`);
    assert.ok(template.includes(`s.${helper}(`), `the starter scene does not document s.${helper}()`);
  }
  const code = (template + api).split("\n").filter((line) => !line.trim().startsWith("//")).join("\n");
  assert.ok(!/Math\.random|Date\.now/.test(code), "the toolkit and the starter are pure functions of time");
});

test("TR-7-2: the Mode 1D instructions say how to make a heavy title without filling in Chinese characters", async () => {
  const { initBlenderProject } = await import("../engine/blender.mjs");
  const section = readGuide("blender-3d");
  const dir = fs.mkdtempSync(path.join((await import("node:os")).tmpdir(), "samebutwow-meta-1d-"));
  try {
    initBlenderProject(dir, { size: "9:16", fps: 24, title: "T", noTts: true, offline: true, beats: [{ title: "One", narration: "One." }] });
    const script = fs.readFileSync(path.join(dir, "scene_builder.py"), "utf8");
    const header = script.slice(0, script.indexOf("import argparse"));
    for (const [where, text] of [["Blender 3D reference", section], ["scene_builder.py header", header]]) {
      assert.ok(text.includes('weight="bold"'), `${where} does not name add_text(..., weight="bold")`);
      assert.match(text, /(never|do not|don't)[^.]*\boffset\b/i, `${where} does not warn against thickening text with the curve offset`);
      assert.match(text, /\[warn\]/, `${where} does not say what a [warn] line from the render means`);
    }
    assert.ok(section.includes("add_text()"), "the procedure still names the helper");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("FU-7-5: SKILL.md says how to plan a request for more than one video so the set belongs together", () => {
  const skill = fs.readFileSync(path.join(ROOT, "SKILL.md"), "utf8");
  const start = skill.indexOf("references/series.md");
  assert.ok(start > 0 && start < skill.indexOf("## Steps"), "route to the series plan before production");
  const section = readGuide("series");
  // One written plan, made before any video, that every video (and every assistant working on the set) follows.
  assert.match(section, /series\.md/);
  assert.match(section, /before (making|you make|rendering|starting) (any|the first)/i);
  for (const [what, pattern] of [
    ["frame size", /frame size|aspect ratio/i],
    ["frame rate", /frame rate|fps/i],
    ["look", /palette|look|visual style/i],
    ["voice and language", /voice/i],
    ["opening", /opening/i],
    ["closing", /closing|ending|end card/i],
    ["one line per video", /one line (for|per) (each )?video/i],
  ]) {
    assert.match(section, pattern, `the plan does not fix the ${what}`);
  }
  // "One video per mode": the set covers every mode, including the ones that cannot be rendered on this machine.
  assert.match(section, /Modes? 2/);
  assert.match(section, /cannot be rendered|not rendered|no local render/i);
  assert.match(section, /where (it|the video|each video) (sits|belongs|fits)/i);
  // The planning step points here.
  const step1 = skill.slice(skill.indexOf("### 1. Script, Unified Visual Bible"), skill.indexOf("### 2. Storyboard"));
  assert.match(step1, /Requests for More Than One Video/);
});

test("FU-7-4 / TR-7-6: the Mode 1D final step keeps the project's frame size and makes no unmeasured speed promises", () => {
  const section = readGuide("blender-3d");
  const final = section.slice(section.indexOf("**Final.**"), section.indexOf("**QC.**"));
  assert.ok(final.length > 300, "the procedure has a Final step");
  assert.doesNotMatch(final, /several times over/, "the step no longer promises that fewer samples cut the time several times over");
  assert.doesNotMatch(final, /720p from 1080p/, "the step no longer offers a 720p final as a routine way to save time");
  assert.match(final, /full size/i);
  assert.match(final, /seconds per frame/i);
  assert.match(final, /tell the user/i, "a final that cannot be made at full size in time is raised with the user");
  assert.match(final, /\[warn\]/, "the step says what the size warning means");
  assert.match(final, /renderSettings|render_settings\.json/, "the step says where the settings used are recorded");
});

test("T4-7-3 / TR-7-9: the Mode 1C hand-mix recipe masters with 'samebutwow master', not one-pass loudnorm", () => {
  const skill = readGuide("creative-animation") + "\n" + readGuide("tools");
  assert.doesNotMatch(skill, /amix`[^\n]*loudnorm=I=-14/, "the recipe no longer chains loudnorm after amix");
  assert.match(skill, /samebutwow master <audio-or-video>/);
  const recipe = skill.slice(skill.indexOf("pass the exact computed `adelay` values"));
  assert.match(recipe.slice(0, 700), /samebutwow master/);
  assert.match(recipe.slice(0, 700), /do not (use|add) [^.]*loudnorm/i);
  const help = execFileSync(process.execPath, [CLI, "--help"], { encoding: "utf8" });
  assert.match(help, /samebutwow master <audio-or-video> \[--out <file>\]/);
});

test("TR-7-15: the Chinese guide does not promise word-by-word sync that the speech engines do not deliver", () => {
  const zh = fs.readFileSync(path.join(ROOT, "docs/advanced.zh-TW.md"), "utf8");
  assert.doesNotMatch(zh, /逐字觸發|逐字同步/, "reveals and captions follow sentence times for Chinese narration");
  assert.match(zh, /旁白時間觸發/);
});

test("T7L-8-1 / T7L-8-2 / T7L-8-3 / T3-8-6 / T3-8-7 / T3-8-9 / T8-8-6: the skill and the tools no longer contradict the voice, language and model rules, and name Mode 1D", () => {
  const skill = [fs.readFileSync(path.join(ROOT, "SKILL.md"), "utf8"), ...guideFiles.map((file) => fs.readFileSync(path.join(guides, file), "utf8"))].join("\n");
  assert.doesNotMatch(skill, /falls back to edge-tts \(Chinese/);
  assert.doesNotMatch(skill, /Always confirm target language; default to \*\*English\*\*/);
  assert.doesNotMatch(skill, /\*\*Always ask\*\* the user to confirm which model/);
  assert.doesNotMatch(skill, /Always prompt the user to confirm their target model\(s\) and include/);
  assert.match(skill, /Generation Mode \(`1A`, `1B`, `1C`, `1D`, `2`/);
  assert.match(skill, /Pre-Flight Environment Setup & Staging \(Modes 1A, 1B, 1C, 1D & Track C\)/);
  assert.match(skill, /edge-tts returns a time for every word \(`word`\), in English and in Chinese/);
  assert.match(skill, /warm-soul/, "all 21 music styles are listed");
  // Step numbers inside the Mode 1B and Mode 1C procedures do not repeat.
  for (const from of ["motion-graphics", "creative-animation"]) {
    const block = readGuide(from);
    const numbers = [...block.matchAll(/^  (\d+)\. /gm)].map((m) => m[1]);
    assert.ok(numbers.length >= 4 && new Set(numbers).size === numbers.length, `${from}: steps ${numbers.join(", ")}`);
  }
  const setup = fs.readFileSync(path.join(ROOT, "scripts", "setup.sh"), "utf8");
  assert.doesNotMatch(setup, /used only for voices piper lacks/);
  const voices = execFileSync(process.execPath, [CLI, "voices"], { encoding: "utf8" });
  assert.match(voices, /edge-tts: .*the default narration voice in every language/);
  assert.doesNotMatch(voices, /^default \(en\)/m);
  let message = "";
  try {
    execFileSync(process.execPath, [CLI, "music", "--style", "nope", "--out", "/tmp/samebutwow-nope.wav"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (err) {
    message = String(err.stderr);
  }
  assert.match(message, /Unknown music style 'nope'\. Styles: lofi, .*warm-soul\./);
});

test("FU-8-9 / FU-8-10: the skill documents per-picture moves for Mode 1A, and an every-mode set includes the prompt packs of the modes that cannot render here", () => {
  const section = readGuide("slideshow");
  assert.match(section, /SAMEBUTWOW_MOVES=in,hold,left/);
  assert.match(section, /`auto`, `in`, `out`, `right`, `left`, `up`, `down`, `hold`/);
  const set = readGuide("series");
  assert.match(set, /write the prompt pack of each of those modes as part of the set/);
  assert.doesNotMatch(set, /deliver their prompt packs if the user wants them/);
  assert.match(fs.readFileSync(path.join(ROOT, "scripts", "render_ffmpeg.sh"), "utf8"), /SAMEBUTWOW_MOVES/);
});

test("FU-8-11: the Chinese guide has the video.json and scenes.json reference a Chinese-reading newcomer needs to edit a project", async () => {
  const { SCENE_KEYS, SFX_NAMES, HUD_NAMES } = await import("../engine/project.mjs");
  const zh = fs.readFileSync(path.join(ROOT, "docs/advanced.zh-TW.md"), "utf8");
  const section = zh.slice(zh.indexOf("## Mode 1B 專案檔"), zh.indexOf("## 專案結構"));
  assert.ok(section.length > 1500, "the section exists");
  for (const key of SCENE_KEYS.filter((k) => k !== "targetDurationSec")) assert.ok(section.includes(`\`${key}\``), `scene key '${key}' is not explained in Chinese`);
  for (const key of ["title", "look", "size", "fps", "voice", "pace", "captions", "bgm", "bgmVolume", "googleFonts", "triggerWord"]) assert.ok(section.includes(`\`${key}\``), `'${key}' is not explained`);
  for (const name of [...SFX_NAMES, ...HUD_NAMES, "hero", "feature", "code", "bento", "cta", "midnight", "studio", "editorial", "blueprint", "subtle", "bold", "large"]) assert.ok(section.includes(`\`${name}\``) || section.includes(`\`"${name}"\``), `'${name}' is not listed`);
  // The English guide lists the same caption sizes.
  assert.match(fs.readFileSync(path.join(ROOT, "docs/advanced.md"), "utf8"), /`captions` \(`"subtle"` \| `"bold"` \| `"large"`/);
});

test("T13-8-1 / T7A-8-1: the Mode 1A steps document the dissolve option, the moves, and where to keep content", () => {
  const section = readGuide("slideshow");
  assert.match(section, /SAMEBUTWOW_TRANSITION=dissolve/);
  assert.match(section, /fades? (the last frames |out )/i);
  assert.match(section, /zoom in, zoom out, pan right, pan left/);
  assert.match(section, /taller or wider/);
  assert.match(section, /middle 70%/, "the safe width covers the pan moves");
  assert.doesNotMatch(section, /middle 75% of the width/);
});

test("T7L-8-2 / T7L-8-4 / T12-8-1 / T1-8-6: the skill names Mode 1D among the local modes, gives the per-mode facts a set needs, and documents per-plate cameras and --default-sec", async () => {
  const skill = fs.readFileSync(path.join(ROOT, "SKILL.md"), "utf8");
  assert.match(skill.split("\n").slice(0, 6).join("\n"), /1A\/1B\/1C\/1D for local MP4 output/);
  assert.doesNotMatch(skill.split("\n").slice(0, 6).join("\n"), /defaults to English/);
  const set = readGuide("series");
  for (const piece of ["Mode 1A", "Mode 1B", "Mode 1C", "Mode 1D", "--res 1080", "--fps 30", "always 30 fps", "#f8fafc", "#2563eb", "lofi", "sfx"]) {
    assert.ok(set.includes(piece), `the set section does not give: ${piece}`);
  }
  // The hex colours quoted for the looks are the engine's.
  const { LOOKS } = await import("../engine/presets.mjs");
  for (const look of Object.values(LOOKS)) for (const key of ["bg", "text", "accent"]) assert.ok(set.includes(look[key]), `${look.name || "look"} ${key} ${look[key]} is not in the skill`);
  assert.match(readGuide("parallax"), /`"camera"` on each scene in `layers\.json`[^\n]*--rebuild/);
  assert.match(readGuide("slideshow"), /--default-sec/);
  const help = execFileSync(process.execPath, [CLI, "--help"], { encoding: "utf8" });
  assert.match(help, /samebutwow parallax <dir>[^\n]*\[--rebuild\]/);
  assert.match(help, /samebutwow style-gallery[^\n]*\[--res 720\|1080\][^\n]*\[--pace/);
});

test("Both guides link eight examples to their prompts and local files", () => {
  const workflows = ["slideshow", "motion-graphics", "creative-animation", "blender-3d",
    "text-to-video", "image-to-video", "frames-to-video", "storyboard-batch"];
  for (const suffix of ["", ".zh-TW"]) {
    const home = fs.readFileSync(path.join(ROOT, `README${suffix}.md`), "utf8");
    const guide = fs.readFileSync(path.join(ROOT, "docs", `advanced${suffix}.md`), "utf8");
    for (const [i, id] of workflows.entries()) {
      assert.ok(home.includes(`](#${id})`) && guide.includes(`README${suffix}.md#${id})`), id);
      const section = home.split(`<a id="${id}">`)[1]?.split('<a id="')[0];
      assert.ok(section && /^> .+/m.test(section), `missing prompt for ${id}`);
      if (i < 4) {
        assert.match(section, /```bash/);
        assert.match(section, /demo_modes\/\w+\.mp4/);
      } else {
        assert.ok(section.includes(`mode_${i - 2}_showcase.html`), id);
        assert.ok(section.includes(`mode_${i - 2}_preview.jpg`), id);
      }
    }
    for (const [, file] of home.matchAll(/\]\((?!https?:|#)([^?#)]+)/g)) {
      assert.ok(fs.existsSync(path.join(ROOT, file)), `missing example file: ${file}`);
    }
  }
});
