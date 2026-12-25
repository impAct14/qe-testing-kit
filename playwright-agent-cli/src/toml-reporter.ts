import * as fs from "node:fs";
import * as path from "node:path";
import * as TOML from "@iarna/toml";

export type Result = "PASS" | "FAIL" | "SKIP";

export interface TestCaseResult {
  id: string;
  scenario: string;
  result: Result;
  note: string;
  /** Per-TC wall-clock duration in milliseconds. Optional — backward compatible. */
  duration_ms?: number;
  /** Number of self-fix attempts within this TC (0 = passed first try). Optional — backward compatible. */
  loop_iterations?: number;
}

export interface Report {
  block_name: string;
  timestamp: string;
  status: "PASS" | "FAIL";
  test_cases: TestCaseResult[];
  /** Session start timestamp (ISO 8601). Optional — backward compatible. */
  timestamp_start?: string;
  /** Session end timestamp (ISO 8601). Optional — backward compatible. */
  timestamp_end?: string;
  /** Total session wall-clock duration in milliseconds. Optional. */
  total_duration_ms?: number;
  /** AI client name, e.g. "Claude Code", "Antigravity". Optional. */
  ai_client?: string;
  /** AI model identifier, e.g. "claude-opus-4-7", "gemini-2.5-pro". Optional. */
  ai_model?: string;
  /** AI effort level, e.g. "xhigh", "high", "medium", "low". Optional. */
  ai_effort?: string;
  /** AI provider, e.g. "Anthropic", "Google". Optional. */
  ai_provider?: string;
  /** Path to action-log markdown file (relative to project root). Optional. */
  action_log?: string;
  /** Prompt tokens consumed for the run. Optional. */
  prompt_tokens?: number;
  /** Completion tokens emitted for the run. Optional. */
  completion_tokens?: number;
  /** Total tokens (prompt + completion). Optional. */
  total_tokens?: number;
}

function isoOffsetTimestamp(d: Date): string {
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  const offMin = -d.getTimezoneOffset();
  const sign = offMin >= 0 ? "+" : "-";
  const abs = Math.abs(offMin);
  const offH = pad(Math.floor(abs / 60));
  const offM = pad(abs % 60);
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` +
    `${sign}${offH}:${offM}`
  );
}

export function buildFileName(blockName: string, ts: Date): string {
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  const stamp =
    `${ts.getFullYear()}${pad(ts.getMonth() + 1)}${pad(ts.getDate())}` +
    `T${pad(ts.getHours())}${pad(ts.getMinutes())}${pad(ts.getSeconds())}`;
  return `${stamp}_execution_${blockName}.toml`;
}

/**
 * Build filename for single-TC run report.
 * Output: <YYYYMMDDTHHMMSS>_run_<tcId>_<aiShort>.toml
 */
export function buildRunFileName(
  tcId: string,
  aiShort: string,
  ts: Date,
): string {
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  const stamp =
    `${ts.getFullYear()}${pad(ts.getMonth() + 1)}${pad(ts.getDate())}` +
    `T${pad(ts.getHours())}${pad(ts.getMinutes())}${pad(ts.getSeconds())}`;
  return `${stamp}_run_${tcId}_${aiShort}.toml`;
}

/**
 * Build filename for per-run action-log markdown file.
 * Output: <YYYYMMDDTHHMMSS>_action_log_<tcId>_<aiShort>.md
 */
export function buildActionLogFileName(
  tcId: string,
  aiShort: string,
  ts: Date,
): string {
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  const stamp =
    `${ts.getFullYear()}${pad(ts.getMonth() + 1)}${pad(ts.getDate())}` +
    `T${pad(ts.getHours())}${pad(ts.getMinutes())}${pad(ts.getSeconds())}`;
  return `${stamp}_action_log_${tcId}_${aiShort}.md`;
}

export function writeReport(report: Report, outputDir: string): string {
  if (!report.test_cases.length || report.status !== rollupStatus(report.test_cases)) {
    throw new Error("Báo cáo rỗng hoặc trạng thái không khớp với kết quả test case")
  }
  fs.mkdirSync(outputDir, { recursive: true });
  const ts = new Date(report.timestamp);
  const file = path.join(outputDir, buildFileName(report.block_name, ts));

  const lines: string[] = [];
  const pushStr = (key: string, val: string | undefined): void => {
    if (typeof val === "string" && val.length > 0) {
      lines.push(`${key} = ${JSON.stringify(val)}`);
    }
  };
  const pushInt = (key: string, val: number | undefined): void => {
    if (typeof val === "number" && Number.isFinite(val)) {
      lines.push(`${key} = ${Math.round(val)}`);
    }
  };

  lines.push("[info]");
  lines.push(`block_name = ${JSON.stringify(report.block_name)}`);
  pushStr("timestamp_start", report.timestamp_start);
  pushStr("timestamp_end", report.timestamp_end);
  pushInt("total_duration_ms", report.total_duration_ms);
  lines.push(`timestamp = ${JSON.stringify(report.timestamp)}`);
  lines.push(`status = ${JSON.stringify(report.status)}`);
  pushStr("ai_client", report.ai_client);
  pushStr("ai_model", report.ai_model);
  pushStr("ai_effort", report.ai_effort);
  pushStr("ai_provider", report.ai_provider);
  pushStr("action_log", report.action_log);
  pushInt("prompt_tokens", report.prompt_tokens);
  pushInt("completion_tokens", report.completion_tokens);
  pushInt("total_tokens", report.total_tokens);
  for (const tc of report.test_cases) {
    lines.push("");
    lines.push("[[test_cases]]");
    lines.push(`id = ${JSON.stringify(tc.id)}`);
    lines.push(`scenario = ${JSON.stringify(tc.scenario)}`);
    lines.push(`result = ${JSON.stringify(tc.result)}`);
    lines.push(`note = ${JSON.stringify(tc.note)}`);
    if (typeof tc.duration_ms === "number" && Number.isFinite(tc.duration_ms)) {
      lines.push(`duration_ms = ${Math.round(tc.duration_ms)}`);
    }
    if (
      typeof tc.loop_iterations === "number" &&
      Number.isFinite(tc.loop_iterations)
    ) {
      lines.push(`loop_iterations = ${Math.round(tc.loop_iterations)}`);
    }
  }
  fs.writeFileSync(file, lines.join("\n") + "\n", "utf8");

  const parsed = TOML.parse(fs.readFileSync(file, "utf8"));
  if (
    typeof parsed !== "object" ||
    !parsed ||
    !("info" in parsed) ||
    !("test_cases" in parsed)
  ) {
    throw new Error("TOML report did not round-trip parse correctly.");
  }
  return file;
}

export function buildTimestamp(): string {
  return isoOffsetTimestamp(new Date());
}

export function rollupStatus(tcs: TestCaseResult[]): "PASS" | "FAIL" {
  return tcs.length > 0 && tcs.every((t) => t.result === "PASS") ? "PASS" : "FAIL";
}
