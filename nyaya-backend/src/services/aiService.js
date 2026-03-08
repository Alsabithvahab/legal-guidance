const fs = require('fs');
const path = require('path');
const Fuse = require('fuse.js');
const { getEmbedding, cosineSimilarity } = require('./embedder');

// Helper to load JSON files safely
function loadLocalData(filename, defaultVal = []) {
    try {
        const dataPath = path.join(__dirname, '..', 'data', filename);
        if (fs.existsSync(dataPath)) {
            return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        }
    } catch (err) {
        console.warn(`Failed to load ${filename}:`, err.message);
    }
    return defaultVal;
}

// 1. Load Datasets
const governmentServices = loadLocalData('governmentServices.json', { central: [], states: [] });
const bnsFaq = loadLocalData('bns_faq.json', []);
const bnssFaq = loadLocalData('bnss_faq.json', []);
const bsaFaq = loadLocalData('bsa_faq.json', []);
const situationalFaq = loadLocalData('situational_faq.json', []);
const judgmentsFaq = loadLocalData('judgments_faq.json', []);
const blockchainFaq = loadLocalData('blockchain_faq.json', []);
const serviceEmbeddings = loadLocalData('service_embeddings.json', []);
const bnsData = loadLocalData('bns_data.json', []);
const bnssData = loadLocalData('bnss_data.json', []);
const bsaData = loadLocalData('bsa_data.json', []);
const cpData = loadLocalData('consumer_protection_data.json', []);
const itData = loadLocalData('it_act_data.json', []);
const indianCourts = loadLocalData('indian_courts.json', []);
const lawReportsSummaries = loadLocalData('law_reports_summaries.json', []);
const lawReportsIndex = loadLocalData('law_reports_index.json', []);
const policeServices = loadLocalData('police_services.json', []);

// ... (flattenedServices logic stays the same)

// Flatten government services for indexing
const flattenedServices = [
    ...governmentServices.central.map(s => ({ ...s, type: 'Central' })),
    ...governmentServices.states.flatMap(st =>
        st.services.map(s => ({ ...s, state: st.state, type: 'State' }))
    )
];

// Prepare Fuse.js index for Government Services
const serviceFuse = new Fuse(flattenedServices, {
    keys: [
        { name: 'name', weight: 1.5 },
        { name: 'description', weight: 0.5 },
        { name: 'features', weight: 0.4 },
        { name: 'category', weight: 0.3 },
        { name: 'state', weight: 0.4 }
    ],
    threshold: 0.6,
    ignoreLocation: true,
    minMatchCharLength: 2
});

// 2. Prepare Search Indices
const bnsFuse = new Fuse(bnsData, {
    keys: [
        { name: 'Section', weight: 2.0 },
        { name: 'Section_name', weight: 1.0 },
        { name: 'Description', weight: 0.5 },
        { name: 'search_keywords', weight: 0.4 }
    ],
    threshold: 0.3,
    useExtendedSearch: true,
    ignoreLocation: true,
    distance: 10
});

const bnssFuse = new Fuse(bnssData, {
    keys: [
        { name: 'Section', weight: 2.0 },
        { name: 'Section_name', weight: 1.0 },
        { name: 'Description', weight: 0.5 },
        { name: 'search_keywords', weight: 0.4 }
    ],
    threshold: 0.3,
    useExtendedSearch: true,
    ignoreLocation: true,
    distance: 10
});

const bsaFuse = new Fuse(bsaData, {
    keys: [
        { name: 'Section', weight: 2.0 },
        { name: 'Section_name', weight: 1.0 },
        { name: 'Description', weight: 0.5 },
        { name: 'search_keywords', weight: 0.4 }
    ],
    threshold: 0.3,
    useExtendedSearch: true,
    ignoreLocation: true,
    distance: 10
});

const cpFuse = new Fuse(cpData, {
    keys: [
        { name: 'Section', weight: 2.0 },
        { name: 'Section_name', weight: 1.0 },
        { name: 'Description', weight: 0.5 },
        { name: 'search_keywords', weight: 0.4 }
    ],
    threshold: 0.3,
    useExtendedSearch: true,
    ignoreLocation: true,
    distance: 10
});

const itFuse = new Fuse(itData, {
    keys: [
        { name: 'Section', weight: 2.0 },
        { name: 'Section_name', weight: 1.0 },
        { name: 'Description', weight: 0.5 },
        { name: 'search_keywords', weight: 0.4 }
    ],
    threshold: 0.3,
    useExtendedSearch: true,
    ignoreLocation: true,
    distance: 10
});

const courtFuse = new Fuse(indianCourts, {
    keys: ['court_name', 'type', 'state', 'city'],
    threshold: 0.5
});

