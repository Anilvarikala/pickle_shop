const generateToken = require('./utils/generateToken');
const dotenv = require('dotenv');

dotenv.config();

try {
    console.log('Testing Token Generation...');
    const token = generateToken('test_id_123');
    console.log('✅ Token Generated successfully');
    console.log('Token length:', token.length);
} catch (error) {
    console.error('❌ Token Generation Failed:', error);
    process.exit(1);
}
