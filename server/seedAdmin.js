const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();

const seedAdmin = async () => {
    try {
        await connectDB();

        const adminEmail = 'admin@example.com';
        const userExists = await User.findOne({ email: adminEmail });

        if (userExists) {
            userExists.isAdmin = true;
            await userExists.save();
            console.log('User updated to Admin');
        } else {
            await User.create({
                name: 'Admin User',
                email: adminEmail,
                password: 'password123',
                isAdmin: true
            });
            console.log('Admin User Created');
        }

        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

seedAdmin();
