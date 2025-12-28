const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const authUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            token: generateToken(user._id),
        });
    } else {
        res.status(401);
        throw new Error('Invalid email or password');
    }
});

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
    console.log('1. Register Request Received:', req.body);
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
        console.log('2. Validation Failed: Missing fields');
        res.status(400);
        throw new Error('Please include all fields');
    }

    // Check if user exists
    console.log('3. Checking if user exists:', email);
    const userExists = await User.findOne({ email });

    if (userExists) {
        console.log('4. User already exists');
        res.status(400);
        throw new Error('User already exists');
    }

    // Create user
    console.log('5. Creating User...');
    const user = await User.create({
        name,
        email,
        password,
    });
    console.log('6. User Created:', user._id);

    if (user) {
        console.log('7. Generating Token...');
        const token = generateToken(user._id);
        console.log('8. Sending Response');
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            token: token,
        });
    } else {
        console.log('9. User Creation Failed (Logic)');
        res.status(400);
        throw new Error('Invalid user data');
    }
});

module.exports = { authUser, registerUser };
