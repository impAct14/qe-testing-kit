const fs = require('fs');
const path = require('path');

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

const dirPath = path.join(__dirname, '..', '..', '..', '..', 'test_cases');
if (!fs.existsSync(dirPath)) {
    console.error(`Directory not found: ${dirPath}`);
    process.exit(1);
}

const files = fs.readdirSync(dirPath);
let successCount = 0;
let skipCount = 0;

console.log(`Scanning directory: ${dirPath}`);

const targetHeaders = [
    'case_id', 'module_id', 'case_code', 'case_name', 'case_is_approved', 'case_approved_by_id',
    'case_description', 'case_pre_conditions', 'case_need_automation', 'case_is_automated',
    'case_is_api', 'case_risk_level', 'case_ordering', 'case_qa_id', 'case_dev_id', 'collection_id',
    'step_action', 'step_input_data', 'step_expected_result', 'step_sort'
];

files.forEach(file => {
    if (path.extname(file).toLowerCase() !== '.csv') return;
    if (file === 'exported-cases-full.csv') return;
    if (file === 'testcases_block_account_testhub.csv') return; // Skip our already converted test file

    const filePath = path.join(dirPath, file);
    try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = parseCSV(content);

        if (parsed.length === 0) {
            console.log(`Skipped (empty): ${file}`);
            skipCount++;
            return;
        }

        const headers = parsed[0].map(h => h.trim().replace(/^"|"$/g, ''));
        const scenarioIdx = headers.findIndex(h => h === 'Test Scenario' || h === 'Test Title' || h === 'Title');
        const preCondIdx = headers.findIndex(h => h === 'Pre-Condition' || h === 'Pre-conditions' || h === 'Precondition');
        const stepsIdx = headers.findIndex(h => h === 'Test Steps' || h === 'Steps' || h === 'Test Step');
        const testDataIdx = headers.findIndex(h => h === 'Test Data' || h === 'Data');
        const expectedIdx = headers.findIndex(h => h === 'Expected Result' || h === 'Expected Results' || h === 'Expected');

        // Check if the file is already in the new format
        if (headers.includes('case_name') && headers.includes('step_action')) {
            console.log(`Skipped (already in new format): ${file}`);
            skipCount++;
            return;
        }

        if (scenarioIdx === -1 || stepsIdx === -1) {
            console.log(`Skipped (missing 'Test Scenario' or 'Test Steps'): ${file}`);
            skipCount++;
            return;
        }

        const outputRows = [targetHeaders];

        for (let i = 1; i < parsed.length; i++) {
            const row = parsed[i];
            if (row.length < headers.length) continue;

            const testScenario = row[scenarioIdx] || '';
            const preCondition = preCondIdx !== -1 ? (row[preCondIdx] || '') : '';
            const testSteps = row[stepsIdx] || '';
            const testData = testDataIdx !== -1 ? (row[testDataIdx] || '') : '';
            const expectedResult = expectedIdx !== -1 ? (row[expectedIdx] || '') : '';

            if (!testScenario && !preCondition && !testSteps && !expectedResult) {
                continue;
            }

            let steps = splitNumberedItems(testSteps);
            let expected = splitNumberedItems(expectedResult);

            if (expected.length <= 1 || steps.length <= 1) {
                steps = [testSteps];
                expected = [expectedResult];
            }

            const numSteps = Math.max(steps.length, expected.length);

            for (let stepIdx = 0; stepIdx < numSteps; stepIdx++) {
                const targetRow = Array(20).fill('');

                if (stepIdx === 0) {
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

                targetRow[19] = ''; // step_sort (left empty)

                outputRows.push(targetRow);
            }
        }

        fs.writeFileSync(filePath, stringifyCSV(outputRows), 'utf-8');
        console.log(`Converted: ${file} (${parsed.length - 1} cases -> ${outputRows.length - 1} step rows)`);
        successCount++;

    } catch (err) {
        console.error(`Error processing file ${file}:`, err);
        skipCount++;
    }
});

console.log(`\nBatch conversion completed. Converted: ${successCount}, Skipped: ${skipCount}`);
