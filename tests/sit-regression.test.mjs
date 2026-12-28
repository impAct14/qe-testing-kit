import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { analyze, render } from '../.agents/skills/sit-regression/scripts/report.mjs'

const file = path => fileURLToPath(new URL('../.agents/skills/' + path, import.meta.url))
const load = path => JSON.parse(readFileSync(file(path), 'utf8'))
const planPath = 'istqb-td-tc/examples/coupon.json'
const beforePath = 'sit-regression/examples/before.json'
const afterPath = 'sit-regression/examples/after.json'
const plan = load(planPath)
const before = load(beforePath)
const after = load(afterPath)
const green = plan.cases.map(({id}) => ({id, attempts:['PASS']}))

test('9 TC dù có 15 liên kết, nhóm triệu chứng và tách SKIP khỏi thiếu kết quả', () => {
  const run = analyze(plan, before)
  assert.deepEqual(run.counts, {PASS:4, FAIL:3, SKIP:1, NO_RESULT:1})
  assert.deepEqual(run.recovered, ['TC-07'])
  assert.deepEqual(run.groups.get('SETUP'), ['TC-02','TC-03'])
  assert.equal(run.groups.has('TIMEOUT'), false)
  assert.deepEqual(run.rows.get('TC-02').requirements, ['REQ-01','REQ-02'])
  assert.equal(run.ok, false)
})

test('0 kết quả hoặc thiếu 1 TC đều không đạt, đủ 9 TC sạch mới đạt', () => {
  assert.equal(analyze(plan, []).counts.NO_RESULT, 9)
  assert.equal(analyze(plan, []).ok, false)
  assert.equal(analyze(plan, green.slice(1)).ok, false)
  assert.equal(analyze(plan, green).ok, true)
  assert.equal(analyze(plan, [{id:'TC-01', attempts:['SKIP']}, ...green.slice(1)]).ok, false)
})

test('giữ PASS của runner khi retry nhưng yêu cầu xem lại độ ổn định', () => {
  const run = analyze(plan, [{id:'TC-01',attempts:['FAIL','FAIL','PASS']}, ...green.slice(1)])
  assert.equal(run.counts.PASS, 9)
  assert.equal(run.ok, false)
  assert.deepEqual(run.recovered, ['TC-01'])
})

test('từ chối mã lạ, trùng, chuỗi retry sai và dữ liệu ngoài hợp đồng', () => {
  for (const attempts of [[], ['OK'], ['PASS','FAIL'], ['FAIL','SKIP'], ['FAIL','FAIL','FAIL','PASS']]) {
    assert.throws(() => analyze(plan, [{id:'TC-01', attempts}]), /attempts/)
  }
  assert.throws(() => analyze(plan, [green[0],green[0]]), /trùng/)
  assert.throws(() => analyze(plan, [{id:'TC-X',attempts:['PASS']}]), /phạm vi/)
  assert.throws(() => analyze(plan, [{...green[0], rawLog:'demo'}]), /trường/)
  assert.throws(() => analyze(plan, [{...green[0], signal:'OTHER'}]), /signal/)
  assert.throws(() => analyze(plan, [{...before[1], signal:'invalid'}]), /signal/)
  assert.throws(() => analyze({...plan, cases:[]}, []))
})

test('so theo ID khi đảo thứ tự và chỉ rõ lỗi mới, lỗi còn lại và case phục hồi', () => {
  const report = render(plan, [...after].reverse(), before)
  assert.match(report, /Mới FAIL từ PASS.*TC-06/)
  assert.match(report, /Vẫn FAIL.*TC-05/)
  assert.match(report, /Từ FAIL sang PASS.*TC-02, TC-03/)
  assert.match(report, /TC-09 .*NO_RESULT .*PASS/)
  assert.equal(report, readFileSync(file('sit-regression/examples/report.md'), 'utf8').replaceAll('\r\n','\n'))
})

test('CLI trả mã 1 khi cần xem lại, mã 2 khi đầu vào sai', () => {
  const cli = (...paths) => spawnSync(process.execPath, [file('sit-regression/scripts/report.mjs'), ...paths.map(file)], {encoding:'utf8'})
  const run = cli(planPath, afterPath, beforePath)
  assert.equal(run.status, 1)
  assert.equal(run.stdout, render(plan, after, before))
  assert.equal(cli(planPath, planPath).status, 2)
  assert.equal(cli().status, 2)
})

test('lượt chỉ có SKIP không chứng minh đã sửa lỗi ở lượt trước', () => {
  const skipped = green.map(({id}) => ({id, attempts:['SKIP']}))
  const run = analyze(plan, skipped)
  assert.equal(run.ok, false)
  assert.equal(run.counts.SKIP, 9)
  assert.match(render(plan, skipped, before), /Từ FAIL sang PASS — Không có/)
})

test('chỉ thiếu bằng chứng không phải SKIP và không tự gán nguyên nhân', () => {
  const run = analyze(plan, [{id:'TC-01', attempts:['FAIL']}])
  assert.equal(run.counts.NO_RESULT, 8)
  assert.equal(run.counts.SKIP, 0)
  assert.deepEqual(run.groups.get('UNKNOWN'), ['TC-01'])
})
