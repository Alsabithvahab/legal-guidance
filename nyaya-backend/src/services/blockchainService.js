const crypto = require('crypto');

/**
 * Generate a SHA-256 hash of a buffer
 * @param {Buffer} buffer 
 * @returns {string} Hex hash
 */
function generateHash(buffer) {
    return crypto.createHash('sha256').update(buffer).digest('hex');
}

/**
 * "Anchor" a hash to the blockchain
 * In a real scenario, this would involve sending a transaction to a network like Ethereum, Polygon, or Starknet.
 * For this implementation, we simulate the process and return a mock transaction hash.
 * @param {string} hash 
 * @returns {Promise<string>} Mock transaction hash
 */
async function anchorHash(hash) {
    console.log(`Blockchain Service: Anchoring hash ${hash} to blockchain...`);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Generate a mock transaction hash
    const txHash = '0x' + crypto.randomBytes(32).toString('hex');

    console.log(`Blockchain Service: Successfully anchored. Transaction ID: ${txHash}`);

    return txHash;
}

/**
 * Verify a document's hash against a stored blockchain transaction
 * @param {Buffer} buffer Current document buffer
 * @param {string} storedHash The hash stored in the database
 * @returns {boolean} True if they match
 */
function verifyIntegrity(buffer, storedHash) {
    const currentHash = generateHash(buffer);
    return currentHash === storedHash;
}

module.exports = { generateHash, anchorHash, verifyIntegrity };
