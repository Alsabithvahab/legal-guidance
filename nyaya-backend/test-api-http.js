const axios = require('axios');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const SECRET = process.env.JWT_SECRET || 'nyayaai_super_secret_jwt_key_2024';
const token = jwt.sign({ userId: 'test_user_id' }, SECRET);

async function testEndpoint() {
    try {
        console.log('Sending message to /api/chat/message...');
        const response = await axios.post('http://localhost:5000/api/chat/message', {
            message: 'What is the punishment for murder?',
            sessionId: null
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        console.log('Response Status:', response.status);
        console.log('Response Data:', JSON.stringify(response.data, null, 2));
    } catch (err) {
        console.error('HTTP Error:', err.response ? err.response.status : err.message);
        if (err.response && err.response.data) {
            console.error('Error Details:', err.response.data);
        }
    }
}

testEndpoint();
