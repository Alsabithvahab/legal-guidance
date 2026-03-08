const axios = require('axios');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://lawcommissionofindia.nic.in';
const REPORTS_INDEX_URL = `${BASE_URL}/law-commission-reports/`;
const OUTPUT_FILE = path.join(__dirname, 'src', 'data', 'law_reports_index.json');

async function crawl() {
    try {
        console.log('Fetching main reports index...');
        const mainRes = await axios.get(REPORTS_INDEX_URL);
        const mainHtml = mainRes.data;

        // Find all commission sub-pages (e.g., report_first, report_twentysecond)
        // Pattern: <a href=".../report_xxx/">Click Here</a>
        const subPageRegex = /<a href="(https:\/\/lawcommissionofindia\.nic\.in\/report_[^"]+\/)">/g;
        let match;
        const commissionUrls = [];

        while ((match = subPageRegex.exec(mainHtml)) !== null) {
            commissionUrls.push(match[1]);
        }

        console.log(`Found ${commissionUrls.length} commission periods.`);

        const allReports = [];

        for (const url of commissionUrls) {
            console.log(`Scraping reports from: ${url}`);
            const res = await axios.get(url);
            const html = res.data;

            // Extract table rows (this assumes a relatively standard table structure)
            // Report tables usually have: No | Title | Date | Link
            // We'll look for <tr> nodes and extract metadata
            // Since we don't have cheerio, we'll look for PDF links and work backwards to find titles
            const rowMatches = html.match(/<tr>[\s\S]*?<\/tr>/g);
            if (rowMatches) {
                rowMatches.forEach(row => {
                    // Look for PDF link
                    const pdfMatch = row.match(/href="([^"]+\.pdf)"/);
                    if (pdfMatch) {
                        const pdfLink = pdfMatch[1];

                        // Extract Report Number and Title from the text in the row
                        // Strip tags and clean whitespace
                        const cleanText = row.replace(/<[^>]+>/g, '|').split('|').map(t => t.trim()).filter(t => t.length > 0);

                        // Heuristic: First number is likely Report No, longest string is Title
                        const reportNo = cleanText.find(t => /^\d+$/.test(t)) || "N/A";
                        const title = cleanText.find(t => t.length > 20) || "Untitled Law Report";
                        const date = cleanText.find(t => /(?:January|February|March|April|May|June|July|August|September|October|November|December|\d{4})/.test(t)) || "Unknown";

                        allReports.push({
                            report_number: reportNo,
                            title: title,
                            date: date,
                            pdf_link: pdfLink,
                            source_url: url
                        });
                    }
                });
            }
        }

        console.log(`Total reports indexed: ${allReports.length}`);

        // Export to JSON
        fs.writeFileSync(OUTPUT_FILE, JSON.stringify(allReports, null, 2));
        console.log(`Successfully saved report index to ${OUTPUT_FILE}`);

    } catch (err) {
        console.error('Crawler error:', err.message);
    }
}

crawl();
