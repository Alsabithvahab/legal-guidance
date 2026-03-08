const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const BNSS_BASE = 'https://www.advocatekhoj.com/library/bareacts/bharatiyanagarik2023/';
const BSA_BASE = 'https://www.advocatekhoj.com/library/bareacts/bharatiyaaakshya2023/';
const CP_BASE = 'https://www.advocatekhoj.com/library/bareacts/consumerprotection2019/';
const IT_BASE = 'https://www.advocatekhoj.com/library/bareacts/informationtechnology/';

async function scrapeSection(url) {
    try {
        const { data } = await axios.get(url, { timeout: 10000 });
        const $ = cheerio.load(data);

        // Corrected selectors for AdvocateKhoj statutory layout
        const sectionName = $('font[color="#000080"]').first().text().trim() ||
            $('h4').first().text().trim() ||
            `Section ${url.split('/').pop().split('.')[0]}`;

        let text = $('font[size="2"]').map((i, el) => $(el).text()).get().join(' ').trim();

        if (text.length < 100 || text.includes("Powered by")) {
            text = $('table[width="100%"] td[valign="top"]').first().text().trim();
        }

        if (text.length < 100) {
            text = $('body').text().trim();
        }

        // --- NEW: Robust Text Cleaning ---
        // 1. Remove everything before and including the Login header
        const loginHeaderIndex = text.indexOf('Login : Advocate | Client');
        if (loginHeaderIndex !== -1) {
            text = text.substring(loginHeaderIndex + 'Login : Advocate | Client'.length);
        }

        // 2. Remove script blocks and iframes
        text = text.replace(/\}?\s?gtag\([\s\S]*?\);?/g, '');
        text = text.replace(/var _gaq = [\s\S]*?\(function\(\) \{[\s\S]*?\}\)\(\);/g, '');
        text = text.replace(/<script[\s\S]*?<\/script>/gi, '');
        text = text.replace(/<iframe[\s\S]*?<\/iframe>/gi, '');
        text = text.replace(/!function\(d,s,id\)[\s\S]*?\(document, 'script', 'twitter-wjs'\);/g, '');
        text = text.replace(/\(function\(d, s, id\) \{[\s\S]*?\}\(document, 'script', 'facebook-jssdk'\)\);/g, '');

        // 3. Remove common Footers/Nav
        const footers = [
            /Back Index Next/g,
            /Client Area \| Advocate Area \| Blogs \| About Us \| User Agreement \| Privacy Policy \| Advertise \| Media Coverage \| Contact Us \| Site Map/g,
            /Powered by Neosys Inc/g,
            /Information provided on advocatekhoj\.com is solely available at your request for informational purposes only and should not be interpreted as soliciting or advertisement/g,
            /Follow @SCJudgments/g
        ];

        footers.forEach(f => text = text.replace(f, ''));

        // 4. Normalized whitespace
        text = text.replace(/\s+/g, ' ').trim();

        return { name: sectionName, description: text };
    } catch (error) {
        console.error(`Error scraping ${url}:`, error.message);
        return null;
    }
}

async function scrapeAct(name, baseUrl, totalSections) {
    const results = [];
    console.log(`Starting extraction for ${name}...`);

    for (let i = 1; i <= totalSections; i++) {
        const url = `${baseUrl}${i}.php`;
        console.log(`[${i}/${totalSections}] Scraping ${url}...`);

        const data = await scrapeSection(url);
        if (data && data.description) {
            results.push({
                Section: i.toString(),
                Section_name: data.name,
                Description: data.description,
                search_keywords: `${name.toLowerCase()} section ${i} ${data.name.toLowerCase()}`
            });
        }

        await new Promise(r => setTimeout(r, 400));
    }

    const outputPath = path.join(__dirname, 'src', 'data', `${name.toLowerCase()}_data.json`);
    fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
    console.log(`Saved ${results.length} sections to ${outputPath}`);
}

async function run() {
    await scrapeAct('BNSS', BNSS_BASE, 100);
    await scrapeAct('BSA', BSA_BASE, 100);
    await scrapeAct('Consumer_Protection', CP_BASE, 107);
    await scrapeAct('IT_Act', IT_BASE, 94);
}

run();
