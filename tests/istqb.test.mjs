import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from '../.agents/skills/istqb-td-tc/scripts/export.mjs'

const root = fileURLToPath(new URL('../.agents/skills/istqb-td-tc/', import.meta.url))
const input = join(root, 'examples/coupon.json')
const example = () => JSON.parse(readFileSync(input, 'utf8'))

test('Coupon tái tạo đúng 4 file, 15 liên kết chỉ tính 13 item', () => {
  const plan = example()
  const files = build(plan)
  assert.equal(Object.keys(files).length, 4)
  for (const [name, data] of Object.entries(files)) {
    assert.equal(data, readFileSync(join(root, 'examples/output', name), 'utf8').replaceAll('\r\n', '\n'))
  }
  assert.match(files['coverage.md'], /Item: 13 \| TC: 9/)
  assert.match(files['coverage.md'], /DT \| 4 \| 4/)
  const rows = files['rtm.csv'].trim().split('\n').slice(1)
  assert.equal(rows.length, 15)
  for (const tc of plan.cases) {
    for (const id of tc.items) {
      const design = plan.designs.find(d => d.items.some(item => item.id === id))
      assert.ok(rows.includes([design.requirement, design.id, id, tc.id, 'MAPPED', ''].map(v => JSON.stringify(v)).join(',')))
    }
  }
})

test('TD riêng không đòi TC và không sinh kết quả chạy', () => {
  const plan = example()
  delete plan.cases
  const files = build(plan, { tdOnly: true })
  assert.equal(files['tc.csv'], undefined)
  assert.equal(files['rtm.csv'].match(/DESIGNED/g).length, 13)
  assert.doesNotMatch(files['rtm.csv'], /MAPPED|PASS|FAIL/)
})

test('bản nháp phân biệt item thiếu TC, REQ thiếu TD và câu hỏi mở', () => {
  const plan = example()
  plan.cases.pop()
  plan.requirements.push({id:'R4', source:'§4', text:'Giới hạn theo ngày', question:'Tính theo múi giờ nào?'})
  plan.requirements.push({id:'R5', source:'§5', text:'Chỉ áp dụng một mã'})
  assert.throws(() => build(plan), /S-RELEASED, R4, R5/)
  const files = build(plan, { allowGaps: true })
  assert.match(files['rtm.csv'], /"S-RELEASED","","GAP"/)
  assert.match(files['rtm.csv'], /"R4",.*"OPEN"/)
  assert.match(files['rtm.csv'], /"R5",.*"GAP"/)
  assert.match(files['coverage.md'], /STATE \| 1 \| 2/)
})

test('không cho dùng liên kết sai, mã trùng hay expected chưa rõ, kể cả bản nháp', () => {
  for (const [edit, error] of [
    [p => p.cases.push(p.cases[0]), /ID trùng/],
    [p => p.designs[0].items.push(p.designs[1].items[0]), /ID trùng/],
    [p => p.cases[0].items.push('ghost'), /không tồn tại/],
    [p => p.cases[0].items.push(p.cases[0].items[0]), /lặp liên kết/],
    [p => { p.cases[0].steps[0].expected = 'TBD' }, /expected/],
    [p => { p.designs[0].requirement = 'missing' }, /tham chiếu/],
    [p => { p.requirements[0].question = 'Cần xác nhận?' }, /chưa rõ/],
    [p => { p.designs[0].technique = 'Guess' }, /Kỹ thuật/],
  ]) {
    const plan = example()
    edit(plan)
    assert.throws(() => build(plan, { allowGaps: true }), error)
  }
})

test('xuất TD từ CLI từ chối ghi đè thư mục có sẵn', t => {
  const temp = mkdtempSync(join(tmpdir(), 'qe-td-'))
  t.after(() => rmSync(temp, { recursive:true, force:true }))
  const run = () => execFileSync(process.execPath, [join(root, 'scripts/export.mjs'), input, join(temp,'td'), '--td-only'], {stdio:'pipe'})
  run()
  assert.throws(run, /EEXIST/)
})
