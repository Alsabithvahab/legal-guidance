const fs = require('fs');
const path = require('path');

const files = [
    'bns_data.json',
    'bnss_data.json',
    'bsa_data.json',
    'consumer_protection_data.json',
    'it_act_data.json'
];

files.forEach(filename => {
    const filePath = path.join(__dirname, 'src', 'data', filename);
    if (!fs.existsSync(filePath)) return;

    let data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    data = data.map(item => {
        let text = item.Description;

        // 1. Strip everything before the actual act content
        const loginHeader = 'Login : Advocate | Client';
        const loginIndex = text.indexOf(loginHeader);
        if (loginIndex !== -1) {
            text = text.substring(loginIndex + loginHeader.length);
        }

        // 2. Remove any remaining gtag/analytics/script snippets
        text = text.replace(/window\.dataLayer\s*=\s*[\s\S]*?dataLayer\.push\(arguments\);\s*\}\s*\);/g, '');
        text = text.replace(/\}?\s?gtag\([\s\S]*?\);?/g, '');
        text = text.replace(/var _gaq = [\s\S]*?\(function\(\) \{[\s\S]*?\}\)\(\);/g, '');

        // 3. Remove common Footers/Nav
        const footers = [
            /Back Index Next/g,
            /Client Area \| Advocate Area \| Blogs \| About Us \| User Agreement \| Privacy Policy \| Advertise \| Media Coverage \| Contact Us \| Site Map/g,
            /Powered by Neosys Inc/g,
            /Information provided on advocatekhoj\.com is solely available at your request for informational purposes only and should not be interpreted as soliciting or advertisement/g,
            /Follow @SCJudgments/g
        ];

        footers.forEach(f => text = text.replace(f, ''));

        // 4. Clean up leading characters like ''
        text = text.replace(/^[\s.]+/, '');

        return { ...item, Description: text.trim() };
    });

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    console.log(`Cleaned ${filename}`);
});
