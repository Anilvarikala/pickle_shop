import React, { useContext, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import './Checkout.css';
import axios from 'axios';

const Checkout = () => {
    const { cart, cartTotal, clearCart } = useContext(ShopContext);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [postalCode, setPostalCode] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('UPI');
    const [orderPlaced, setOrderPlaced] = useState(false);

    if (cart.length === 0 && !orderPlaced) {
        return <div className="checkout-container"><p>Your cart is empty.</p></div>;
    }

    const placeOrderHandler = async (e) => {
        e.preventDefault();

        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.token}`,
                },
            };

            const orderData = {
                orderItems: cart.map(item => ({
                    name: item.name,
                    qty: item.qty,
                    image: item.image,
                    price: item.price,
                    product: item._id,
                })),
                shippingAddress: { address, city, postalCode },
                paymentMethod,
                itemsPrice: cartTotal,
                shippingPrice: 0, // Mock for now
                taxPrice: 0, // Mock for now
                totalPrice: cartTotal,
            };

            await axios.post('/api/orders', orderData, config);

            clearCart();
            setOrderPlaced(true);
            // Cart will be cleared automatically on next refresh due to DB update?
            // Actually, we should call a clearCart context function if available.
        } catch (error) {
            console.error(error);
            alert('Failed to place order');
        }
    }

    if (orderPlaced) {
        return (
            <div className="checkout-success">
                <motion.div
                    className="success-card glass-panel"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                >
                    <h2>Order Confirmed!</h2>
                    <p>Thank you, {user ? user.name : 'Guest'}.</p>
                    <p>Your pickles are being packed with care.</p>
                    <button onClick={() => navigate('/')} className="btn-home">Back to Shop</button>
                </motion.div>
            </div>
        )
    }

    return (
        <div className="checkout-container container">
            <h2 className="page-title">Checkout</h2>
            <div className="checkout-grid">
                <div className="checkout-form glass-panel">
                    <h3>Shipping Details</h3>
                    <form onSubmit={placeOrderHandler}>
                        <div className="form-group">
                            <label>Address</label>
                            <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} required />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>City</label>
                                <input type="text" value={city} onChange={(e) => setCity(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Postal Code</label>
                                <input type="text" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required />
                            </div>
                        </div>

                        <h3>Payment Method</h3>
                        <div className="payment-options">
                            <label className={`payment-option ${paymentMethod === 'UPI' ? 'active' : ''}`}>
                                <input type="radio" name="payment" value="UPI" checked={paymentMethod === 'UPI'} onChange={(e) => setPaymentMethod(e.target.value)} />
                                UPI / GPay
                            </label>
                            <label className={`payment-option ${paymentMethod === 'Card' ? 'active' : ''}`}>
                                <input type="radio" name="payment" value="Card" checked={paymentMethod === 'Card'} onChange={(e) => setPaymentMethod(e.target.value)} />
                                Credit Card
                            </label>
                        </div>

                        <button type="submit" className="btn-place-order">Place Order (₹{cartTotal})</button>
                    </form>
                </div>

                <div className="order-summary glass-panel">
                    <h3>Order Summary</h3>
                    <div className="summary-items">
                        {cart.map(item => (
                            <div key={item._id} className="summary-item">
                                <span>{item.name} x {item.qty}</span>
                                <span>₹{item.price * item.qty}</span>
                            </div>
                        ))}
                    </div>
                    <div className="summary-total">
                        <span>Total</span>
                        <span>₹{cartTotal}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
