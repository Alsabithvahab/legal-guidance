const express = require('express');
const router = express.Router();

// ─────────────────────────────────────────────
// Central Government Services
// ─────────────────────────────────────────────
const centralServices = [
    {
        id: 'ecourts',
        name: 'e-Courts Services',
        icon: '⚖️',
        description: 'Check case status, court orders, cause lists, and case details across all Indian courts — District, High Court, and Supreme Court.',
        website: 'https://ecourts.gov.in',
        category: 'Legal',
        features: ['Case status tracking', 'Court orders & judgments', 'Cause list search', 'Filing date lookup']
    },
    {
        id: 'nalsa',
        name: 'NALSA — Free Legal Aid',
        icon: '🏛️',
        description: 'National Legal Services Authority provides free legal aid to eligible citizens including women, SC/ST, disabled persons, and those below the poverty line.',
        website: 'https://nalsa.gov.in',
        category: 'Legal',
        features: ['Free legal representation', 'Lok Adalat services', 'Legal awareness camps', 'Victim compensation']
    },
    {
        id: 'cybercrime',
        name: 'Cyber Crime Reporting Portal',
        icon: '🔐',
        description: 'Report online fraud, cyber bullying, identity theft, social media crimes, and financial fraud through this national portal.',
        website: 'https://cybercrime.gov.in',
        category: 'Legal',
        features: ['Online FIR filing', 'Fraud reporting', 'Women/child safety complaints', 'Track complaint status']
    },
    {
        id: 'consumer',
        name: 'National Consumer Helpline',
        icon: '🛡️',
        description: 'File consumer complaints, seek redressal for defective products or deficient services. Call 1800-11-4000 (toll free).',
        website: 'https://consumerhelpline.gov.in',
        category: 'Consumer',
        features: ['Online complaint filing', 'Toll-free helpline', 'Grievance tracking', 'Mediation services']
    },
    {
        id: 'rti',
        name: 'RTI Online Portal',
        icon: '📋',
        description: 'File Right to Information applications online to any central government department and track responses.',
        website: 'https://rtionline.gov.in',
        category: 'Legal',
        features: ['Online RTI application', 'First appeal filing', 'Status tracking', 'Fee payment']
    },
    {
        id: 'digitalpolice',
        name: 'Digital Police Portal',
        icon: '🚔',
        description: 'File FIRs online, report crimes to police, request for verification and permissions through the digital police system.',
        website: 'https://digitalpolice.gov.in',
        category: 'Legal',
        features: ['Online FIR filing', 'Missing persons report', 'Tenant/servant verification', 'Vehicle NOC']
    },
    {
        id: 'epfo',
        name: 'EPFO — Provident Fund',
        icon: '💰',
        description: 'Employees\' Provident Fund Organisation — check PF balance, file claims, transfer PF, and manage pension.',
        website: 'https://www.epfindia.gov.in',
        category: 'Employment',
        features: ['PF balance check', 'Online claims', 'UAN activation', 'PF transfer']
    },
    {
        id: 'incometax',
        name: 'Income Tax e-Filing',
        icon: '📊',
        description: 'File income tax returns, check refund status, view Form 26AS, and manage tax compliance online.',
        website: 'https://www.incometax.gov.in',
        category: 'Finance',
        features: ['ITR filing', 'Refund status', 'PAN services', 'TDS statements']
    },
    {
        id: 'digilocker',
        name: 'DigiLocker',
        icon: '📁',
        description: 'Access and store official documents digitally — Aadhaar, PAN card, driving license, mark sheets, and more.',
        website: 'https://digilocker.gov.in',
        category: 'Documents',
        features: ['Digital document storage', 'eSign facility', 'Aadhaar-linked', 'Government issued docs']
    },
    {
        id: 'pmkisan',
        name: 'PM-KISAN Yojana',
        icon: '🌾',
        description: 'Pradhan Mantri Kisan Samman Nidhi provides ₹6,000/year income support to farmer families. Check your beneficiary status.',
        website: 'https://pmkisan.gov.in',
        category: 'Welfare',
        features: ['Beneficiary status', 'Online registration', 'Installment details', 'Aadhaar linking']
    },
    {
        id: 'ayushman',
        name: 'Ayushman Bharat — PMJAY',
        icon: '🏥',
        description: 'Pradhan Mantri Jan Arogya Yojana — free health insurance coverage of ₹5 lakh/year for eligible families.',
        website: 'https://pmjay.gov.in',
        category: 'Health',
        features: ['Eligibility check', 'Hospital list', 'Card download', 'Grievance portal']
    },
    {
        id: 'jandhan',
        name: 'PM Jan Dhan Yojana',
        icon: '🏦',
        description: 'Financial inclusion program — zero-balance bank accounts, RuPay debit cards, overdraft facility, and insurance cover.',
        website: 'https://pmjdy.gov.in',
        category: 'Finance',
        features: ['Zero-balance account', 'RuPay card', 'Overdraft facility', 'Life insurance']
    },
    {
        id: 'umang',
        name: 'UMANG App',
        icon: '📱',
        description: 'Unified Mobile Application for New-age Governance — access 1,200+ government services from a single platform.',
        website: 'https://web.umang.gov.in',
        category: 'General',
        features: ['Single app access', 'PF/NPS services', 'Passport/IRCTC', 'Aadhaar services']
    },
    {
        id: 'passport',
        name: 'Passport Seva',
        icon: '🛂',
        description: 'Apply for new passport, renew existing passport, check application status, and find nearest Passport Seva Kendra.',
        website: 'https://www.passportindia.gov.in',
        category: 'Documents',
        features: ['Online application', 'Appointment booking', 'Status tracking', 'Fee payment']
    },
    {
        id: 'nrega',
        name: 'MGNREGA — Job Card',
        icon: '👷',
        description: 'Mahatma Gandhi National Rural Employment Guarantee — 100 days guaranteed employment. Check job card and payment status.',
        website: 'https://nrega.nic.in',
        category: 'Employment',
        features: ['Job card search', 'Payment status', 'Work demand', 'Grievance filing']
    },
    {
        id: 'scholarships',
        name: 'National Scholarship Portal',
        icon: '🎓',
        description: 'Single portal for all government scholarships — central, state, and UGC. Apply and track scholarship status.',
        website: 'https://scholarships.gov.in',
        category: 'Education',
        features: ['Scholarship search', 'Online application', 'Status tracking', 'Renewal']
    }
];

