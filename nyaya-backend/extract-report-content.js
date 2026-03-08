const axios = require('axios');
const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');

const INDEX_FILE = path.join(__dirname, 'src', 'data', 'law_reports_index.json');
const SUMMARY_FILE = path.join(__dirname, 'src', 'data', 'law_reports_summaries.json');

async function extractRecentReports() {
    try {
        const index = JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8'));

        // Get top 10 most recent reports (sorted by report_number descending)
        const recentReports = index
            .filter(r => /^\d+$/.test(r.report_number))
            .sort((a, b) => parseInt(b.report_number) - parseInt(a.report_number))
            .slice(0, 5);

        console.log(`Extracting content from ${recentReports.length} recent reports...`);

        const summaries = [];

        for (const report of recentReports) {
            console.log(`Downloading Report No ${report.report_number}: ${report.title}`);
            try {
                const response = await axios.get(report.pdf_link, { responseType: 'arraybuffer' });
                const data = await pdf(response.data);

                // Extract clean text (first 5000 characters for "training" context)
                const cleanText = data.text
                    .replace(/\s+/g, ' ')
                    .substring(0, 10000); // Take a good chunk for context

                summaries.push({
                    report_number: report.report_number,
                    title: report.title,
                    content_sample: cleanText,
                    pdf_link: report.pdf_link
                });

                console.log(`Extracted ${cleanText.length} characters from Report ${report.report_number}`);
            } catch (err) {
                console.error(`Failed to process Report ${report.report_number}:`, err.message);
            }
        }

        fs.writeFileSync(SUMMARY_FILE, JSON.stringify(summaries, null, 2));
        console.log(`Successfully saved ${summaries.length} summaries to ${SUMMARY_FILE}`);

    } catch (err) {
        console.error('Extraction error:', err);
    }
}

extractRecentReports();
