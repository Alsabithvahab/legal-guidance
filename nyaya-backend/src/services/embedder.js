const { pipeline } = require('@xenova/transformers');

let embedder = null;

/**
 * Load the local embedding model (all-MiniLM-L6-v2)
 */
async function loadModel() {
    if (embedder) return embedder;

    console.log('Loading local embedding model (all-MiniLM-L6-v2)...');
    embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    console.log('Model loaded successfully.');
    return embedder;
}

/**
 * Generate a vector embedding for the given text
 * @param {string} text 
 * @returns {Promise<number[]>}
 */
async function getEmbedding(text) {
    const model = await loadModel();
    const output = await model(text, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
}

/**
 * Calculate Cosine Similarity between two vectors
 */
function cosineSimilarity(vecA, vecB) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

module.exports = {
    getEmbedding,
    cosineSimilarity
};
