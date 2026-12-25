import { readdirSync } from "node:fs"
import { join, resolve } from "node:path"
import { parseTestCasesCsv } from "./csv-parser.js"

const directory = resolve(process.argv[2] ?? "../test_cases")
const files = readdirSync(directory, {withFileTypes:true})
  .filter(f => f.isFile() && f.name.toLowerCase().endsWith(".csv"))
  .map(f => f.name).sort()
if (!files.length) throw new Error("Không tìm thấy CSV trong thư mục đã chọn")
let ok = 0
let count = 0
for (const file of files) {
  try {
    const cases = await parseTestCasesCsv(join(directory, file))
    count += cases.length
    ok++
  } catch (error) {
    console.error(file, error instanceof Error ? error.message.split("\n")[0] : "Lỗi đọc CSV")
  }
}
console.log(ok + "/" + files.length + " file hợp lệ, " + count + " TC đọc được từ các file này")
if (ok !== files.length) process.exitCode = 1
