const fs = require('fs');
const path = require('path');

const data = {
    "BNSS_2023": [
        { "Section": "1", "Section_name": "Short title, extent and commencement", "Description": "(1) This Act may be called the Bharatiya Nagarik Suraksha Sanhita, 2023. (2) The provisions of this Sanhita... shall not apply to the State of Nagaland... tribal areas... (3) It shall come into force on such date as the Central Government may, by notification in the Official Gazette, appoint." },
        { "Section": "2", "Section_name": "Definitions", "Description": "In this Sanhita, unless the context otherwise requires,— (a) 'audio-video electronic means' includes use of any communication device for video conferencing... (b) 'bail' means release of a person accused... (c) 'bailable offence' means an offence shown as bailable in the First Schedule..." },
        { "Section": "3", "Section_name": "Construction of references", "Description": "In every enactment passed before the commencement of this Sanhita... any reference to the Code of Criminal Procedure, 1898 shall be construed as a reference to this Sanhita..." },
        { "Section": "4", "Section_name": "Trial of offences under Bharatiya Nyaya Sanhita, 2023 and other laws", "Description": "(1) All offences under the Bharatiya Nyaya Sanhita, 2023 shall be investigated, inquired into, tried, and otherwise dealt with according to the provisions hereinafter contained. (2) All offences under any other law shall be investigated... subject to any enactment for the time being in force regulating the manner or place of investigating..." },
        { "Section": "5", "Section_name": "Saving", "Description": "Nothing contained in this Sanhita shall, in the absence of a specific provision to the contrary, affect any special or local law for the time being in force, or any special jurisdiction or power conferred, or any special form of procedure prescribed, by any other law for the time being in force." }
    ],
    "BSA_2023": [
        { "Section": "1", "Section_name": "Short title, application and commencement", "Description": "(1) This Act may be called the Bharatiya Sakshya Adhiniyam, 2023. (2) It applies to all judicial proceedings in or before any Court... but not to affidavits presented to any Court or officer, nor to proceedings before an arbitrator. (3) It shall come into force on such date as the Central Government may, by notification in the Official Gazette, appoint." },
        { "Section": "2", "Section_name": "Definitions", "Description": "(1) In this Adhiniyam, unless the context otherwise requires,— (a) 'Court' includes all Judges and Magistrates, and all persons, except arbitrators, legally authorised to take evidence... (b) 'document' means any matter expressed or described upon any substance by means of letters, figures or marks..." },
        { "Section": "3", "Section_name": "Evidence may be given of facts in issue and relevant facts", "Description": "Evidence may be given in any suit or proceeding of the existence or non-existence of every fact in issue and of such other facts as are hereinafter declared to be relevant, and of no others." },
        { "Section": "4", "Section_name": "Relevancy of facts forming part of same transaction", "Description": "Facts which, though not in issue, are so connected with a fact in issue as to form part of the same transaction, are relevant, whether they occurred at the same time and place or at different times and places." },
        { "Section": "5", "Section_name": "Facts which are occasion, cause or effect of facts in issue or relevant facts", "Description": "Facts which are the occasion, cause or effect, immediate or otherwise, of relevant facts, or facts in issue, or which constitute the state of things under which they happened, or which afforded an opportunity for their occurrence or transaction, are relevant." }
    ]
};

const dataDir = path.join(__dirname, 'src', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

fs.writeFileSync(path.join(dataDir, 'bnss_data.json'), JSON.stringify(data.BNSS_2023, null, 2));
fs.writeFileSync(path.join(dataDir, 'bsa_data.json'), JSON.stringify(data.BSA_2023, null, 2));

console.log('Datasets created successfully in src/data/');
