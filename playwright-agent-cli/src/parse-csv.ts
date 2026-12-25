import { parseTestCasesCsv } from "./csv-parser.js"

const file = process.argv[2]
if (!file) throw new Error("Cách dùng: npm run parse-csv -- <file.csv>")
console.log(JSON.stringify(await parseTestCasesCsv(file), null, 2))
