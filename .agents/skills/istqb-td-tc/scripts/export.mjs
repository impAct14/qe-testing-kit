// Xuất thiết kế và truy vết từ dữ liệu đã được người viết test xác định.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const levels = ['Low', 'Medium', 'High']
const techniques = ['EP', 'BVA2', 'BVA3', 'DT', 'STATE', 'ERROR', 'CHECKLIST', 'ATDD']

function check(ok, message) {
  if (!ok) throw new Error(message)
}

function text(value, field) {
  check(typeof value === 'string' && value.trim() && !/^(TBD|TODO|\?+)$/i.test(value.trim()),
    'Thiếu nội dung cụ thể cho ' + field)
  return value.trim()
}

function list(value, field, empty = false) {
  check(Array.isArray(value) && (empty || value.length), 'Danh sách không hợp lệ: ' + field)
  return value
}

function index(entries, field, empty = false) {
  const ids = new Map()
  for (const entry of list(entries, field, empty)) {
    const id = entry?.id
    check(typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(id), 'ID không hợp lệ: ' + field)
    check(!ids.has(id), 'ID trùng: ' + id)
    ids.set(id, entry)
  }
  return ids
}

function csv(rows) {
  return rows.map(row => row.map(v => '"' + String(v).replaceAll('"', '""') + '"').join(',')).join('\n') + '\n'
}

const numbered = (steps, field) => steps.map((step, i) =>
  (i + 1) + '. ' + text(step?.[field], field)).join('\n')

