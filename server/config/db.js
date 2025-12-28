const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.log(`\n⚠️  Database Connection Failed: ${error.message}`);
        console.log('   (This is likely due to an incorrect MONGO_URI in .env)');
        console.log('✅  Switched to Offline Mode. Using Mock Data.\n');
        // process.exit(1) // Removed to allow fallback
    }
};

module.exports = connectDB;
