const fs = require('fs');
const path = require('path');
const { getEmbedding } = require('../src/services/embedder');

async function generate() {
    try {
        console.log('--- Vector Embedding Generation ---');

        // 1. Load Government Services
        const dataPath = path.join(__dirname, '..', 'src', 'data', 'governmentServices.json');
        const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

        // Flatten services
        const flattened = [
            ...data.central.map(s => ({ id: s.id, name: s.name, description: s.description })),
            ...data.states.flatMap(st =>
                st.services.map(s => ({ id: `${st.code}-${s.name.replace(/\s+/g, '-').toLowerCase()}`, name: s.name, description: s.description }))
            )
        ];

        console.log(`Processing ${flattened.length} services...`);

        const embeddings = [];

        for (let i = 0; i < flattened.length; i++) {
            const service = flattened[i];
            const textToEmbed = `${service.name}: ${service.description}`;

            console.log(`[${i + 1}/${flattened.length}] Embedding: ${service.name}`);
            const vector = await getEmbedding(textToEmbed);

            embeddings.push({
                id: service.id,
                name: service.name,
                vector: vector
            });
        }

        // 2. Save Embeddings
        const outputPath = path.join(__dirname, '..', 'src', 'data', 'service_embeddings.json');
        fs.writeFileSync(outputPath, JSON.stringify(embeddings, null, 2));
        console.log(`\nSuccess! Saved ${embeddings.length} embeddings to ${outputPath}`);

    } catch (err) {
        console.error('Embedding generation failed:', err);
    }
}

generate();
