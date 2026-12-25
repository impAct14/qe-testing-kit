// Không sửa file nguồn. Dùng chung converter với luồng một file.
const { mkdirSync, readdirSync, readFileSync } = require('node:fs')
const { execFileSync } = require('node:child_process')
const { resolve, join, dirname } = require('node:path')

const [source, target, flag, ...extra] = process.argv.slice(2)
if (!source || !target || target.startsWith('--') || (flag && flag !== '--keep-id') || extra.length) {
    throw new Error('node batch_convert.js <thư-mục-nguồn> <thư-mục-mới> [--keep-id]')
}
const files = readdirSync(source, { withFileTypes: true })
    .filter(f => f.isFile() && f.name.toLowerCase().endsWith('.csv'))
    .map(f => f.name).sort()
if (!files.length) throw new Error('Không có CSV trong thư mục nguồn')

const out = resolve(target)
mkdirSync(dirname(out), { recursive: true })
mkdirSync(out)
let converted = 0
for (const file of files) {
    const input = join(source, file)
    const header = readFileSync(input, 'utf8').split(/\r?\n/, 1)[0].replace(/["\uFEFF]/g, '').split(',').map(s => s.trim())
    if (header.includes('case_name') || header.includes('Item ID')) {
        console.log('Bỏ qua TestHub, TD hoặc RTM:', file)
        continue
    }
    try {
        execFileSync(process.execPath, [
            join(__dirname, 'convert.js'), input, join(out, file), ...(flag ? [flag] : []),
        ], { stdio: 'inherit' })
        converted++
    } catch {
        console.error('Chuyển đổi thất bại:', file)
        process.exitCode = 1
    }
}
console.log('Đã chuyển đổi', converted, 'file')
if (!converted) process.exitCode = 1
