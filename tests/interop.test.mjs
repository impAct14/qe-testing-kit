import { test, after } from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { fileURLToPath } from "node:url"
import { execFileSync } from "node:child_process"
import { parseTestCasesCsv } from "../playwright-agent-cli/src/csv-parser.ts"

const temp = mkdtempSync(join(tmpdir(), "qe-csv-"))
after(() => rmSync(temp, {recursive:true, force:true}))
const root = fileURLToPath(new URL("../", import.meta.url))

test("TC mẫu → TestHub 20 cột → parser giữ 9 ID, dữ liệu, hành động và expected", async () => {
  const input = join(root, ".agents/skills/istqb-td-tc/examples/output/tc.csv")
  const output = join(temp,"hub.csv")
  const converter = join(root,".agent/skills/convert_testcase_format/scripts/convert.js")
  const convert = () => execFileSync(process.execPath,[converter,input,output,"--keep-id"],{stdio:"pipe"})
  convert()
  assert.throws(convert, /EEXIST/)
  assert.equal(readFileSync(output,"utf8").split("\n")[0].split(",").length,20)
  const standardCases = await parseTestCasesCsv(input)
  const hubCases = await parseTestCasesCsv(output)
  assert.equal(hubCases.length,9)
  const comparable = ({id, scenario, preCondition, steps, testData, expectedResult}) =>
    ({id,scenario,preCondition,steps,testData,expected:expectedResult.replace(/^\d+\. /gm,"")})
  assert.deepEqual(hubCases.map(comparable),standardCases.map(comparable))
})

test("chuyển theo lô chỉ xuất TC, giữ nguyên nguồn và từ chối ghi đè", async () => {
  const source = join(root, ".agents/skills/istqb-td-tc/examples/output")
  const original = readFileSync(join(source, "tc.csv"))
  const out = join(temp, "converted")
  const batch = join(root, ".agent/skills/convert_testcase_format/scripts/batch_convert.js")
  const run = () => execFileSync(process.execPath,[batch,source,out,"--keep-id"],{stdio:"pipe"})
  run()
  assert.deepEqual(readdirSync(out),["tc.csv"])
  assert.equal((await parseTestCasesCsv(join(out,"tc.csv"))).length,9)
  assert.deepEqual(readFileSync(join(source, "tc.csv")), original)
  assert.throws(run, /EEXIST/)
})
