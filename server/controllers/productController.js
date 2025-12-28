const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const fallbackProducts = require('../data/products');

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
    try {
        // Try fetching from DB
        const products = await Product.find({});

        if (products.length === 0) {
            throw new Error('No products in DB');
        }
        res.json(products);
    } catch (error) {
        res.json(fallbackProducts);
    }
});

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            res.json(product);
        } else {
            throw new Error('Not found in DB');
        }
    } catch (error) {
        // Fallback search
        const product = fallbackProducts.find(p => p._id === req.params.id);
        if (product) {
            res.json(product);
        } else {
            res.status(404);
            throw new Error('Product not found');
        }
    }
});

// @desc    Seed products
// @route   POST /api/products/seed
// @access  Public
const seedProducts = asyncHandler(async (req, res) => {
    try {
        await Product.deleteMany();
        await Product.insertMany(fallbackProducts);
        res.json({ message: 'Products seeded successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Seeding failed due to DB connection', error: error.message });
    }
})

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (product) {
        await Product.deleteOne({ _id: req.params.id });
        res.json({ message: 'Product removed' });
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
    const product = new Product({
        name: 'Sample Name',
        price: 0,
        user: req.user._id,
        image: '/images/sample.jpg',
        category: 'Sample category',
        countInStock: 0,
        numReviews: 0,
        description: 'Sample description',
        spiceLevel: 'Medium',
        tags: []
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
    const {
        name,
        price,
        description,
        image,
        category,
        countInStock,
        spiceLevel,
        tags
    } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
        product.name = name;
        product.price = price;
        product.description = description;
        product.image = image;
        product.category = category;
        product.countInStock = countInStock;
        product.spiceLevel = spiceLevel || product.spiceLevel;
        product.tags = tags || product.tags;

        const updatedProduct = await product.save();
        res.json(updatedProduct);
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

module.exports = {
    getProducts,
    getProductById,
    seedProducts,
    deleteProduct,
    createProduct,
    updateProduct
};