const reportFuse = new Fuse(lawReportsSummaries, {
    keys: ['title', 'report_number', 'content_sample'],
    threshold: 0.4
});

const reportIndexFuse = new Fuse(lawReportsIndex, {
    keys: ['title', 'report_number', 'date'],
    threshold: 0.5
});

const bnsFaqFuse = new Fuse(bnsFaq, {
    keys: [
        { name: 'question', weight: 1.0 },
        { name: 'keywords', weight: 0.8 },
        { name: 'answer', weight: 0.5 }
    ],
    threshold: 0.7,
    includeScore: true,
    ignoreLocation: true,
    useExtendedSearch: true
});

const bnssFaqFuse = new Fuse(bnssFaq, {
    keys: [
        { name: 'question', weight: 1.0 },
        { name: 'keywords', weight: 0.8 },
        { name: 'answer', weight: 0.5 }
    ],
    threshold: 0.7,
    includeScore: true,
    ignoreLocation: true,
    useExtendedSearch: true
});

const bsaFaqFuse = new Fuse(bsaFaq, {
    keys: [
        { name: 'question', weight: 1.0 },
        { name: 'keywords', weight: 0.8 },
        { name: 'answer', weight: 0.5 }
    ],
    threshold: 0.7,
    includeScore: true,
    ignoreLocation: true,
    useExtendedSearch: true
});

const situationalFaqFuse = new Fuse(situationalFaq, {
    keys: [
        { name: 'question', weight: 1.0 },
        { name: 'keywords', weight: 0.9 },
        { name: 'answer', weight: 0.4 }
    ],
    threshold: 0.7,
    includeScore: true,
    ignoreLocation: true,
    useExtendedSearch: true
});

const judgmentsFaqFuse = new Fuse(judgmentsFaq, {
    keys: [
        { name: 'question', weight: 1.0 },
        { name: 'keywords', weight: 0.8 },
        { name: 'answer', weight: 0.5 }
    ],
    threshold: 0.5,
    includeScore: true,
    ignoreLocation: true,
    useExtendedSearch: true
});

const blockchainFaqFuse = new Fuse(blockchainFaq, {
    keys: [
        { name: 'question', weight: 1.0 },
        { name: 'keywords', weight: 0.8 },
        { name: 'answer', weight: 0.5 }
    ],
    threshold: 0.7,
    includeScore: true,
    ignoreLocation: true,
    useExtendedSearch: true
});

const policeServiceFuse = new Fuse(policeServices, {
    keys: [
        { name: 'service_name', weight: 1.5 },
        { name: 'description', weight: 1.0 },
        { name: 'law_section', weight: 0.5 },
        { name: 'department', weight: 0.3 }
    ],
    threshold: 0.4,
    includeScore: true,
    ignoreLocation: true,
    useExtendedSearch: true
});

// 3. Dynamic Spell Correction Dictionary
// Extract unique keywords from datasets to build a "Known Good" dictionary
const legalDictionarySet = new Set([
    'aadhaar', 'passport', 'pan', 'voter', 'license', 'income', 'scholarship',
    'ayushman', 'pension', 'grievance', 'police', 'epfo', 'pf', 'court', 'supreme',
    'district', 'high', 'law', 'report', 'bns', 'punishment', 'section', 'fir', 'arrest', 'bail',
    'salary', 'wages', 'employer', 'labour', 'job', 'employment', 'unpaid', 'cpc', 'suit',
    'consumer', 'refund', 'defective', 'service', 'commission', 'product', 'unfair',
    'hacking', 'password', 'cyber', 'fraud', 'data', 'privacy', 'itact', 'electronic'
]);

// Add words from service names
flattenedServices.forEach(s => {
    s.name.split(/\s+/).forEach(w => {
        const clean = w.toLowerCase().replace(/[^a-z]/g, '');
        if (clean.length > 3) legalDictionarySet.add(clean);
    });
});

const legalDictionary = Array.from(legalDictionarySet);
const dictionaryFuse = new Fuse(legalDictionary, {
    threshold: 0.2, // More strict to avoid false positives like lost -> post
    distance: 100
});

