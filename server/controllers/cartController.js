const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
        res.json(cart.cartItems);
    } else {
        res.json([]);
    }
});

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
    const { productId, name, qty, image, price } = req.body;
    console.log(`[Backend] AddToCart: ID=${productId} Qty=${qty}`);
    let cart = await Cart.findOne({ user: req.user._id });

    if (cart) {
        // Cart exists, check if item exists
        const itemIndex = cart.cartItems.findIndex(p => p.product.toString() === productId);

        if (itemIndex > -1) {
            // Product exists in cart, update quantity
            cart.cartItems[itemIndex].qty = qty;
        } else {
            // Product not in cart, push new item
            cart.cartItems.push({ product: productId, name, qty, image, price });
        }
        await cart.save();
        res.json(cart.cartItems);
    } else {
        // No cart for user, create new one
        const newCart = await Cart.create({
            user: req.user._id,
            cartItems: [{ product: productId, name, qty, image, price }]
        });
        res.status(201).json(newCart.cartItems);
    }
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:id
// @access  Private
const removeFromCart = asyncHandler(async (req, res) => {
    const productId = req.params.id;
    let cart = await Cart.findOne({ user: req.user._id });

    if (cart) {
        cart.cartItems = cart.cartItems.filter(item => item.product.toString() !== productId);
        await cart.save();
        res.json(cart.cartItems);
    } else {
        res.status(404);
        throw new Error('Cart not found');
    }
});

// @desc    Clear user cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
    let cart = await Cart.findOne({ user: req.user._id });

    if (cart) {
        cart.cartItems = [];
        await cart.save();
        res.json({ message: 'Cart cleared' });
    } else {
        res.status(404);
        throw new Error('Cart not found');
    }
});

module.exports = { getCart, addToCart, removeFromCart, clearCart };
