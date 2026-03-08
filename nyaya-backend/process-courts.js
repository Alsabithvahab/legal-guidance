const fs = require('fs');
const path = require('path');

const csvPath = path.join(__dirname, 'src', 'data', 'indian_courts.csv');
const outputPath = path.join(__dirname, 'src', 'data', 'indian_courts.json');

function parseCSV(content) {
    const lines = content.split('\n');
    const result = [];
    const headers = lines[0].split(',');

    for (let i = 1; i < lines.length; i++) {
        if (!lines[i]) continue;
        const currentLine = lines[i].split(',');
        const obj = {};
        for (let j = 0; j < headers.length; j++) {
            obj[headers[j].trim()] = currentLine[j] ? currentLine[j].trim() : '';
        }
        result.push(obj);
    }
    return result;
}

try {
    console.log('Reading Indian Courts CSV...');
    const content = fs.readFileSync(csvPath, 'utf8');
    const data = parseCSV(content);

    console.log(`Parsed ${data.length} courts.`);

    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
    console.log(`Successfully wrote Court data to ${outputPath}`);

} catch (err) {
    console.error('Error processing Court CSV:', err);
    process.exit(1);
}