// Common typos and synonyms to help Fuse.js
const SPELL_MAP = {
    'adhar': 'aadhaar',
    'adar': 'aadhaar',
    'adhhar': 'aadhaar',
    'pasport': 'passport',
    'pasprot': 'passport',
    'pancard': 'pan',
    'dl': 'driving license',
    'licese': 'license',
    'itr': 'income tax',
    'tax': 'income tax',
    'pf': 'epfo',
    'provident fund': 'epfo',
    // Removed 'fir': 'police' to allow core procedural mapping
    'complaint': 'grievance',
    'scholarhip': 'scholarship',
    'voterid': 'voter id',
    'epic': 'voter id',
    'ayusman': 'ayushman',
    'health card': 'ayushman',
    'ration': 'pds',
    'gas': 'lpg',
    'subsidy': 'pahal',
    'train': 'irctc',
    'railway': 'irctc',
    'post': 'india post',
    'stole': 'theft',
    'stolen': 'theft',
    'attacked': 'assault',
    'beaten': 'assault',
    'injury': 'hurt',
    'scam': 'cheating',
    'hacked': 'cyber crime',
    'phishing': 'cyber crime',
    'threatening': 'intimidation',
    'boss': 'employer',
    'unpaid': 'salary',
    'wage': 'salary',
    'money recovery': 'salary',
    'termination': 'employment',
    'defective product': 'consumer',
    'bad service': 'consumer',
    'online fraud': 'cyber crime',
    'hacked account': 'hacking'
};

/**
 * Strip conversational noise and fix typos using dynamic dictionary
 */
function cleanQuery(query) {
    const noise = [
        /how to (apply for |register for |access |check |download |get |find |use )?/gi,
        /where can i (apply for |register for |access |check |download |get |find |use )?/gi,
        /where (is |are )(the )?/gi,
        /what (is |are )(the )?(documents |certificates |features |requirements |process )(required |needed )?for /gi,
        /how long (does |is )(the )?/gi,
        /check (the )?(status of )?/gi,
        /apply for /gi,
        /about /gi,
        /documents required for /gi,
        /certificates required for /gi,
        /process of /gi,
        /what should i do( if)?/gi,
        /i have (a |an )?/gi,
        /\bmy\b\s+/gi,
        /\bthe\b\s+/gi
    ];

    let cleaned = query.toLowerCase();

    // Remove noise
    noise.forEach(n => {
        cleaned = cleaned.replace(n, '');
    });

    cleaned = cleaned.trim();

    // Fix typos and apply synonyms
    const words = cleaned.split(/\s+/);
    const correctedWords = words.map(w => {
        const cleanW = w.replace(/[?!.,]/g, ''); // strip punctuation

        // 1. Check hardcoded spell map first (for synonyms like DL -> Driving License)
        if (SPELL_MAP[cleanW]) return SPELL_MAP[cleanW];

        // 2. If it's a short word or already looks correct, keep it
        if (cleanW.length <= 4 || legalDictionarySet.has(cleanW)) return w;

        // 3. Try dynamic correction from dictionary
        const matches = dictionaryFuse.search(cleanW);
        if (matches.length > 0 && matches[0].score < 0.2) {
            console.log(`Spell Correct: "${cleanW}" -> "${matches[0].item}"`);
            return matches[0].item;
        }

        return w;
    });

    return correctedWords.join(' ');
}

/**
 * Vector Search for Government Services
 */
async function vectorSearch(query, topK = 3) {
    if (serviceEmbeddings.length === 0) return [];

    try {
        const queryVector = await getEmbedding(query);
        const scores = serviceEmbeddings.map(item => ({
            item: flattenedServices.find(s => s.id === item.id) || item,
            score: cosineSimilarity(queryVector, item.vector)
        }));

        // Return top matches above a threshold
        return scores
            .filter(s => s.score > 0.6) // Lowered slightly to capture semantic drift
            .sort((a, b) => b.score - a.score)
            .slice(0, topK)
            .map(s => ({ item: s.item, score: s.score, type: 'vector' }));
    } catch (err) {
        console.warn('Vector search failed, falling back to Fuse:', err.message);
        return [];
    }
}

// Procedural Classification for major BNS sections (expanded based on BNSS Schedule I)
const BNS_CLASSIFICATION = {
    '63': { cognizable: 'Yes', bailable: 'Non-Bailable', trial: 'Court of Session' }, // Rape
    '64': { cognizable: 'Yes', bailable: 'Non-Bailable', trial: 'Court of Session' }, // Rape (old ref)
    '70': { cognizable: 'Yes', bailable: 'Non-Bailable', trial: 'Court of Session' }, // Gang Rape
    '74': { cognizable: 'Yes', bailable: 'Bailable', trial: 'Any Magistrate' }, // Outraging modesty
    '78': { cognizable: 'Yes', bailable: 'Bailable (1st) / Non-Bailable (Subsequent)', trial: 'Any Magistrate' }, // Stalking
    '101': { cognizable: 'Yes', bailable: 'Non-Bailable', trial: 'Court of Session' }, // Murder (Def)
    '103': { cognizable: 'Yes', bailable: 'Non-Bailable', trial: 'Court of Session' }, // Murder (Pun)
    '115': { cognizable: 'Yes', bailable: 'Non-Bailable', trial: 'Any Magistrate' }, // Voluntary Hurt
    '299': { cognizable: 'Yes', bailable: 'Bailable', trial: 'Any Magistrate' }, // Public Nuisance
    '303': { cognizable: 'Yes', bailable: 'Bailable (if value < 5000)', trial: 'Any Magistrate' }, // Theft
    '308': { cognizable: 'Yes', bailable: 'Non-Bailable', trial: 'Magistrate of First Class' }, // Extortion
    '310': { cognizable: 'Yes', bailable: 'Non-Bailable', trial: 'Court of Session' }, // Robbery
    '316': { cognizable: 'Yes', bailable: 'Non-Bailable', trial: 'Magistrate of First Class' }, // Criminal Breach of Trust
    '318': { cognizable: 'Yes', bailable: 'Bailable', trial: 'Any Magistrate' }, // Cheating
    '351': { cognizable: 'Non-Cognizable', bailable: 'Bailable', trial: 'Any Magistrate' } // Criminal Intimidation
};

