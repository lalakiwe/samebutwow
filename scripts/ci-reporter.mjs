// Preserve Node's TAP diagnostics and exit status. Summarize structured events
// instead of parsing console output, which differs between Node versions.
import { appendFileSync } from "node:fs";
import { tap } from "node:test/reporters";

export default async function* report(source) {
  const results = [];
  async function* observe() {
    for await (const event of source) {
      const { type, data } = event;
      if (type === "test:pass" || type === "test:fail") {
        const status = data.skip ? "skip" : data.todo ? "todo" : type === "test:pass" ? "pass" : "fail";
        results.push({ name: data.name, ms: data.details.duration_ms, status });
      }
      yield event;
    }
  }

  yield* tap(observe());
  if (!process.env.GITHUB_STEP_SUMMARY) return;
  const counts = ["pass", "fail", "skip", "todo"].map((status) =>
    `${results.filter((r) => r.status === status).length} ${status}`);
  results.sort((a, b) => b.ms - a.ms);
  const rows = results.map(({ name, ms, status }) =>
    `| ${(ms / 1000).toFixed(2)} | ${status} | ${name.replaceAll("|", "\\|").replaceAll("\n", " ")} |`);
  const table = "| Seconds | Result | Test |\n| ---: | --- | --- |";
  const summary = [
    `### ${process.env.RUNNER_OS || process.platform} · ${process.env.npm_lifecycle_event || "E2E"}`,
    counts.join(" · "), "Durations overlap across test files. Queue and setup time are excluded.",
    "#### Slowest tests", table, ...rows.slice(0, 10),
  ];
  if (rows.length > 10) {
    summary.push("<details><summary>Remaining tests</summary>", table, ...rows.slice(10), "</details>");
  }
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary.map((line) =>
    line.startsWith("|") ? line + "\n" : "\n" + line + "\n\n").join(""));
}
