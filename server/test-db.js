const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const testDB = async () => {
    try {
        console.log('Attempting to connect to:', process.env.MONGO_URI);
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected');

        console.log('Attempting to create user...');
        const user = await User.create({
            name: 'Test User',
            email: 'test' + Date.now() + '@example.com',
            password: 'password123'
        });
        console.log('✅ User Created:', user._id);

        console.log('Attempting to clean up...');
        await User.findByIdAndDelete(user._id);
        console.log('✅ User Deleted');

        process.exit();
    } catch (error) {
        console.error('❌ ERROR:', error);
        process.exit(1);
    }
};

testDB();