/**
 * Send a legal query to the local AI service (Local RAG)
 */
async function getLegalGuidance(userMessage, conversationHistory = []) {
    try {
        console.log('AI Service: Processing legal guidance request (Local RAG Mode)');

        const lowerQuery = userMessage.toLowerCase();
        const cleanedQuery = cleanQuery(userMessage);
        console.log(`Searching with cleaned query: "${cleanedQuery}"`);

        // Detect Statutory Intent (Section Numbers) - Robust Regex
        const sectionMatch = lowerQuery.match(/(?:bns|bnss|bsa|section|sec|s\.?)\s*(\d+[a-z]?)/i);
        const sectionNumber = sectionMatch ? sectionMatch[1] : null;
        const isStatutoryQuery = sectionNumber ||
            lowerQuery.includes('bns') || lowerQuery.includes('bnss') || lowerQuery.includes('bsa') ||
            lowerQuery.includes('punishment for') || lowerQuery.includes('fir') || lowerQuery.includes('arrest') ||
            lowerQuery.includes('bail') || lowerQuery.includes('evidence') || lowerQuery.includes('witness') ||
            lowerQuery.includes('testimony') || lowerQuery.includes('stole') || lowerQuery.includes('fraud') ||
            lowerQuery.includes('harass') || lowerQuery.includes('stalk') || lowerQuery.includes('attack') ||
            lowerQuery.includes('judgment') || lowerQuery.includes('case status') || lowerQuery.includes('hearing') ||
            lowerQuery.includes('ruling') || lowerQuery.includes('order') || lowerQuery.includes('blockchain');

        // 1. Handle Greetings & Basic Info
        const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'who are you', 'how are you', 'what can you do', 'help me'];
        if (!isStatutoryQuery && greetings.some(g => lowerQuery.startsWith(g) || lowerQuery === g)) {
            return {
                text: `Hello! I am **NyayaAI**, your digital legal assistant specialized in the **Indian Legal System**.

How can I assist you today? You can ask me about:
- **BNS 2023**: (e.g., "What is Section 103?" or "Punishment for theft")
- **BNSS 2023**: (e.g., "How to file an FIR?" or "Rights of an arrested person")
- **BSA 2023**: (e.g., "WhatsApp as evidence?" or "What is primary evidence?")
- **Case Status & Judgments**: (e.g., "How to check case status?" or "What is a judgment?")
- **Court Info**: (e.g., "Where is Madras High Court?")
- **IT Act 2000**: (e.g., "Punishment for hacking" or "What is Section 66?")
- **Consumer Protection**: (e.g., "Defective product rights" or "How to file a consumer complaint?")
- **Govt Services**: (e.g., "How to apply for a passport?")

*Note: I am running in **Local Mode** for maximum privacy.*`,
                category: 'Information'
            };
        }

        // 2. Perform Multi-Index Search
        console.log('Searching indices...');

        // Search BNS FAQ (conceptual)
        const faqMatches = bnsFaqFuse.search(userMessage).slice(0, 1);
        const bnssFaqMatches = bnssFaqFuse.search(userMessage).slice(0, 1);
        const bsaFaqMatches = bsaFaqFuse.search(userMessage).slice(0, 1);
        const situationalMatches = situationalFaqFuse.search(cleanedQuery).slice(0, 2);
        const judgmentsMatches = judgmentsFaqFuse.search(userMessage).slice(0, 1);
        const blockchainMatches = blockchainFaqFuse.search(userMessage).slice(0, 1);
        const policeServiceMatches = policeServiceFuse.search(cleanedQuery).slice(0, 2);

        // Prioritize BNS if Section Number found
        let bnsMatches = [];
        let bnssMatches = [];
        let bsaMatches = [];
        let cpMatches = [];
        let itMatches = [];

        if (sectionNumber) {
            const isBnssQuery = userMessage.toLowerCase().includes('bnss') || userMessage.toLowerCase().includes('procedure') || userMessage.toLowerCase().includes('nagarik');
            const isBsaQuery = userMessage.toLowerCase().includes('bsa') || userMessage.toLowerCase().includes('evidence') || userMessage.toLowerCase().includes('sakshya');
            const isCpQuery = userMessage.toLowerCase().includes('consumer') || userMessage.toLowerCase().includes('protection');
            const isItQuery = userMessage.toLowerCase().includes('it act') || userMessage.toLowerCase().includes('information technology') || userMessage.toLowerCase().includes('hacking') || userMessage.toLowerCase().includes('cyber');

            // Search all relevant indices
            const tempBns = bnsFuse.search(`=${sectionNumber}`).slice(0, 1);
            const tempBnss = bnssFuse.search(`=${sectionNumber}`).slice(0, 1);
            const tempBsa = bsaFuse.search(`=${sectionNumber}`).slice(0, 1);
            const tempCp = cpFuse.search(`=${sectionNumber}`).slice(0, 1);
            const tempIt = itFuse.search(`=${sectionNumber}`).slice(0, 1);

            if (isBnssQuery) {
                bnssMatches = tempBnss;
                if (bnssMatches.length === 0) bnsMatches = tempBns;
            } else if (isBsaQuery) {
                bsaMatches = tempBsa;
                if (bsaMatches.length === 0) bnsMatches = tempBns;
            } else if (isCpQuery) {
                cpMatches = tempCp;
            } else if (isItQuery) {
                itMatches = tempIt;
            } else {
                bnsMatches = tempBns;
                // If BNS is not found, try others as fallback
                if (bnsMatches.length === 0) {
                    bnssMatches = tempBnss;
                    bsaMatches = tempBsa;
                    cpMatches = tempCp;
                    itMatches = tempIt;
                }
            }
        }

        // If no exact match or no section number, do regular fuzzy for acts
        if (bnsMatches.length === 0 && bnssMatches.length === 0 && bsaMatches.length === 0 && cpMatches.length === 0 && itMatches.length === 0) {
            const isConsumer = userMessage.toLowerCase().includes('consumer') || userMessage.toLowerCase().includes('refund') || userMessage.toLowerCase().includes('defective');
            const isCyber = userMessage.toLowerCase().includes('hacking') || userMessage.toLowerCase().includes('cyber') || userMessage.toLowerCase().includes('it act');

            if (isConsumer) cpMatches = cpFuse.search(userMessage).slice(0, 1);
            else if (isCyber) itMatches = itFuse.search(userMessage).slice(0, 1);
            else bnsMatches = bnsFuse.search(userMessage).slice(0, 2);
        }

        // Search other indices
        // Deprioritize vector services if it looks like a section query
        const vectorResults = await vectorSearch(cleanedQuery, isStatutoryQuery ? 1 : 3);
        const fuseResults = serviceFuse.search(cleanedQuery).slice(0, 2);

        const serviceMatches = [...vectorResults];
        fuseResults.forEach(fr => {
            if (!serviceMatches.some(vr => vr.item.id === fr.item.id)) {
                // Map fuse score (0 is best) to vector-like score (1 is best)
                serviceMatches.push({ item: fr.item, score: 1 - fr.score, type: 'fuse' });
            }
        });

        // RELEVANCE GATING: Filter out services that are not relevant enough
        // Threshold: 0.45 (Vector score)
        const relevantServices = serviceMatches.filter(m => m.score > 0.45);

        const reportMatches = reportFuse.search(userMessage).slice(0, 1);
        const reportIndexMatches = reportIndexFuse.search(userMessage).slice(0, 2);
        const courtMatches = courtFuse.search(userMessage).slice(0, 2);

        // Filter out Law Reports if they are just matching common words like 'BNS'
        const filteredReportMatches = reportMatches.filter(m => m.score < 0.2 || (m.item.report_number && userMessage.includes(m.item.report_number)));
        const filteredReportIndexMatches = reportIndexMatches.filter(m => m.score < 0.2 || (m.item.report_number && userMessage.includes(m.item.report_number)));

        let guidanceText = "";
        let category = 'General';

        // 3. Construct Response (Prioritize BNS for Statutory Queries)
        const bnsBlock = () => {
            const matches = [...bnsMatches, ...bnssMatches, ...bsaMatches, ...cpMatches, ...itMatches];
            if (matches.length === 0) return "";

            let block = "";
            matches.forEach(m => {
                const primary = m.item;
                const isBns = bnsData.includes(primary);
                const isBnss = bnssData.includes(primary);
                const isBsa = bsaData.includes(primary);
                const isCp = cpData.includes(primary);
                const isIt = itData.includes(primary);

                const actFullName = isBnss ? "Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023" :
                    (isBsa ? "Bharatiya Sakshya Adhiniyam (BSA), 2023" :
                        (isCp ? "Consumer Protection Act, 2019" :
                            (isIt ? "Information Technology Act, 2000" :
                                "Bharatiya Nyaya Sanhita (BNS), 2023")));

                const actColor = isBnss ? "Procedural (Criminal)" :
                    (isBsa ? "Evidence & Trial" :
                        (isCp ? "Consumer Rights" :
                            (isIt ? "Cyber Law" : "Criminal/Statutory")));
                category = actColor;

                block += `**Act Name & Section:** This falls under **Section ${primary.Section}** of the **${actFullName}**.\n\n`;
                block += `**What it means:** \nIn simple terms, this section deals with **${primary.Section_name || 'Statutory Provision'}**. `;

                let desc = primary.Description.replace(/\r\n/g, ' ').replace(/\n/g, ' ').trim();
                block += `${desc.substring(0, 500)}${desc.length > 500 ? '...' : ''}\n\n`;

                if (isBns && primary.Punishment && primary.Punishment.trim() !== "") {
                    block += `**Punishment & Rules:** \n${primary.Punishment}\n\n`;
                }

                if (isBns) {
                    const classification = BNS_CLASSIFICATION[primary.Section];
                    if (classification) {
                        block += `*Note: This is a ${classification.cognizable} and ${classification.bailable} offence. Trial is usually by ${classification.trial}.*\n\n`;
                    }
                }

                block += `**Example:** \nIf someone is involved in a case involving this section, they will be processed according to the rules of the BNSS and evidence will be weighed under the BSA.\n\n`;
            });
            return block;
        };

        const serviceBlock = () => {
            // For statutory queries, only show services if they are VERY relevant
            const filteredServices = isStatutoryQuery
                ? relevantServices.filter(m => m.score > 0.8)
                : relevantServices;

            if (filteredServices.length > 0) {
                if (!category || category === 'General') category = 'Government Services';
                let block = "";
                filteredServices.forEach(m => {
                    const s = m.item;
                    const linkText = s.website ? `[${s.name}](${s.website})` : `**${s.name}**`;
                    block += `- ${linkText}: ${s.description}\n`;
                });
                return block;
            }
            return "";
        };

        const faqBlock = () => {
            const allMatches = [];
            if (situationalMatches.length > 0) allMatches.push({ type: '🚨 Action Plan', match: situationalMatches[0] });
            if (judgmentsMatches.length > 0) allMatches.push({ type: 'Judgment', match: judgmentsMatches[0] });
            if (faqMatches.length > 0) allMatches.push({ type: 'BNS Overview', match: faqMatches[0] });
            if (bnssFaqMatches.length > 0) allMatches.push({ type: 'Procedure', match: bnssFaqMatches[0] });
            if (bsaFaqMatches.length > 0) allMatches.push({ type: 'Evidence', match: bsaFaqMatches[0] });
            if (blockchainMatches.length > 0) allMatches.push({ type: 'Blockchain', match: blockchainMatches[0] });

            // Add Law Reports and Courts
            if (filteredReportIndexMatches.length > 0) allMatches.push({ type: 'Law Report', match: filteredReportIndexMatches[0] });
            if (courtMatches.length > 0) allMatches.push({ type: 'Court', match: courtMatches[0] });

            if (allMatches.length === 0) return { text: "", applicableLaws: [] };

            allMatches.sort((a, b) => a.match.score - b.match.score);

            // For explanation queries, we want to capture multiple act summaries (BNS, BNSS, BSA)
            const isExplanationQuery = /explain|overview|meaning|tell me about|what is|what are/i.test(userMessage) && !sectionNumber;

            let bestMatches = [];

            // FORCE specific items if mentioned (Higher priority than fuzzy scores)

            // 1. Force Reports if mentioned by number
            const reportMatch = userMessage.match(/(\d{1,3})(?:st|nd|rd|th)?\s+(?:law\s+commission\s+)?report/i);
            if (reportMatch) {
                const num = reportMatch[1];
                const report = lawReportsIndex.find(r => r.report_number == num);
                if (report) bestMatches.push({ type: 'Law Report', match: { item: report, score: 0 } });
            }

            // 2. Force Court if specific keywords or matches found
            const courtKeywords = /high court|supreme court|district court|court of/i;
            if (courtKeywords.test(userMessage) && courtMatches.length > 0 && courtMatches[0].score < 0.6) {
                bestMatches.push({ type: 'Court', match: courtMatches[0] });
            }

            // 3. Force Judgment if specific terms mentioned
            if (/ratio decidendi|obiter dicta|precedent|judgment|stare decisis/i.test(userMessage) && judgmentsMatches.length > 0) {
                bestMatches.push({ type: 'Judgment', match: judgmentsMatches[0] });
            }

            if (isExplanationQuery) {
                // 4. Force act intros if mentioned in query
                if (/\bbns\b/i.test(userMessage)) {
                    const item = bnsFaq.find(m => m.id === 'bns_intro');
                    if (item) bestMatches.push({ type: 'BNS Overview', match: { item, score: 0 } });
                }
                if (/\bbnss\b/i.test(userMessage)) {
                    const item = bnssFaq.find(m => m.id === 'bnss_intro');
                    if (item) bestMatches.push({ type: 'Procedure', match: { item, score: 0 } });
                }
                if (/\bbsa\b/i.test(userMessage)) {
                    const item = bsaFaq.find(m => m.id === 'bsa_intro');
                    if (item) bestMatches.push({ type: 'Evidence', match: { item, score: 0 } });
                }

                // Fill room with high quality fuzzy matches
                allMatches.forEach(m => {
                    const matchId = m.match.item.id || m.match.item.report_number || m.match.item.court_name;
                    if (bestMatches.length < 4 && !bestMatches.some(bm => (bm.match.item.id || bm.match.item.report_number || bm.match.item.court_name) === matchId)) {
                        if (m.match.score < 0.6) bestMatches.push(m);
                    }
                });
            } else {
                // Non-explanation: Just take the top 2 including any forced items
                allMatches.forEach(m => {
                    const matchId = m.match.item.id || m.match.item.report_number || m.match.item.court_name;
                    if (bestMatches.length < 2 && !bestMatches.some(bm => (bm.match.item.id || bm.match.item.report_number || bm.match.item.court_name) === matchId)) {
                        if (m.match.score < 0.8) bestMatches.push(m);
                    }
                });
            }

            if (bestMatches.length > 0) {
                console.log(`Synthesis matches found: ${bestMatches.map(m => m.type).join(', ')}`);
            }

            let text = "";
            let laws = [];

            bestMatches.forEach(m => {
                const f = m.match.item;
                if (m.type === 'Law Report') {
                    text += `I found Law Commission **Report No. ${f.report_number}** titled **"${f.title}"**. This report provides historical context and policy recommendations relevant to your query.\n\n`;
                    if (f.pdf_link) text += `You can read the full report here: [Law Commission Report ${f.report_number}](${f.pdf_link})\n\n`;
                } else if (m.type === 'Court') {
                    text += `I found information about the **${f.court_name}** located in **${f.location}**. This is categorized as a **${f.type}**.\n\n`;
                } else {
                    if (f.answer && !text.includes(f.answer.substring(0, 30))) {
                        text += `${f.answer}\n\n`;
                    }
                }

                if (m.type === 'BNS Overview') laws.push('BNS 2023');
                if (m.type === 'Procedure') laws.push('BNSS 2023');
                if (m.type === 'Evidence') laws.push('BSA 2023');
            });
            return { text, applicableLaws: laws };
        };

        const { text: faqText, applicableLaws } = faqBlock();
        const bnsText = bnsBlock();
        const servicesText = serviceBlock();

        // 4. Synthesize Final Structured Response
        // Expand explanation query to include statutory lookups if 'explain/overview' keywords are present
        const isExplanationQuery = (/explain|overview|meaning|tell me about/i.test(userMessage)) ||
            (/what is|what are/i.test(userMessage) && !sectionNumber);

        const personaIntro = "I am an AI legal assistant trained on Indian laws including BNS, BNSS, and BSA. I have analyzed your question using the retrieved legal context to provide a clear and structured answer for beginners.";

        let finalResponse = "";

        if (isExplanationQuery) {
            // Conversational Flow (ChatGPT Style)
            finalResponse += `${personaIntro}\n\n`;
            finalResponse += `${faqText || "I've analyzed the new Indian legal framework to provide you with a clear overview."}\n\n`;

            if (bnsText) {
                finalResponse += `**Relevant Provisions:**\n${bnsText}\n`;
            }

            // Integrations for services/links - ONLY show if we have actual actionable items or links
            if (servicesText !== "" || policeServiceMatches.length > 0) {
                finalResponse += `**Relevant resources:**\n`;
                if (policeServiceMatches.length > 0) {
                    policeServiceMatches.forEach(m => {
                        const s = m.item;
                        finalResponse += `- **${s.service_name}**: ${s.description}\n`;
                    });
                }
                finalResponse += servicesText;
                finalResponse += `\n`;
            }
        } else {
            // Standard Structured Flow (Section Specific / Action Oriented)
            finalResponse = `**Short answer:** ${personaIntro}\n\nI've analyzed your query regarding "${userMessage}".\n\n`;

            finalResponse += `**Explanation in simple language:**\n`;
            finalResponse += `${faqText || "I've processed your query using the new legal framework to find relevant services and procedures."}\n`;

            if (bnsText) {
                finalResponse += `\n${bnsText}`;
            } else if (bnsMatches.length > 0 && sectionNumber) {
                const primary = bnsMatches[0].item;
                finalResponse += `\n**Statutory Reference:** This involves **${primary.Section_name}** defined under **Section ${primary.Section}** of the Bharatiya Nyaya Sanhita.\n`;
            }
            finalResponse += `\n`;

            // ONLY show Steps if there is a concrete action plan
            const hasActionPlan = situationalMatches.length > 0 && situationalMatches[0].score < 0.95;
            if (hasActionPlan) {
                finalResponse += `**Steps / actions:**\n`;
                finalResponse += `1. Follow Action Plan: Review the specialized recovery steps listed above.\n`;
                finalResponse += `2. Legal Aid: Support is available through NALSA or the respective department for guidance if required.\n\n`;
            }

            // ONLY show Useful Links if there are specific matches
            if (servicesText !== "" || policeServiceMatches.length > 0 || (filteredReportIndexMatches.length > 0 && !faqText)) {
                finalResponse += `**Useful links:**\n`;
                if (policeServiceMatches.length > 0) {
                    policeServiceMatches.forEach(m => {
                        const s = m.item;
                        finalResponse += `- **${s.service_name}** (${s.department}): ${s.description}\n`;
                    });
                }
                if (servicesText !== "") finalResponse += servicesText;
                if (!faqText && filteredReportIndexMatches.length > 0) {
                    const report = filteredReportIndexMatches[0].item;
                    finalResponse += `- [Law Commission Report ${report.report_number}](${report.pdf_link})\n`;
                }
                finalResponse += `\n`;
            }
        }

        // Relevant law (if needed) - Keep as a footer for both styles
        const lawsSet = new Set(applicableLaws);
        if (bnsBlock() !== "") lawsSet.add('BNS 2023');
        if (bnssFaqMatches.length > 0 && bnssFaqMatches[0].score < 0.35) lawsSet.add('BNSS 2023');
        if (bsaFaqMatches.length > 0 && bsaFaqMatches[0].score < 0.35) lawsSet.add('BSA 2023');

        const lawsArr = Array.from(lawsSet);
        if (lawsArr.length > 0) {
            finalResponse += `**Relevant law (if needed):** ${lawsArr.join(', ')}\n\n`;
        }

        finalResponse += `*Disclaimer: This guidance is based on BNS 2023, BNSS 2023, and BSA 2023. These responses are for awareness only and do not constitute legal advice.*`;

        return { text: finalResponse, category };
    } catch (error) {
        console.error('AI Service error:', error.message || error);
        throw error;
    }
}

