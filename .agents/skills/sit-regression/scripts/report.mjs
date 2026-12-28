// Chỉ đọc kế hoạch và các kết quả đã chuẩn hóa. Không gọi API hay runner.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from '../../istqb-td-tc/scripts/export.mjs'

const signals = ['SETUP', 'DATA', 'TIMEOUT', 'TRANSPORT', 'BUSINESS', 'OTHER']
const allowed = new Set(['id', 'attempts', 'signal'])

function validateRun(entry) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
      Object.keys(entry).some(k => !allowed.has(k))) {
    throw new Error('Kết quả có trường không hợp lệ. Chỉ dùng id, attempts, signal.')
  }
  const {attempts, signal} = entry
  if (!Array.isArray(attempts) || attempts.length < 1 || attempts.length > 3 ||
      !['PASS','FAIL','SKIP'].includes(attempts.at(-1)) ||
      attempts.slice(0,-1).some(s => s !== 'FAIL') ||
      (attempts.length > 1 && attempts.at(-1) === 'SKIP')) {
    throw new Error('attempts phải là 1–3 lần thử, chỉ thử lại sau FAIL và không đổi FAIL thành SKIP.')
  }
  if (signal !== undefined && (!signals.includes(signal) || !attempts.includes('FAIL'))) {
    throw new Error('signal không hợp lệ hoặc không có lần FAIL.')
  }
}

export function analyze(plan, results) {
  build(plan) // Dùng cùng quy tắc kiểm tra TD, TC và liên kết với bộ xuất CSV.
  if (!plan.cases.length || !Array.isArray(results)) throw new Error('Cần kế hoạch có TC và mảng kết quả.')
  const requirements = new Map()
  for (const design of plan.designs) {
    for (const item of design.items) requirements.set(item.id, design.requirement)
  }
  const rows = new Map(plan.cases.map(tc => [tc.id, {
    requirements: [...new Set(tc.items.map(item => requirements.get(item)))],
    status: 'NO_RESULT'
  }]))
  for (const entry of results) {
    validateRun(entry)
    const row = rows.get(entry.id)
    if (!row) throw new Error('Kết quả ngoài phạm vi kế hoạch.')
    if (row.status !== 'NO_RESULT') throw new Error('TC trùng trong kết quả: ' + entry.id)
    row.status = entry.attempts.at(-1)
    row.signal = entry.signal
    row.retried = entry.attempts.length > 1
  }

  const counts = {PASS:0, FAIL:0, SKIP:0, NO_RESULT:0}
  const recovered = []
  const groups = new Map()
  for (const [id, row] of rows) {
    counts[row.status]++
    if (row.status === 'PASS' && row.retried) recovered.push(id)
    if (row.status === 'FAIL') {
      const signal = row.signal ?? 'UNKNOWN'
      if (!groups.has(signal)) groups.set(signal, [])
      groups.get(signal).push(id)
    }
  }
  return {rows, counts, recovered, groups, ok:counts.PASS === rows.size && !recovered.length}
}

const list = ids => ids.join(', ') || 'Không có'
const label = row => row.status + (row.retried ? ' (retry)' : '')

function format(current, previous) {
  const {rows, counts, recovered, groups, ok} = current
  const lines = ['# Đối chiếu kết quả regression', '',
    '**' + (ok ? 'Đủ TC, tất cả PASS ngay lần đầu' : 'Cần xem lại') + '**', '',
    'Phạm vi ' + rows.size + ' TC · ' + Object.entries(counts).map(([k,v]) => k + ' ' + v).join(' · '),
    '', '- PASS sau retry (đã tính trong PASS) — ' + list(recovered)]
  if (previous) {
    const changed = (from, to) => list([...rows.keys()].filter(id =>
      previous.rows.get(id).status === from && rows.get(id).status === to))
    lines.push('- Mới FAIL từ PASS — ' + changed('PASS','FAIL'),
      '- Vẫn FAIL — ' + changed('FAIL','FAIL'),
      '- Từ FAIL sang PASS — ' + changed('FAIL','PASS'))
  }
  if (counts.NO_RESULT) lines.push('- Đối chiếu ID, tag và file kết quả trước khi kết luận case chưa chạy.')
  if (groups.size) {
    lines.push('', '## Triệu chứng của các TC còn FAIL', '')
    for (const [signal, ids] of groups) lines.push('- ' + signal + ' (' + ids.length + ') — ' + list(ids))
    lines.push('', 'Cùng triệu chứng chưa đủ để kết luận cùng nguyên nhân.')
  }
  lines.push('', '## Truy vết', '',
    '| TC | Yêu cầu |' + (previous ? ' Trước |' : '') + ' Hiện tại |',
    '|---|---|' + (previous ? '---|' : '') + '---|')
  for (const [id, row] of rows) {
    const before = previous ? ' ' + label(previous.rows.get(id)) + ' |' : ''
    lines.push('| ' + id + ' | ' + list(row.requirements) + ' |' + before + ' ' + label(row) + ' |')
  }
  return lines.join('\n') + '\n'
}

export function render(plan, results, baseline) {
  return format(analyze(plan, results), baseline === undefined ? undefined : analyze(plan, baseline))
}

function read(path) {
  const raw = readFileSync(path, 'utf8').replace(/^\uFEFF/, '')
  try { return JSON.parse(raw) } catch { throw new Error('JSON không hợp lệ.') }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const args = process.argv.slice(2)
    if (![2,3].includes(args.length)) throw new Error('Dùng node report.mjs plan.json current.json [before.json]')
    const plan = read(args[0])
    const current = analyze(plan, read(args[1]))
    const previous = args.length === 3 ? analyze(plan, read(args[2])) : undefined
    process.stdout.write(format(current, previous))
    process.exitCode = current.ok ? 0 : 1
  } catch (error) {
    console.error(error.message)
    process.exitCode = 2
  }
}
