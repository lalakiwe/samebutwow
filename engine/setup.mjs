import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const COPY_DIRS = ["bin", "scripts", "engine", "examples", "references"];
export const COPY_FILES = ["SKILL.md", "package.json", "package-lock.json", "LICENSE", "NOTICE"];

export const AGENT_DEFS = [
  { id: "claude", label: "Claude Code", detectDir: [".claude"], skillDir: [".claude", "skills", "samebutwow"] },
  { id: "codex", label: "Codex", detectDir: [".codex"], skillDir: [".codex", "skills", "samebutwow"] },
  { id: "cursor", label: "Cursor", detectDir: [".cursor"], skillDir: [".cursor", "skills", "samebutwow"] },
  { id: "windsurf", label: "Windsurf", detectDir: [".codeium", "windsurf"], skillDir: [".codeium", "windsurf", "skills", "samebutwow"] },
  { id: "gemini", label: "Gemini", detectDir: [".gemini"], skillDir: [".gemini", "skills", "samebutwow"] },
];

const AGENT_MAP = new Map(AGENT_DEFS.map((a) => [a.id, a]));

export function getAgentTargetDir(agentId, home = os.homedir()) {
  const def = AGENT_MAP.get(agentId);
  if (!def) throw new Error(`Unsupported agent '${agentId}'. Supported: ${AGENT_DEFS.map((a) => a.id).join(", ")}, auto, all`);
  return path.join(home, ...def.skillDir);
}

export function detectAgents(home = os.homedir()) {
  return AGENT_DEFS.filter((def) => fs.existsSync(path.join(home, ...def.detectDir))).map((def) => def.id);
}

export function resolveAgentSelection(spec = "auto", home = os.homedir()) {
  const raw = String(spec || "auto").trim().toLowerCase();
  if (!raw || raw === "auto") {
    return { mode: "auto", agents: detectAgents(home) };
  }
  if (raw === "all") {
    return { mode: "all", agents: AGENT_DEFS.map((a) => a.id) };
  }
  const parsed = [...new Set(raw.split(",").map((s) => s.trim()).filter(Boolean))];
  for (const id of parsed) {
    if (!AGENT_MAP.has(id)) {
      throw new Error(`Unsupported agent '${id}'. Supported: ${AGENT_DEFS.map((a) => a.id).join(", ")}, auto, all`);
    }
  }
  return { mode: "explicit", agents: parsed };
}

export function planSetup({ agents = "auto", home = os.homedir(), sourceRoot = DEFAULT_ROOT, link = false, force = false } = {}) {
  const selection = Array.isArray(agents) ? { mode: "explicit", agents } : resolveAgentSelection(agents, home);
  const actions = selection.agents.map((id) => {
    const dest = getAgentTargetDir(id, home);
    const exists = fs.existsSync(dest);
    if (exists && !force) {
      return { agent: id, label: AGENT_MAP.get(id).label, dest, action: "skip-exists", method: link ? "symlink" : "copy" };
    }
    return {
      agent: id,
      label: AGENT_MAP.get(id).label,
      dest,
      action: exists ? (link ? "relink" : "update") : (link ? "link" : "install"),
      method: link ? "symlink" : "copy",
      sourceRoot,
    };
  });
  return { mode: selection.mode, home, sourceRoot, actions };
}

function copySkillBundle(sourceRoot, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const file of COPY_FILES) {
    const src = path.join(sourceRoot, file);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(dest, file));
  }
  for (const dir of COPY_DIRS) {
    const src = path.join(sourceRoot, dir);
    if (!fs.existsSync(src)) continue;
    const dst = path.join(dest, dir);
    fs.rmSync(dst, { recursive: true, force: true });
    fs.cpSync(src, dst, { recursive: true });
  }
}

export function dependencyGuidance(checks = [], platform = process.platform) {
  const missing = new Set(checks.filter((c) => c.required && !c.ok).map((c) => c.name));
  const hints = [];
  if (missing.has("ffmpeg") || missing.has("ffprobe")) {
    if (platform === "darwin") hints.push("FFmpeg missing -> brew install ffmpeg  (or run ./scripts/setup.sh)");
    else if (platform === "win32") hints.push("FFmpeg missing -> winget install Gyan.FFmpeg  (or choco install ffmpeg -y)");
    else hints.push("FFmpeg missing -> sudo apt-get install -y ffmpeg  (or run ./scripts/setup.sh)");
  }
  if (missing.has("chrome")) {
    hints.push("Chrome/Chromium missing -> npx playwright-core install chromium  (or install Google Chrome)");
  }
  if (missing.has("playwright-core")) {
    hints.push("playwright-core missing -> run 'npm ci --omit=dev' inside the installed skill folder");
  }
  return hints;
}

export function applySetupPlan(plan, { dryRun = false, installDeps = true } = {}) {
  const results = [];
  for (const item of plan.actions) {
    if (item.action === "skip-exists") {
      results.push({ ...item, status: "skipped", note: "already exists (pass --force to overwrite)" });
      continue;
    }
    if (dryRun) {
      results.push({ ...item, status: "dry-run" });
      continue;
    }
    fs.mkdirSync(path.dirname(item.dest), { recursive: true });
    if (item.method === "symlink") {
      fs.rmSync(item.dest, { recursive: true, force: true });
      fs.symlinkSync(item.sourceRoot, item.dest, process.platform === "win32" ? "junction" : "dir");
      results.push({ ...item, status: item.action === "relink" ? "relinked" : "linked" });
      continue;
    }
    if (item.action === "update") {
      fs.rmSync(item.dest, { recursive: true, force: true });
    }
    copySkillBundle(item.sourceRoot, item.dest);
    let depsStatus = "skipped";
    if (installDeps) {
      const npmBin = process.platform === "win32" ? "npm.cmd" : "npm";
      try {
        execFileSync(npmBin, ["ci", "--omit=dev", "--no-audit", "--no-fund"], { cwd: item.dest, stdio: "ignore" });
        depsStatus = "installed";
      } catch {
        depsStatus = "failed";
      }
    }
    results.push({
      ...item,
      status: item.action === "update" ? "updated" : "installed",
      deps: depsStatus,
    });
  }
  return results;
}

export const FIRST_PROMPT =
  "Use SameButWow to render examples/focus into a 16:9 MP4 and run QC before delivering it.";

export function formatSetupReport({ plan, results, dryRun = false, checks = null, platform = process.platform }) {
  const lines = [];
  lines.push(`SameButWow setup (${dryRun ? "dry-run" : "apply"})`);
  if (results.length === 0) {
    lines.push("No supported agent directories detected under " + plan.home + ".");
    lines.push("Pass --agents all or --agents claude,codex,cursor,windsurf,gemini to install explicitly.");
    for (const def of AGENT_DEFS) {
      lines.push(`  - ${def.id}: ${path.join(plan.home, ...def.skillDir)}`);
    }
    return lines.join("\n");
  }
  for (const r of results) {
    const depNote = r.deps ? ` (deps: ${r.deps})` : "";
    const extra = r.note ? ` — ${r.note}` : "";
    lines.push(`[${r.status}] ${r.agent} -> ${r.dest}${depNote}${extra}`);
  }
  if (!dryRun && checks) {
    const hints = dependencyGuidance(checks, platform);
    if (hints.length) {
      lines.push("", "Next dependency steps:");
      for (const h of hints) lines.push(`  - ${h}`);
    } else {
      lines.push("", "Doctor: required rendering dependencies are ready.");
    }
    lines.push("", "First prompt to try:", `  "${FIRST_PROMPT}"`);
  }
  return lines.join("\n");
}
