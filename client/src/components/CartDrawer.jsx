import React, { useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaTrash, FaMinus, FaPlus } from 'react-icons/fa';
import { ShopContext } from '../context/ShopContext';
import './CartDrawer.css';

import { useNavigate } from 'react-router-dom';

const CartDrawer = () => {
    const { isCartOpen, setIsCartOpen, cart, removeFromCart, updateQty, cartTotal } = useContext(ShopContext);
    const navigate = useNavigate();

    const checkoutHandler = () => {
        setIsCartOpen(false);
        navigate('/checkout');
    }

    return (
        <AnimatePresence>
            {isCartOpen && (
                <>
                    <motion.div
                        className="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsCartOpen(false)}
                    />
                    <motion.div
                        className="cart-drawer glass-panel"
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    >
                        <div className="cart-header">
                            <h2>Your Bag ({cart.length})</h2>
                            <button onClick={() => setIsCartOpen(false)} className="close-btn"><FaTimes /></button>
                        </div>

                        <div className="cart-items">
                            {cart.length === 0 ? (
                                <div className="empty-cart">
                                    <p>Your cart is empty.</p>
                                    <button onClick={() => setIsCartOpen(false)} className="btn-text">Start Shopping</button>
                                </div>
                            ) : (
                                cart.map(item => (
                                    <div key={item._id} className="cart-item">
                                        <img src={item.image} alt={item.name} />
                                        <div className="item-details">
                                            <h4>{item.name}</h4>
                                            <p className="item-price">₹{item.price}</p>
                                            <div className="qty-controls">
                                                <button onClick={() => updateQty(item._id, -1)}><FaMinus size={10} /></button>
                                                <span>{item.qty}</span>
                                                <button onClick={() => updateQty(item._id, 1)}><FaPlus size={10} /></button>
                                            </div>
                                        </div>
                                        <button onClick={() => removeFromCart(item._id)} className="remove-btn"><FaTrash /></button>
                                    </div>
                                ))
                            )}
                        </div>

                        {cart.length > 0 && (
                            <div className="cart-footer">
                                <div className="total-row">
                                    <span>Subtotal</span>
                                    <span className="amount">₹{cartTotal}</span>
                                </div>
                                <button onClick={checkoutHandler} className="btn-checkout">Checkout</button>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CartDrawer;