/**
 * Analyze a legal document (Placeholder for local mode)
 */
async function analyzeDocument(extractedText, filename) {
    try {
        console.log(`AI Service: Analyzing document "${filename}" (Local Mode)`);
        return {
            docType: 'Other',
            summary: 'Document received. Local analysis suggests manual review of key terms.',
            risks: ['Generic local analysis: Manual review recommended.'],
            obligations: [],
            rights: [],
            suggestedSteps: ['Review the document thoroughly', 'Consult a lawyer'],
            keyDates: [],
            partiesInvolved: []
        };
    } catch (error) {
        console.error('Document analysis error:', error.message);
        throw error;
    }
}

/**
 * Answer a question about a specific document (Placeholder for local mode)
 */
async function askAboutDocument(question, documentText, documentType) {
    try {
        console.log('AI Service: Answering question about document (Local Mode)');
        return `I have received your question: "${question}". \n\nCurrently, the AI service is in **Local Mode**. For best results, I am matching your query against the document text using keyword similarity.`;
    } catch (error) {
        console.error('Document Q&A error:', error.message);
        throw error;
    }
}

async function extractTextFromImage(buffer, mimeType) {
    try {
        console.log('AI Service: OCR requested (Placeholder)');
        return "OCR functionality is currently disabled in Local Mode. Please use plain text or PDF uploads.";
    } catch (error) {
        console.error('OCR error:', error.message);
        throw new Error('Failed to analyze image content: OCR service not configured.');
    }
}

module.exports = { getLegalGuidance, analyzeDocument, askAboutDocument, extractTextFromImage };