export function build(plan, { tdOnly = false, allowGaps = false } = {}) {
  const module = text(plan?.module, 'module')
  const basis = text(plan.basis, 'basis')
  const requirements = index(plan.requirements, 'requirements')
  const designs = index(plan.designs, 'designs', true)
  const items = new Map()
  const byRequirement = new Map()
  const td = [['Basis', 'REQ ID', 'Source', 'Rule', 'TD ID', 'Condition', 'Technique', 'Risk Level', 'Rationale', 'Item ID', 'Focus', 'Expected']]
  const tc = [['TC ID', 'Module', 'Risk Level', 'Test Scenario', 'Pre-Condition', 'Test Steps', 'Test Data', 'Expected Result', 'Priority']]
  const trace = [['REQ ID', 'TD ID', 'Item ID', 'TC ID', 'Status', 'Question']]
  const counts = new Map()

  for (const req of requirements.values()) {
    text(req.source, req.id + '.source')
    text(req.text, req.id + '.text')
    if (req.question !== undefined) text(req.question, req.id + '.question')
    byRequirement.set(req.id, [])
  }
  for (const d of designs.values()) {
    const req = requirements.get(d.requirement)
    check(req && !req.question, d.id + ' tham chiếu yêu cầu thiếu hoặc chưa rõ: ' + d.requirement)
    check(techniques.includes(d.technique), 'Kỹ thuật không hợp lệ: ' + d.id)
    check(levels.includes(d.risk), 'Mức rủi ro không hợp lệ: ' + d.id)
    const condition = text(d.condition, d.id + '.condition')
    const rationale = text(d.rationale, d.id + '.rationale')
    for (const item of index(d.items, d.id + '.items').values()) {
      check(!items.has(item.id), 'ID trùng: ' + item.id)
      const entry = { design: d, id: item.id, cases: [] }
      items.set(item.id, entry)
      byRequirement.get(req.id).push(entry)
      td.push([basis, req.id, req.source, req.text, d.id, condition, d.technique, d.risk,
        rationale, item.id, text(item.focus, item.id + '.focus'), text(item.expected, item.id + '.expected')])
    }
  }
  if (!tdOnly) {
    for (const c of index(plan.cases, 'cases', allowGaps).values()) {
      const refs = list(c.items, c.id + '.items')
      check(new Set(refs).size === refs.length, c.id + ' lặp liên kết tới cùng item')
      let risk = 0
      for (const ref of refs) {
        const item = items.get(ref)
        check(item, c.id + ' tham chiếu item không tồn tại: ' + ref)
        item.cases.push(c.id)
        risk = Math.max(risk, levels.indexOf(item.design.risk))
      }
      check([...levels, 'Critical'].includes(c.priority), 'Ưu tiên không hợp lệ: ' + c.id)
      const steps = list(c.steps, c.id + '.steps')
      tc.push([c.id, module, levels[risk], text(c.scenario, c.id + '.scenario'),
        text(c.precondition, c.id + '.precondition'), numbered(steps, 'action'),
        text(c.data, c.id + '.data'), numbered(steps, 'expected'), c.priority])
    }
  }

  const gaps = []
  for (const req of requirements.values()) {
    const rows = byRequirement.get(req.id)
    if (!rows.length) {
      trace.push([req.id, '', '', '', req.question ? 'OPEN' : 'GAP', req.question || ''])
      gaps.push(req.id)
    }
    for (const item of rows) {
      const d = item.design
      const counter = counts.get(d.technique) || { mapped: 0, total: 0 }
      counter.total++
      if (item.cases.length) counter.mapped++
      counts.set(d.technique, counter)
      if (item.cases.length) {
        for (const id of item.cases) trace.push([req.id, d.id, item.id, id, 'MAPPED', ''])
      } else {
        trace.push([req.id, d.id, item.id, '', tdOnly ? 'DESIGNED' : 'GAP', ''])
        if (!tdOnly) gaps.push(item.id)
      }
    }
  }
  check(tdOnly || allowGaps || !gaps.length, 'Thiếu liên kết hoặc còn câu hỏi: ' + gaps.join(', '))
  const summary = [
    '# ' + (tdOnly ? 'Thiết kế chờ review' : gaps.length ? 'Bản nháp còn thiếu liên kết' : 'Truy vết thiết kế'),
    '', 'Yêu cầu: ' + requirements.size + ' | TD: ' + designs.size + ' | Item: ' + items.size +
      (tdOnly ? '' : ' | TC: ' + (tc.length - 1)), '',
    'Chỉ tính liên kết đã thiết kế. Chưa thực thi test hoặc xác nhận tính đúng đắn của expected.', '',
    '| Kỹ thuật | Item có TC | Tổng item đã xác định |', '|---|---:|---:|',
    ...Array.from(counts, ([name, c]) => '| ' + name + ' | ' + (tdOnly ? '—' : c.mapped) + ' | ' + c.total + ' |'),
    '', 'Cần xử lý: ' + (gaps.join(', ') || 'không có khoảng trống trong các liên kết đã khai báo.'), '',
  ]
  const result = { 'td.csv': csv(td), 'rtm.csv': csv(trace), 'coverage.md': summary.join('\n') }
  if (!tdOnly && tc.length > 1) result['tc.csv'] = csv(tc)
  return result
}

function main(args) {
  const [input, output, ...flags] = args
  check(input && output && !output.startsWith('--') && flags.every(f => ['--td-only', '--allow-gaps'].includes(f)),
    'node export.mjs <plan.json> <thư-mục-mới> [--td-only | --allow-gaps]')
  check(new Set(flags).size <= 1, 'Chỉ chọn một chế độ xuất')
  const files = build(JSON.parse(readFileSync(input, 'utf8').replace(/^\uFEFF/, '')), {
    tdOnly: flags.includes('--td-only'), allowGaps: flags.includes('--allow-gaps'),
  })
  // Mỗi lần xuất dùng thư mục riêng để tránh lẫn TC của phiên bản trước.
  const destination = resolve(output)
  mkdirSync(resolve(destination, '..'), { recursive: true })
  mkdirSync(destination)
  for (const [name, data] of Object.entries(files)) {
    writeFileSync(resolve(destination, name), data, { flag: 'wx' })
  }
  console.log(files['coverage.md'])
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { main(process.argv.slice(2)) }
  catch (error) { console.error(error.message); process.exitCode = 1 }
}
