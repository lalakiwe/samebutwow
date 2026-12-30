// Tests for the cross-platform one-command setup engine and CLI (`samebutwow setup`).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import {
  AGENT_DEFS,
  applySetupPlan,
  dependencyGuidance,
  detectAgents,
  formatSetupReport,
  getAgentTargetDir,
  planSetup,
  resolveAgentSelection,
} from "../engine/setup.mjs";
import { ROOT, tmpDir } from "./helpers.mjs";

test("SU-1: detects only installed agent config directories and supports auto/all/explicit selection", () => {
  const home = tmpDir("setup-detect");
  try {
    assert.deepEqual(detectAgents(home), []);
    fs.mkdirSync(path.join(home, ".codex"), { recursive: true });
    fs.mkdirSync(path.join(home, ".codeium", "windsurf"), { recursive: true });

    assert.deepEqual(detectAgents(home), ["codex", "windsurf"]);
    assert.deepEqual(resolveAgentSelection("auto", home), { mode: "auto", agents: ["codex", "windsurf"] });
    assert.deepEqual(resolveAgentSelection("all", home).agents, AGENT_DEFS.map((a) => a.id));
    assert.deepEqual(resolveAgentSelection("claude, gemini", home).agents, ["claude", "gemini"]);
    assert.throws(() => resolveAgentSelection("unknown-agent", home), /Unsupported agent/);
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
});

test("SU-2: dry-run writes nothing; fresh install copies bundle; second run skips without --force", () => {
  const home = tmpDir("setup-install");
  try {
    fs.mkdirSync(path.join(home, ".codex"), { recursive: true });
    const dest = getAgentTargetDir("codex", home);

    const dryPlan = planSetup({ agents: "auto", home, sourceRoot: ROOT });
    const dryRes = applySetupPlan(dryPlan, { dryRun: true, installDeps: false });
    assert.equal(dryRes[0].status, "dry-run");
    assert.equal(fs.existsSync(dest), false, "dry-run must not create destination");

    const installPlan = planSetup({ agents: "auto", home, sourceRoot: ROOT });
    const installRes = applySetupPlan(installPlan, { dryRun: false, installDeps: false });
    assert.equal(installRes[0].status, "installed");
    assert.ok(fs.existsSync(path.join(dest, "SKILL.md")));
    assert.ok(fs.existsSync(path.join(dest, "bin", "samebutwow.mjs")));
    assert.ok(fs.existsSync(path.join(dest, "engine", "setup.mjs")));
    assert.ok(fs.existsSync(path.join(dest, "examples", "focus")));
    assert.ok(fs.existsSync(path.join(dest, "references")));

    // Idempotent: existing installation is not silently overwritten.
    const marker = path.join(dest, "keep-me.txt");
    fs.writeFileSync(marker, "user-note");
    const repeatPlan = planSetup({ agents: "auto", home, sourceRoot: ROOT });
    const repeatRes = applySetupPlan(repeatPlan, { dryRun: false, installDeps: false });
    assert.equal(repeatRes[0].status, "skipped");
    assert.equal(fs.existsSync(marker), true, "must not overwrite without --force");

    // --force updates cleanly.
    const forcePlan = planSetup({ agents: "auto", home, sourceRoot: ROOT, force: true });
    const forceRes = applySetupPlan(forcePlan, { dryRun: false, installDeps: false });
    assert.equal(forceRes[0].status, "updated");
    assert.equal(fs.existsSync(marker), false);
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
});

test("SU-3: --link creates a symlink to sourceRoot and OS dependency hints match platform", () => {
  const home = tmpDir("setup-link");
  try {
    const plan = planSetup({ agents: "claude", home, sourceRoot: ROOT, link: true });
    const res = applySetupPlan(plan, { dryRun: false, installDeps: false });
    assert.equal(res[0].status, "linked");
    const dest = getAgentTargetDir("claude", home);
    assert.equal(fs.lstatSync(dest).isSymbolicLink(), true);

    const checks = [{ name: "ffmpeg", required: true, ok: false }, { name: "chrome", required: true, ok: false }];
    assert.match(dependencyGuidance(checks, "darwin").join("\n"), /brew install ffmpeg/);
    assert.match(dependencyGuidance(checks, "linux").join("\n"), /apt-get install -y ffmpeg/);
    assert.match(dependencyGuidance(checks, "win32").join("\n"), /winget install Gyan\.FFmpeg/);
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
});

test("SU-4: CLI 'samebutwow setup --dry-run --json' previews destinations and empty auto-detect report lists supported agents", () => {
  const home = tmpDir("setup-cli");
  try {
    fs.mkdirSync(path.join(home, ".gemini"), { recursive: true });
    const out = execFileSync(
      process.execPath,
      [path.join(ROOT, "bin", "samebutwow.mjs"), "setup", "--home", home, "--dry-run", "--json"],
      { encoding: "utf8" }
    );
    const parsed = JSON.parse(out);
    assert.equal(parsed.dryRun, true);
    assert.equal(parsed.mode, "auto");
    assert.equal(parsed.results.length, 1);
    assert.equal(parsed.results[0].agent, "gemini");
    assert.equal(parsed.results[0].status, "dry-run");

    const emptyHome = tmpDir("setup-empty");
    try {
      const emptyPlan = planSetup({ agents: "auto", home: emptyHome, sourceRoot: ROOT });
      const report = formatSetupReport({ plan: emptyPlan, results: [], dryRun: true });
      assert.match(report, /No supported agent directories detected/);
      assert.match(report, /--agents all/);
    } finally {
      fs.rmSync(emptyHome, { recursive: true, force: true });
    }
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
});
