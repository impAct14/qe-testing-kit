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
    .map((s) => s.replace(/^\s*\d+\.\s+/, "").trim())
    .filter((s) => s.length > 0);
}

type Row = Record<string, string>

function parseRows(rows: Row[]): TestCase[] {
  const first = rows[0]
  if (!first) throw new Error("CSV không có test case")
  const hub = ["case_name", "step_action", "step_expected_result"].every(k => k in first)
  const standard = ["TC ID", "Test Steps", "Expected Result"].every(k => k in first)
    && ("Test Scenario" in first || "Test Title" in first)
  if (hub === standard) throw new Error("Header CSV không xác định hoặc lẫn hai định dạng")

  const cases: TestCase[] = []
  const ids = new Set<string>()
  for (const [index, row] of rows.entries()) {
    const title = hub ? row.case_name : row["Test Scenario"] || row["Test Title"]
    const steps = splitSteps(hub ? row.step_action : row["Test Steps"])
    const expected = hub ? row.step_expected_result : row["Expected Result"]
    const location = "Bản ghi " + (index + 1)
    // Bản xuất cũ đôi khi chỉ có step_sort trên một dòng phân cách.
    if (hub && Object.entries(row).every(([k, v]) => k === "step_sort" || !v)) continue
    if (hub && !title) {
      const parent = cases.at(-1)
      if (!parent || row.case_id || row.case_code || (!steps.length && !expected && !row.step_input_data)) {
        throw new Error(location + " là bước không có case cha rõ ràng")
      }
      parent.steps.push(...steps)
      // Một số file cũ chỉ mô tả kết quả ở bước cuối.
      if (expected) parent.expectedResult = [parent.expectedResult, expected].filter(Boolean).join("\n")
      if (row.step_input_data) parent.testData = [parent.testData, row.step_input_data].filter(Boolean).join("\n")
      continue
    }
    // Một số bản xuất TestHub dùng % làm mã giữ chỗ cho tất cả case.
    const code = row.case_code === "%" ? "" : row.case_code
    const id = hub
      ? code || row.case_id || "TC_" + String(cases.length + 1).padStart(2, "0")
      : row["TC ID"]
    if (!id || !title) throw new Error(location + " thiếu ID hoặc tên case")
    if (ids.has(id)) throw new Error("TC ID trùng: " + id)
    ids.add(id)
    cases.push({
      id, scenario: title, steps, expectedResult: expected,
      module: (hub ? row.module_id : row.Module) ?? "",
      riskLevel: (hub ? row.case_risk_level : row["Risk Level"]) ?? "",
      preCondition: (hub ? row.case_pre_conditions : row["Pre-Condition"]) ?? "",
      testData: (hub ? row.step_input_data : row["Test Data"]) ?? "",
      priority: hub ? "" : row.Priority ?? "",
    })
  }
  if (!cases.length) throw new Error("CSV không có test case")
  for (const tc of cases) {
    if (!tc.steps.length) throw new Error(tc.id + " thiếu bước thực hiện")
    if (!tc.expectedResult) throw new Error(tc.id + " thiếu kết quả mong đợi")
  }
  return cases
}

export async function parseTestCasesCsv(filePath: string): Promise<TestCase[]> {
  const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "")
  const rows: Row[] = []
  const stream = parseString<Row, Row>(raw, { headers: true, ignoreEmpty: true, trim: true })
  for await (const row of stream) rows.push(row)
  return parseRows(rows)
}
