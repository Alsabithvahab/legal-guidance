const aiService = require('./src/services/aiService');

async function runTests() {
    console.log('--- NYAYAAI MULTI-INDEX RAG TEST ---');

    const queries = [
        "What is the punishment for theft?",
        "Where is Bombay High Court?",
        "Tell me about Law Report 285",
        "How to file an FIR?"
    ];

    for (const query of queries) {
        console.log(`\nTesting Query: "${query}"`);
        try {
            const result = await aiService.getLegalGuidance(query);
            console.log('--- Response ---\n', result.text.substring(0, 500) + '...');
            console.log('Category:', result.category);
        } catch (err) {
            console.error('Test Failed:', err.message);
        }
    }

    console.log('\n--- ALL TESTS COMPLETE ---');
}

runTests();
