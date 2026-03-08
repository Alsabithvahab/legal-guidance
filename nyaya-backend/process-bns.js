const fs = require('fs');
const path = require('path');

const csvPath = path.join(__dirname, 'src', 'data', 'bns_sections.csv');
const outputPath = path.join(__dirname, 'src', 'data', 'bns_data.json');

function parseCSV(content) {
    const lines = [];
    let currentLine = [];
    let currentField = '';
    let inQuotes = false;

    // Helper to add clean field
    const addField = () => {
        currentLine.push(currentField.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
        currentField = '';
    };

    for (let i = 0; i < content.length; i++) {
        const char = content[i];
        const nextChar = content[i + 1];

        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                // Escaped quote
                currentField += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
                currentField += char;
            }
        } else if (char === ',' && !inQuotes) {
            addField();
        } else if ((char === '\r' || char === '\n') && !inQuotes) {
            addField();
            if (currentLine.length > 0 && currentLine.some(f => f !== '')) {
                lines.push(currentLine);
            }
            currentLine = [];
            // Skip next \n if we're at \r\n
            if (char === '\r' && nextChar === '\n') i++;
        } else {
            currentField += char;
        }
    }

    // Final field/line
    if (currentField || currentLine.length > 0) {
        addField();
        lines.push(currentLine);
    }

    return lines;
}

try {
    console.log('Reading BNS CSV...');
    const content = fs.readFileSync(csvPath, 'utf8');
    const rows = parseCSV(content);

    if (rows.length < 2) {
        throw new Error('CSV seems empty or invalid');
    }

    const headers = rows[0].map(h => h.trim().replace(/^Section _name$/, 'Section_name'));
    const data = rows.slice(1).map(row => {
        const obj = {};
        headers.forEach((header, index) => {
            obj[header] = row[index] || '';
        });
        return obj;
    });

    console.log(`Parsed ${data.length} BNS sections.`);

    // Create indexing keywords for faster searching
    const processedData = data.map(item => {
        const keywords = [
            item.Section_name.toLowerCase(),
            item.Chapter_name.toLowerCase(),
            item.Chapter_subtype.toLowerCase()
        ].join(' ');

        return {
            ...item,
            search_keywords: keywords
        };
    });

    fs.writeFileSync(outputPath, JSON.stringify(processedData, null, 2));
    console.log(`Successfully wrote BNS data to ${outputPath}`);

} catch (err) {
    console.error('Error processing BNS CSV:', err);
    process.exit(1);
}
