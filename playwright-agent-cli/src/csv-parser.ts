import * as fs from "node:fs";
import { parseString } from "fast-csv";

export interface TestCase {
  id: string;
  module: string;
  riskLevel: string;
  scenario: string;
  preCondition: string;
  steps: string[];
  testData: string;
  expectedResult: string;
  priority: string;
}

function splitSteps(stepsRaw: string): string[] {
  return stepsRaw
    .split(/\r?\n/)
    .map((s) => s.replace(/^\s*\d+\.\s*/, "").trim())
    .filter((s) => s.length > 0);
}

export async function parseTestCasesCsv(filePath: string): Promise<TestCase[]> {
  const raw = fs.readFileSync(filePath, "utf8");
  return new Promise<TestCase[]>((resolve, reject) => {
    const rows: Record<string, string>[] = [];
    parseString(raw, { headers: true, ignoreEmpty: true, trim: true })
      .on("error", reject)
      .on("data", (row: Record<string, string>) => rows.push(row))
      .on("end", () => {
        const tcs: TestCase[] = rows.map((r) => ({
          id: r["TC ID"] ?? "",
          module: r["Module"] ?? "",
          riskLevel: r["Risk Level"] ?? "",
          scenario: r["Test Scenario"] ?? "",
          preCondition: r["Pre-Condition"] ?? "",
          steps: splitSteps(r["Test Steps"] ?? ""),
          testData: r["Test Data"] ?? "",
          expectedResult: r["Expected Result"] ?? "",
          priority: r["Priority"] ?? "",
        }));
        resolve(tcs.filter((t) => t.id));
      });
  });
}
