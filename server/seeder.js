const mongoose = require('mongoose');
const dotenv = require('dotenv');
const products = require('./data/products');
const Product = require('./models/Product');
const connectDB = require('./config/db');

dotenv.config();

const seedData = async () => {
    try {
        await connectDB();

        await Product.deleteMany();
        console.log('Products Deleted');

        const inserted = await Product.insertMany(products);
        console.log(`Products Seeded! Count: ${inserted.length}`);

        const count = await Product.countDocuments();
        console.log(`Database Count: ${count}`);
        console.log(`Using Database: ${mongoose.connection.name}`);
        console.log(`Using Collection: ${Product.collection.name}`);

        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

seedData();