// ─────────────────────────────────────────────
// State Government Services — All 28 States + 8 UTs
// ─────────────────────────────────────────────
const stateServices = [
    {
        state: 'Andhra Pradesh', code: 'AP',
        services: [
            { name: 'AP State Legal Services Authority', website: 'https://apslsa.ap.gov.in', description: 'Free legal aid and Lok Adalat services' },
            { name: 'AP Police Citizen Portal', website: 'https://www.appolice.gov.in', description: 'FIR status, complaints, and vehicle info' },
            { name: 'AP e-Courts', website: 'https://districts.ecourts.gov.in/ap', description: 'District court case status and orders' },
            { name: 'Meeseva Portal', website: 'https://meeseva.gov.in', description: 'Certificates, pensions, and 300+ government services' },
            { name: 'YSR Schemes', website: 'https://navasakam.ap.gov.in', description: 'Track beneficiary status for state welfare schemes' }
        ]
    },
    {
        state: 'Arunachal Pradesh', code: 'AR',
        services: [
            { name: 'AR State Legal Services Authority', website: 'https://arunachalslsa.nic.in', description: 'Free legal aid services' },
            { name: 'AR Police', website: 'https://arunpol.nic.in', description: 'Police services and citizen portal' },
            { name: 'AR e-District', website: 'https://edistrict.arunachal.gov.in', description: 'Government certificates and services online' }
        ]
    },
    {
        state: 'Assam', code: 'AS',
        services: [
            { name: 'Assam State Legal Services Authority', website: 'https://assamslsa.gov.in', description: 'Free legal aid and Lok Adalat' },
            { name: 'Assam Police', website: 'https://police.assam.gov.in', description: 'Online FIR, complaints, and citizen services' },
            { name: 'Assam e-District', website: 'https://edistrict.assam.gov.in', description: 'Certificates, land records, and permits' },
            { name: 'Orunodoi Scheme', website: 'https://finance.assam.gov.in/schemes/orunodoi', description: 'Monthly financial aid of ₹1,250 to eligible families' }
        ]
    },
    {
        state: 'Bihar', code: 'BR',
        services: [
            { name: 'Bihar State Legal Services Authority', website: 'https://bslsa.bih.nic.in', description: 'Free legal aid and awareness programs' },
            { name: 'Bihar Police', website: 'https://biharpolice.bih.nic.in', description: 'FIR search, missing persons, and citizen services' },
            { name: 'Bihar RTPS', website: 'https://serviceonline.bihar.gov.in', description: 'Right to Public Service — caste, income, domicile certificates' },
            { name: 'Bhumi Bihar', website: 'https://biharbhumi.bihar.gov.in', description: 'Land records, khata, khasra, and mutation details' }
        ]
    },
    {
        state: 'Chhattisgarh', code: 'CG',
        services: [
            { name: 'CG State Legal Services Authority', website: 'https://cgslsa.gov.in', description: 'Legal aid and Lok Adalat services' },
            { name: 'CG Police', website: 'https://cgpolice.gov.in', description: 'Online FIR and police citizen services' },
            { name: 'CG e-District', website: 'https://edistrict.cgstate.gov.in', description: 'Certificates and government services' },
            { name: 'Bhuiyan Portal', website: 'https://bhuiyan.cg.nic.in', description: 'Land records and revenue information' }
        ]
    },
    {
        state: 'Goa', code: 'GA',
        services: [
            { name: 'Goa State Legal Services Authority', website: 'https://goaslsa.gov.in', description: 'Free legal aid services' },
            { name: 'Goa Police', website: 'https://goapolice.gov.in', description: 'Online FIR and police services' },
            { name: 'Goa Online', website: 'https://goaonline.gov.in', description: 'All government services in one portal' }
        ]
    },
    {
        state: 'Gujarat', code: 'GJ',
        services: [
            { name: 'Gujarat State Legal Services Authority', website: 'https://gujslsa.in', description: 'Free legal aid and Lok Adalat' },
            { name: 'Gujarat Police', website: 'https://police.gujarat.gov.in', description: 'Online FIR, complaints, and services' },
            { name: 'Digital Gujarat', website: 'https://digitalgujarat.gov.in', description: 'Scholarships, certificates, and e-services' },
            { name: 'AnyROR Gujarat', website: 'https://anyror.gujarat.gov.in', description: 'Land records — 7/12 extract and property details' }
        ]
    },
    {
        state: 'Haryana', code: 'HR',
        services: [
            { name: 'Haryana State Legal Services Authority', website: 'https://hslsa.gov.in', description: 'Free legal aid services' },
            { name: 'Haryana Police', website: 'https://haryanapolice.gov.in', description: 'Online complaints and citizen services' },
            { name: 'Saral Haryana', website: 'https://saralharyana.gov.in', description: 'Unified service delivery portal' },
            { name: 'Jamabandi Haryana', website: 'https://jamabandi.nic.in', description: 'Land records, mutation, and registry' }
        ]
    },
    {
        state: 'Himachal Pradesh', code: 'HP',
        services: [
            { name: 'HP State Legal Services Authority', website: 'https://hpslsa.nic.in', description: 'Free legal aid services' },
            { name: 'HP Police', website: 'https://hppolice.gov.in', description: 'Police citizen services' },
            { name: 'HP e-District', website: 'https://edistrict.hp.gov.in', description: 'Certificates and online government services' }
        ]
    },
    {
        state: 'Jharkhand', code: 'JH',
        services: [
            { name: 'Jharkhand State Legal Services Authority', website: 'https://jhalsa.jharkhand.gov.in', description: 'Free legal aid services' },
            { name: 'Jharkhand Police', website: 'https://jhpolice.gov.in', description: 'Online FIR and police services' },
            { name: 'Jharsewa', website: 'https://jharsewa.jharkhand.gov.in', description: 'Certificates, pension, and government services' },
            { name: 'Jharbhoomi', website: 'https://jharbhoomi.jharkhand.gov.in', description: 'Land records and map' }
        ]
    },
    {
        state: 'Karnataka', code: 'KA',
        services: [
            { name: 'Karnataka State Legal Services Authority', website: 'https://kslsa.kar.nic.in', description: 'Free legal aid and Lok Adalat' },
            { name: 'Karnataka Police', website: 'https://ksp.karnataka.gov.in', description: 'Online FIR, complaints, and services' },
            { name: 'Karnataka One', website: 'https://karnataka.gov.in', description: 'Unified citizen service portal' },
            { name: 'Bhoomi Karnataka', website: 'https://landrecords.karnataka.gov.in', description: 'Land records — RTC, mutation, maps' }
        ]
    },
    {
        state: 'Kerala', code: 'KL',
        services: [
            { name: 'Kerala State Legal Services Authority', website: 'https://kelsa.nic.in', description: 'Free legal aid and legal awareness' },
            { name: 'Kerala Police', website: 'https://keralapolice.gov.in', description: 'Online complaints and citizen services' },
            { name: 'Kerala e-District', website: 'https://edistrict.kerala.gov.in', description: 'Certificates and government services' },
            { name: 'Revenue Kerala', website: 'https://revenue.kerala.gov.in', description: 'Land records and revenue services' }
        ]
    },
    {
        state: 'Madhya Pradesh', code: 'MP',
        services: [
            { name: 'MP State Legal Services Authority', website: 'https://mpslsa.gov.in', description: 'Free legal aid services' },
            { name: 'MP Police', website: 'https://mppolice.gov.in', description: 'Online FIR and citizen services' },
            { name: 'MP Online', website: 'https://mponline.gov.in', description: 'Government services portal' },
            { name: 'Bhulekh MP', website: 'https://mpbhulekh.gov.in', description: 'Land records — khasra, B1, maps' }
        ]
    },
    {
        state: 'Maharashtra', code: 'MH',
        services: [
            { name: 'Maharashtra State Legal Services Authority', website: 'https://mslsa.gov.in', description: 'Free legal aid and Lok Adalat' },
            { name: 'Maharashtra Police', website: 'https://mahapolice.gov.in', description: 'Online FIR, complaints, and passport verification' },
            { name: 'Aaple Sarkar', website: 'https://aaplesarkar.mahaonline.gov.in', description: 'Unified services — ration card, certificates, licenses' },
            { name: 'MahaRERA', website: 'https://maharera.mahaonline.gov.in', description: 'Real estate regulatory authority complaints and project info' },
            { name: 'Mahabhulekh', website: 'https://bhulekh.mahabhumi.gov.in', description: '7/12 extract, 8A, and property card online' }
        ]
    },
    {
        state: 'Manipur', code: 'MN',
        services: [
            { name: 'Manipur State Legal Services Authority', website: 'https://mslsa.mn.gov.in', description: 'Free legal aid services' },
            { name: 'Manipur Police', website: 'https://manipurpolice.gov.in', description: 'Police citizen services' },
            { name: 'Manipur e-District', website: 'https://edistrict.mn.gov.in', description: 'Government certificates and services' }
        ]
    },
    {
        state: 'Meghalaya', code: 'ML',
        services: [
            { name: 'Meghalaya State Legal Services Authority', website: 'https://megslsa.gov.in', description: 'Free legal aid services' },
            { name: 'Meghalaya Police', website: 'https://megpolice.gov.in', description: 'Police citizen portal' },
            { name: 'Meghalaya e-District', website: 'https://megedistrict.gov.in', description: 'Online government services' }
        ]
    },
    {
        state: 'Mizoram', code: 'MZ',
        services: [
            { name: 'Mizoram State Legal Services Authority', website: 'https://mzslsa.gov.in', description: 'Free legal aid services' },
            { name: 'Mizoram Police', website: 'https://police.mizoram.gov.in', description: 'Police services' },
            { name: 'Mizoram e-District', website: 'https://edistrict.mizoram.gov.in', description: 'Government certificates and services' }
        ]
    },
    {
        state: 'Nagaland', code: 'NL',
        services: [
            { name: 'Nagaland State Legal Services Authority', website: 'https://nslsa.nagaland.gov.in', description: 'Free legal aid services' },
            { name: 'Nagaland Police', website: 'https://nagapol.nagaland.gov.in', description: 'Police citizen services' },
            { name: 'Nagaland e-District', website: 'https://edistrict.nagaland.gov.in', description: 'Government services online' }
        ]
    },
    {
        state: 'Odisha', code: 'OD',
        services: [
            { name: 'Odisha State Legal Services Authority', website: 'https://oslsa.nic.in', description: 'Free legal aid and Lok Adalat' },
            { name: 'Odisha Police', website: 'https://odishapolice.gov.in', description: 'Online FIR and citizen portal' },
            { name: 'Odisha One', website: 'https://odishaone.gov.in', description: 'Government services portal' },
            { name: 'Bhulekh Odisha', website: 'https://bhulekh.ori.nic.in', description: 'Land records and maps' }
        ]
    },
    {
        state: 'Punjab', code: 'PB',
        services: [
            { name: 'Punjab State Legal Services Authority', website: 'https://pulsa.gov.in', description: 'Free legal aid services' },
            { name: 'Punjab Police', website: 'https://punjabpolice.gov.in', description: 'Online FIR, complaints, and services' },
            { name: 'Punjab Sewa', website: 'https://connect.punjab.gov.in', description: 'Government services portal' },
            { name: 'PLRS Punjab', website: 'https://plrs.org.in', description: 'Land records — fard, mutation, and maps' }
        ]
    },
    {
        state: 'Rajasthan', code: 'RJ',
        services: [
            { name: 'Rajasthan State Legal Services Authority', website: 'https://rlsa.gov.in', description: 'Free legal aid and Lok Adalat' },
            { name: 'Rajasthan Police', website: 'https://police.rajasthan.gov.in', description: 'Online FIR and citizen services' },
            { name: 'Rajasthan SSO', website: 'https://sso.rajasthan.gov.in', description: 'Single sign-on for all state services' },
            { name: 'Apna Khata', website: 'https://apnakhata.raj.nic.in', description: 'Land records — jamabandi, nakal, maps' }
        ]
    },
    {
        state: 'Sikkim', code: 'SK',
        services: [
            { name: 'Sikkim State Legal Services Authority', website: 'https://sikkim.gov.in/departments/sikkim-slsa', description: 'Free legal aid services' },
            { name: 'Sikkim Police', website: 'https://sikkimpolice.nic.in', description: 'Police services' },
            { name: 'Sikkim e-District', website: 'https://edistrict.sikkim.gov.in', description: 'Government certificates and services' }
        ]
    },
    {
        state: 'Tamil Nadu', code: 'TN',
        services: [
            { name: 'TN State Legal Services Authority', website: 'https://tnslsa.in', description: 'Free legal aid and Lok Adalat' },
            { name: 'TN Police', website: 'https://eservices.tnpolice.gov.in', description: 'Online FIR, complaints, and citizen services' },
            { name: 'TN e-Sevai', website: 'https://tnedistrict.tn.gov.in', description: 'Certificates, pensions, and welfare services' },
            { name: 'Patta Chitta', website: 'https://eservices.tn.gov.in/eservicesnew/land/chitta_info.html', description: 'Land records — patta, chitta, and adangal' }
        ]
    },
    {
        state: 'Telangana', code: 'TS',
        services: [
            { name: 'Telangana State Legal Services Authority', website: 'https://tslsa.telangana.gov.in', description: 'Free legal aid and Lok Adalat' },
            { name: 'Telangana Police', website: 'https://tspolice.gov.in', description: 'Online FIR, Hawk Eye app, and citizen services' },
            { name: 'Mee Seva', website: 'https://ts.meeseva.telangana.gov.in', description: 'Government certificates and services' },
            { name: 'Dharani Portal', website: 'https://dharani.telangana.gov.in', description: 'Land records and property registrations' }
        ]
    },
    {
        state: 'Tripura', code: 'TR',
        services: [
            { name: 'Tripura State Legal Services Authority', website: 'https://tslsa.tripura.gov.in', description: 'Free legal aid services' },
            { name: 'Tripura Police', website: 'https://police.tripura.gov.in', description: 'Police citizen services' },
            { name: 'Tripura e-District', website: 'https://edistrict.tripura.gov.in', description: 'Government services online' }
        ]
    },
    {
        state: 'Uttar Pradesh', code: 'UP',
        services: [
            { name: 'UP State Legal Services Authority', website: 'https://upslsa.org', description: 'Free legal aid and Lok Adalat' },
            { name: 'UP Police', website: 'https://uppolice.gov.in', description: 'Online FIR, complaints, and tracking' },
            { name: 'UP e-District', website: 'https://edistrict.up.gov.in', description: 'Certificates, pensions, and services' },
            { name: 'Bhulekh UP', website: 'https://upbhulekh.gov.in', description: 'Land records — khatauni, khasra, and maps' }
        ]
    },
    {
        state: 'Uttarakhand', code: 'UK',
        services: [
            { name: 'Uttarakhand State Legal Services Authority', website: 'https://ukslsa.uk.gov.in', description: 'Free legal aid services' },
            { name: 'Uttarakhand Police', website: 'https://uttarakhandpolice.uk.gov.in', description: 'Online FIR and citizen services' },
            { name: 'Uttarakhand e-District', website: 'https://edistrict.uk.gov.in', description: 'Government certificate services' },
            { name: 'Devbhoomi Portal', website: 'https://bhulekh.uk.gov.in', description: 'Land records and revenue maps' }
        ]
    },
    {
        state: 'West Bengal', code: 'WB',
        services: [
            { name: 'WB State Legal Services Authority', website: 'https://wbslsa.org', description: 'Free legal aid and Lok Adalat' },
            { name: 'WB Police', website: 'https://wbpolice.gov.in', description: 'Online complaints and services' },
            { name: 'Banglar Bhumi', website: 'https://banglarbhumi.gov.in', description: 'Land records — plot info, khatian, maps' },
            { name: 'Duare Sarkar', website: 'https://wb.gov.in/duare-sarkar.aspx', description: 'Doorstep delivery of government services' }
        ]
    },
    // ─────────────────────────────────────────
    // Union Territories
    // ─────────────────────────────────────────
    {
        state: 'Andaman & Nicobar Islands', code: 'AN', isUT: true,
        services: [
            { name: 'A&N Legal Services Authority', website: 'https://anslsa.and.nic.in', description: 'Free legal aid services' },
            { name: 'A&N Police', website: 'https://police.andaman.gov.in', description: 'Police citizen services' },
            { name: 'A&N e-District', website: 'https://edistrict.andaman.gov.in', description: 'Government services online' }
        ]
    },
    {
        state: 'Chandigarh', code: 'CH', isUT: true,
        services: [
            { name: 'Chandigarh Legal Services Authority', website: 'https://clsa.chd.gov.in', description: 'Free legal aid services' },
            { name: 'Chandigarh Police', website: 'https://chandigarhpolice.gov.in', description: 'Online FIR and citizen services' },
            { name: 'Chandigarh e-Sampark', website: 'https://sampark.chd.nic.in', description: 'Government services portal' }
        ]
    },
    {
        state: 'Dadra Nagar Haveli & Daman Diu', code: 'DD', isUT: true,
        services: [
            { name: 'DNH&DD Legal Services', website: 'https://daman.nic.in', description: 'Legal services' },
            { name: 'DNH&DD Police', website: 'https://police.daman.nic.in', description: 'Police services' },
            { name: 'DNH&DD e-District', website: 'https://edistrict.daman.nic.in', description: 'Government services online' }
        ]
    },
    {
        state: 'Delhi', code: 'DL', isUT: true,
        services: [
            { name: 'Delhi State Legal Services Authority', website: 'https://dslsa.org', description: 'Free legal aid and Lok Adalat' },
            { name: 'Delhi Police', website: 'https://delhipolice.gov.in', description: 'Online FIR, complaints, tenancy verification' },
            { name: 'Delhi e-District', website: 'https://edistrict.delhigovt.nic.in', description: 'Certificates and government services' },
            { name: 'Delhi RCS', website: 'https://revenue.delhi.gov.in', description: 'Property registration and revenue services' }
        ]
    },
    {
        state: 'Jammu & Kashmir', code: 'JK', isUT: true,
        services: [
            { name: 'J&K Legal Services Authority', website: 'https://jkslsa.nic.in', description: 'Free legal aid services' },
            { name: 'J&K Police', website: 'https://jkpolice.gov.in', description: 'Police citizen services' },
            { name: 'J&K e-Services', website: 'https://jk.gov.in/jkeservices', description: 'Government services portal' }
        ]
    },
    {
        state: 'Ladakh', code: 'LA', isUT: true,
        services: [
            { name: 'Ladakh Legal Services Authority', website: 'https://ladakh.gov.in', description: 'Legal aid services' },
            { name: 'Ladakh Police', website: 'https://ladakhpolice.gov.in', description: 'Police services' },
            { name: 'Ladakh e-Services', website: 'https://ladakh.gov.in', description: 'Government services' }
        ]
    },
    {
        state: 'Lakshadweep', code: 'LD', isUT: true,
        services: [
            { name: 'Lakshadweep Legal Services', website: 'https://lakshadweep.gov.in', description: 'Legal aid services' },
            { name: 'Lakshadweep Administration', website: 'https://lakshadweep.gov.in', description: 'Government services and citizen portal' }
        ]
    },
    {
        state: 'Puducherry', code: 'PY', isUT: true,
        services: [
            { name: 'Puducherry State Legal Services Authority', website: 'https://pyslsa.gov.in', description: 'Free legal aid services' },
            { name: 'Puducherry Police', website: 'https://police.py.gov.in', description: 'Police citizen services' },
            { name: 'Puducherry e-District', website: 'https://edistrict.py.gov.in', description: 'Government services online' }
        ]
    }
];

// ─────────────────────────────────────────────
// Routes
// ─────────────────────────────────────────────

// GET /api/services — return all services
router.get('/', (req, res) => {
    res.json({
        central: centralServices,
        states: stateServices.filter(s => !s.isUT),
        unionTerritories: stateServices.filter(s => s.isUT)
    });
});

// GET /api/services/central — only central services
router.get('/central', (req, res) => {
    res.json(centralServices);
});

// GET /api/services/states — only state services
router.get('/states', (req, res) => {
    res.json(stateServices.filter(s => !s.isUT));
});

// GET /api/services/uts — only union territory services
router.get('/uts', (req, res) => {
    res.json(stateServices.filter(s => s.isUT));
});

// GET /api/services/state/:code — services for a specific state or UT
router.get('/state/:code', (req, res) => {
    const code = req.params.code.toUpperCase();
    const found = stateServices.find(s => s.code === code);
    if (!found) return res.status(404).json({ error: 'State/UT not found' });
    res.json(found);
});

module.exports = router;
