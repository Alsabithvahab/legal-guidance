require('dotenv').config();
const { getLegalGuidance } = require('./src/services/aiService');

async function test(query) {
    console.log(`\nTesting Query: "${query}"`);
    const result = await getLegalGuidance(query);
    console.log('--- Response ---');
    console.log(result.text);
    console.log('Category:', result.category);
    console.log('----------------');
}

async function runTests() {
    await test("How to apply for Aadhaar?");
    await test("I need my UP land records");
    await test("What is the punishment for murder under BNS?");
    await test("Assault or criminal force to woman");
    await test("Theft of property");
    await test("Is there a law for Trade Secrets in India?");
    await test("What does the Law Commission say about criminal defamation?");
    await test("Which High Court covers Uttar Pradesh?");
    await test("Highest court in India");
    await test("What is NALSA?");
}

runTests();
