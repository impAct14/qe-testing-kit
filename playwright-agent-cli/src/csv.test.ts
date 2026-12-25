import { test, after } from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, writeFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { fileURLToPath } from "node:url"
import { parseTestCasesCsv } from "./csv-parser.js"
import { rollupStatus, writeReport } from "./toml-reporter.js"

const temp = mkdtempSync(join(tmpdir(), "qe-csv-"))
after(() => rmSync(temp, {recursive:true, force:true}))
const root = fileURLToPath(new URL("../../", import.meta.url))
let next = 0
function parse(raw:string) {
  const file = join(temp, ++next + ".csv")
  writeFileSync(file, raw)
  return parseTestCasesCsv(file)
}
const hub = "case_id,case_code,case_name,step_action,step_input_data,step_expected_result,step_sort\n"
const standard = "TC ID,Test Title,Test Steps,Expected Result\n"

test("đọc file TestHub Divider trong repo", async () => {
  const cases = await parseTestCasesCsv(join(root, "test_cases/testcases_block_divider.csv"))
  assert.equal(cases.length, 8)
  assert.equal(cases[0].id, "TC_01")
})

test("TestHub gộp bước, giữ nguyên số thập phân và ưu tiên mã rõ ràng", async () => {
  const cases = await parse(hub + '1,TC-A,"A, B",Mở trang,,,1\n,,,2. Kiểm tra,99,,2\n,,,,,Xong,3\n,,,,,,50\n2,%,C,1.25 USD,,OK,1\n,%,D,Nhấn,,OK,1')
  assert.deepEqual(cases.map(c => c.id), ["TC-A","2","TC_03"])
  assert.deepEqual(cases[0].steps, ["Mở trang","Kiểm tra"])
  assert.equal(cases[0].expectedResult,"Xong")
  assert.equal(cases[0].testData,"99")
  assert.equal(cases[1].steps[0],"1.25 USD")
})

test("CSV cũ có BOM, tên thay thế, dấu nháy và bước nhiều dòng", async () => {
  const [tc] = await parse('\uFEFF' + standard + 'X,"Mã ""mới""","1. Gửi\r\n2. Đọc",Thành công')
  assert.equal(tc.scenario,'Mã "mới"')
  assert.deepEqual(tc.steps,["Gửi","Đọc"])
})

test("chặn CSV rỗng, thiếu dữ liệu, header lạ, bước mồ côi hoặc trùng ID", async () => {
  for (const input of ["", standard, hub + ",,,,,,50", "X,Y\n1,2", standard+"a,A,B,", standard+"a,A,,C",
    standard+"a,A,B,C\na,D,E,F", hub+",,,b,,ok,", hub+"1,,A,B,,C,\n2,,,B,,C,"]) {
    await assert.rejects(parse(input))
  }
})

test("không thể ghi PASS nếu không có case hoặc có SKIP", () => {
  const skipped = [{ id:"A", scenario:"A", result:"SKIP" as const, note:"blocked" }]
  assert.equal(rollupStatus([]), "FAIL")
  assert.equal(rollupStatus(skipped), "FAIL")
  assert.equal(rollupStatus([{...skipped[0],result:"PASS"}]), "PASS")
  for (const test_cases of [[], skipped]) {
    assert.throws(() => writeReport({ block_name:"demo", timestamp:new Date().toISOString(), status:"PASS", test_cases },temp))
  }
})
