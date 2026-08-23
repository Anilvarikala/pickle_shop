import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './Orders.css';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { userToken } = useContext(AuthContext);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${userToken}`,
                    },
                };
                const { data } = await axios.get('http://localhost:5000/api/orders/myorders', config);
                setOrders(data);
                setLoading(false);
            } catch (err) {
                setError(err.response && err.response.data.message ? err.response.data.message : err.message);
                setLoading(false);
            }
        };

        if (userToken) {
            fetchOrders();
        }
    }, [userToken]);

    if (loading) return <div className="loading">Loading your orders...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="orders-container">
            <div className="container">
                <header className="orders-header">
                    <h1>My Orders</h1>
                    <p>Track and manage your recent purchases</p>
                </header>

                {orders.length === 0 ? (
                    <div className="no-orders">
                        <h3>No orders found</h3>
                        <p>Looks like you haven't placed any orders yet.</p>
                        <a href="/products" className="btn-primary">Start Shopping</a>
                    </div>
                ) : (
                    <div className="orders-grid">
                        {orders.map((order) => (
                            <div key={order._id} className="order-card">
                                <div className="order-card-header">
                                    <div className="order-id">
                                        <span className="label">Order ID</span>
                                        <span className="value">#{order._id.slice(-8).toUpperCase()}</span>
                                    </div>
                                    <div className={`order-status ${order.isDelivered ? 'delivered' : 'pending'}`}>
                                        {order.isDelivered ? 'Delivered' : 'Processing'}
                                    </div>
                                </div>

                                <div className="order-items">
                                    {order.orderItems.map((item, index) => (
                                        <div key={index} className="order-item">
                                            <img src={item.image} alt={item.name} className="item-img" />
                                            <div className="item-info">
                                                <h4>{item.name}</h4>
                                                <p>Qty: {item.qty} × ₹{item.price}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="order-footer">
                                    <div className="order-date">
                                        <span className="label">Placed on</span>
                                        <span className="value">{new Date(order.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className="order-total">
                                        <span className="label">Total Amount</span>
                                        <span className="value">₹{order.totalPrice}</span>
                                    </div>
                                </div>
                                <div className="order-payment-status">
                                    <span className={`badge ${order.isPaid ? 'paid' : 'unpaid'}`}>
                                        {order.isPaid ? 'Paid' : 'Payment Pending'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Orders;
