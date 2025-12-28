import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [wishlist, setWishlist] = useState([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    // Fetch Products
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { data } = await axios.get('/api/products');
                setProducts(data);
                setLoading(false);
            } catch (error) {
                console.error("Failed to fetch products", error);
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    // Fetch Cart on Mount/User Change
    useEffect(() => {
        const fetchCart = async () => {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            if (userInfo && userInfo.token) {
                try {
                    const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
                    const { data } = await axios.get('/api/cart', config);
                    const mappedCart = data.map(item => ({
                        ...item,
                        _id: item.product._id || item.product,
                        // Backend sends 'product' object, frontend expects '_id' for logic
                    }));
                    setCart(mappedCart);
                } catch (error) {
                    console.error("Failed to fetch cart", error);
                }
            } else {
                setCart([]); // Clear cart if no user
            }
        };
        fetchCart();
    }, []);

    // Add to Cart (Syncs with DB)
    const addToCart = async (product) => {
        // 1. Calculate New Quantity
        const existingItem = cart.find((item) => item._id === product._id);
        const newQty = existingItem ? existingItem.qty + 1 : 1;

        // 2. Optimistic UI Update
        setCart((prev) => {
            if (existingItem) {
                return prev.map((item) =>
                    item._id === product._id ? { ...item, qty: newQty } : item
                );
            }
            return [...prev, { ...product, qty: 1 }];
        });
        setIsCartOpen(true);

        // 3. API Call
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo && userInfo.token) {
            try {
                const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
                await axios.post('/api/cart', {
                    productId: product._id,
                    name: product.name,
                    qty: newQty, // Sending TOTAL quantity
                    image: product.image,
                    price: product.price
                }, config);
                console.log(`Synced: ${product.name}, Qty: ${newQty}`);
            } catch (error) {
                console.error("Failed to sync cart", error);
                alert(`Cart Save Failed: ${error.response ? error.response.status + ' ' + error.response.data.message : error.message}`);
            }
        } else {
            console.warn("User not logged in. Cart not syncing.");
        }
    };

    // Remove from Cart (Syncs with DB)
    const removeFromCart = async (id) => {
        setCart((prev) => prev.filter(item => item._id !== id));

        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo && userInfo.token) {
            try {
                const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
                await axios.delete(`/api/cart/${id}`, config);
            } catch (error) {
                console.error("Failed to remove from cart", error);
            }
        }
    };

    // Update Quantity (Syncs with DB)
    const updateQty = async (id, delta) => {
        const itemToUpdate = cart.find(item => item._id === id);
        if (!itemToUpdate) return;

        const newQty = itemToUpdate.qty + delta;
        if (newQty <= 0) return;

        setCart(prev => prev.map(item => {
            if (item._id === id) {
                return { ...item, qty: newQty };
            }
            return item;
        }));

        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo && userInfo.token) {
            try {
                const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
                await axios.post('/api/cart', {
                    productId: id,
                    name: itemToUpdate.name,
                    qty: newQty,
                    image: itemToUpdate.image,
                    price: itemToUpdate.price
                }, config);
            } catch (error) {
                console.error("Failed to update qty", error);
            }
        }
    }

    // Clear Cart (Syncs with DB)
    const clearCart = async () => {
        setCart([]);
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo && userInfo.token) {
            try {
                const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
                await axios.delete('/api/cart', config);
            } catch (error) {
                console.error("Failed to clear cart", error);
            }
        }
    };

    const cartTotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const cartCount = cart.reduce((acc, item) => acc + item.qty, 0);

    return (
        <ShopContext.Provider value={{
            products,
            cart,
            addToCart,
            removeFromCart,
            updateQty,
            clearCart,
            isCartOpen,
            setIsCartOpen,
            cartTotal,
            cartCount,
            loading
        }}>
            {children}
        </ShopContext.Provider>
    );
};
