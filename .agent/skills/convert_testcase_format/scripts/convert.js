const fs = require('fs');

function parseCSV(text) {
    const lines = [];
    let row = [""];
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        let c = text[i];
        let next = text[i+1];
        if (c === '"') {
            if (inQuotes && next === '"') {
                row[row.length - 1] += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (c === ',' && !inQuotes) {
            row.push('');
        } else if ((c === '\r' || c === '\n') && !inQuotes) {
            if (c === '\r' && next === '\n') { i++; }
            lines.push(row);
            row = [""];
        } else {
            row[row.length - 1] += c;
        }
    }
    if (row.length > 1 || row[0] !== '') {
        lines.push(row);
    }
    if (inQuotes) throw new Error('Ô CSV thiếu dấu nháy kết thúc');
    return lines;
}

function stringifyCSV(rows) {
    return rows.map(row => {
        return row.map(cell => {
            if (cell === null || cell === undefined) return '';
            let val = String(cell);
            if (val.includes(',') || val.includes('"') || val.includes('\n') || val.includes('\r')) {
                return '"' + val.replace(/"/g, '""') + '"';
            }
            return val;
        }).join(',');
    }).join('\n');
}

function splitNumberedItems(text) {
    if (!text) return [];
    const regex = /(?:^|\r?\n)\s*(\d+)\.\s+/g;
    const items = [];
    let match;
    const matches = [];
    
    while ((match = regex.exec(text)) !== null) {
        matches.push({
            index: match.index,
            length: match[0].length,
            num: parseInt(match[1], 10)
        });
    }
    
    if (matches.length === 0) {
        return [text.trim()];
    }
    
    for (let i = 0; i < matches.length; i++) {
        const start = matches[i].index + matches[i].length;
        const end = (i + 1 < matches.length) ? matches[i + 1].index : text.length;
        const content = text.slice(start, end).trim();
        items.push(content);
    }
    return items;
}

const args = process.argv.slice(2);
if (args.length < 2 || args.length > 3 || (args.length === 3 && args[2] !== '--keep-id')) {
    console.error('Usage: node convert.js <inputFile> <outputFile> [--keep-id]');
    process.exit(1);
}

const [inputFile, outputFile] = args;
const keepId = args.includes('--keep-id');

if (!fs.existsSync(inputFile)) {
    console.error(`File not found: ${inputFile}`);
    process.exit(1);
}

const content = fs.readFileSync(inputFile, 'utf-8');
const parsed = parseCSV(content);

if (parsed.length === 0) {
    console.error('CSV file is empty.');
    process.exit(1);
}

const headers = parsed[0].map(h => h.trim().replace(/^"|"$/g, ''));
console.log('Headers found:', headers);

const idIdx = headers.indexOf('TC ID');
if (keepId && idIdx === -1) throw new Error('Cần cột TC ID để giữ mã khi chuyển đổi.');
const scenarioIdx = headers.findIndex(h => h === 'Test Scenario' || h === 'Test Title' || h === 'Title');
const preCondIdx = headers.findIndex(h => h === 'Pre-Condition' || h === 'Pre-conditions' || h === 'Precondition');
const stepsIdx = headers.findIndex(h => h === 'Test Steps' || h === 'Steps' || h === 'Test Step');
const testDataIdx = headers.findIndex(h => h === 'Test Data' || h === 'Data');
const expectedIdx = headers.findIndex(h => h === 'Expected Result' || h === 'Expected Results' || h === 'Expected');

if (scenarioIdx === -1 || preCondIdx === -1 || stepsIdx === -1 || expectedIdx === -1) {
    console.error('Required columns (Test Scenario, Pre-Condition, Test Steps, Expected Result) not found in source CSV.');
    process.exit(1);
}

const targetHeaders = [
    'case_id', 'module_id', 'case_code', 'case_name', 'case_is_approved', 'case_approved_by_id',
    'case_description', 'case_pre_conditions', 'case_need_automation', 'case_is_automated',
    'case_is_api', 'case_risk_level', 'case_ordering', 'case_qa_id', 'case_dev_id', 'collection_id',
    'step_action', 'step_input_data', 'step_expected_result', 'step_sort'
];

const outputRows = [targetHeaders];
const seen = new Set();

for (let i = 1; i < parsed.length; i++) {
    const row = parsed[i];
    if (row.every(cell => !cell.trim())) continue;
    if (row.length !== headers.length) throw new Error('Sai số cột ở bản ghi ' + i);
    if (keepId && !row[idIdx].trim()) throw new Error('Thiếu TC ID ở bản ghi ' + i);

    const testScenario = row[scenarioIdx] || '';
    const preCondition = row[preCondIdx] || '';
    const testSteps = row[stepsIdx] || '';
    const testData = testDataIdx !== -1 ? (row[testDataIdx] || '') : '';
    const expectedResult = row[expectedIdx] || '';

    if (![testScenario, testSteps, expectedResult].every(field => field.trim())) {
        throw new Error('Thiếu tên, bước hoặc expected ở bản ghi ' + i);
    }
    if (keepId) {
        const id = row[idIdx].trim();
        if (id === '%' || seen.has(id)) throw new Error('TC ID không hợp lệ hoặc trùng ở bản ghi ' + i);
        seen.add(id);
    }

    let steps = splitNumberedItems(testSteps);
    let expected = splitNumberedItems(expectedResult);

    // If expected result or steps is not numbered (length <= 1), do not split. Keep them grouped.
    if (expected.length <= 1 || steps.length !== expected.length) {
        steps = [testSteps];
        expected = [expectedResult];
    }

    const numSteps = Math.max(steps.length, expected.length);

    for (let stepIdx = 0; stepIdx < numSteps; stepIdx++) {
        const targetRow = Array(20).fill('');

        // Only populate case-level details on the first step row of this test case
        if (stepIdx === 0) {
            if (keepId) targetRow[2] = row[idIdx];
            targetRow[3] = testScenario; // case_name
            targetRow[6] = testScenario; // case_description
            targetRow[7] = preCondition; // case_pre_conditions
            targetRow[17] = testData;     // step_input_data
        }

        targetRow[16] = steps[stepIdx] || ''; // step_action
        
        if (expected.length === 1) {
            targetRow[18] = stepIdx === 0 ? expected[0] : '';
        } else {
            targetRow[18] = expected[stepIdx] || ''; // step_expected_result
        }

        targetRow[19] = ''; // step_sort

        outputRows.push(targetRow);
    }
}

if (outputRows.length === 1) throw new Error('Không có case để chuyển đổi');
fs.writeFileSync(outputFile, stringifyCSV(outputRows), { encoding: 'utf-8', flag: 'wx' });
console.log(`Successfully converted and split ${outputRows.length - 1} step rows from ${parsed.length - 1} cases to ${outputFile}`);
