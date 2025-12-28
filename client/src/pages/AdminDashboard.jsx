import React, { useContext, useState, useEffect } from 'react';
import { ShopContext } from '../context/ShopContext';
import { AuthContext } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import './Admin.css';

const AdminDashboard = () => {
    const { user, loading } = useContext(AuthContext);
    const { products } = useContext(ShopContext);

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);
    const [activeTab, setActiveTab] = useState('products');
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        if (user && user.isAdmin) {
            fetchOrders();
        }
    }, [user]);

    const uploadFileHandler = async (e) => {
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('image', file);
        setUploading(true);

        try {
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${user.token}`
                },
            };

            const { data } = await axios.post('/api/upload', formData, config);

            setCurrentProduct({ ...currentProduct, image: data });
            setUploading(false);
        } catch (error) {
            const message = error.response && error.response.data.message
                ? error.response.data.message
                : error.message;
            console.error('Upload Error:', message);
            setUploading(false);
            alert(`Image upload failed: ${message}`);
        }
    };

    const fetchOrders = async () => {
        setOrdersLoading(true);
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` },
            };
            const { data } = await axios.get('/api/orders', config);
            setOrders(data);
            setOrdersLoading(false);
        } catch (error) {
            console.error(error);
            setOrdersLoading(false);
        }
    };

    const deliverOrderHandler = async (id) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` },
            };
            await axios.put(`/api/orders/${id}/deliver`, {}, config);
            fetchOrders();
        } catch (error) {
            console.error(error);
            alert('Failed to mark as delivered');
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!user || !user.isAdmin) {
        return <Navigate to="/login" />;
    }

    const createProductHandler = async () => {
        if (window.confirm('Are you sure you want to create a new product?')) {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${user.token}` },
                };
                const { data } = await axios.post('/api/products', {}, config);
                // Automatically open edit modal for the new product
                editHandler(data);
            } catch (error) {
                console.error(error);
                alert('Failed to create product');
            }
        }
    };

    const deleteHandler = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${user.token}` },
                };
                await axios.delete(`/api/products/${id}`, config);
                window.location.reload();
            } catch (error) {
                console.error(error);
                alert('Failed to delete product');
            }
        }
    };

    const editHandler = (product) => {
        setCurrentProduct(product);
        setIsEditModalOpen(true);
    };

    const updateProductHandler = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.token}`
                },
            };
            await axios.put(`/api/products/${currentProduct._id}`, currentProduct, config);
            setIsEditModalOpen(false);
            window.location.reload();
        } catch (error) {
            console.error(error);
            alert('Failed to update product');
        }
    };

    const getNewOrdersCount = () => {
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        return orders.filter(order => new Date(order.createdAt) > twentyFourHoursAgo).length;
    };

    const newOrdersCount = getNewOrdersCount();

    // Data Transformation for Charts
    const getRevenueData = () => {
        const revenueMap = {};
        orders.forEach(order => {
            const date = new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
            revenueMap[date] = (revenueMap[date] || 0) + order.totalPrice;
        });
        return Object.keys(revenueMap).map(date => ({ date, revenue: revenueMap[date] })).slice(-7); // Last 7 days
    };

    const getCategoryData = () => {
        const catMap = {};
        orders.forEach(order => {
            order.orderItems.forEach(item => {
                // Since category isn't in OrderItem, we'll try to find it from products list
                const product = products.find(p => p._id === item.product);
                const category = product ? product.category : 'Other';
                catMap[category] = (catMap[category] || 0) + item.qty;
            });
        });
        return Object.keys(catMap).map(name => ({ name, value: catMap[name] }));
    };

    const revenueData = getRevenueData();
    const categoryData = getCategoryData();
    const COLORS = ['#c2410c', '#10b981', '#3b82f6', '#f59e0b'];

    return (
        <div className="admin-container container">
            <h1 className="admin-title">Admin Dashboard</h1>

            {newOrdersCount > 0 && (
                <motion.div
                    className="motivation-banner glass-panel"
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="motivation-icon">🚀</div>
                    <div className="motivation-text">
                        <h2>Great job!</h2>
                        <p>You've received <strong>{newOrdersCount} new {newOrdersCount === 1 ? 'order' : 'orders'}</strong> in the last 24 hours. Keep up the amazing work! 🥒🔥</p>
                    </div>
                </motion.div>
            )}

            <div className="stats-grid">
                <div className="stat-card glass-panel">
                    <h3>Total Sales</h3>
                    <p>₹{orders.reduce((acc, item) => acc + item.totalPrice, 0)}</p>
                </div>
                <div className="stat-card glass-panel">
                    <h3>Orders</h3>
                    <p>{orders.length}</p>
                </div>
                <div className="stat-card glass-panel">
                    <h3>Products</h3>
                    <p>{products.length}</p>
                </div>
            </div>

            <div className="admin-tabs">
                <button
                    className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
                    onClick={() => setActiveTab('products')}
                >
                    Products
                </button>
                <button
                    className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
                    onClick={() => setActiveTab('orders')}
                >
                    Orders
                </button>
                <button
                    className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
                    onClick={() => setActiveTab('analytics')}
                >
                    Analytics
                </button>
            </div>

            {activeTab === 'products' ? (
                <div className="admin-section glass-panel">
                    <div className="section-header-row">
                        <h2>Product Management</h2>
                        <button className="btn-add-product" onClick={createProductHandler}>
                            <i className='fas fa-plus'></i> Create Product
                        </button>
                    </div>

                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(product => (
                                <tr key={product._id}>
                                    <td>{product._id.substring(0, 6)}...</td>
                                    <td>{product.name}</td>
                                    <td>₹{product.price}</td>
                                    <td>{product.countInStock}</td>
                                    <td>
                                        <button
                                            className="action-btn edit"
                                            onClick={() => editHandler(product)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="action-btn delete"
                                            onClick={() => deleteHandler(product._id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : activeTab === 'orders' ? (
                <div className="admin-section glass-panel">
                    <div className="section-header-row">
                        <h2>Order Management</h2>
                        <button className="btn-refresh" onClick={fetchOrders}>
                            Refresh
                        </button>
                    </div>

                    {ordersLoading ? <p>Loading orders...</p> : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>User</th>
                                    <th>Date</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map(order => (
                                    <tr key={order._id}>
                                        <td>{order._id.substring(0, 6)}...</td>
                                        <td>{order.user ? order.user.name : 'Unknown'}</td>
                                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                        <td>₹{order.totalPrice}</td>
                                        <td>
                                            <span className={`badge-status ${order.isDelivered ? 'success' : 'pending'}`}>
                                                {order.isDelivered ? 'Delivered' : 'Pending'}
                                            </span>
                                        </td>
                                        <td>
                                            {!order.isDelivered && (
                                                <button
                                                    className="action-btn deliver"
                                                    onClick={() => deliverOrderHandler(order._id)}
                                                >
                                                    Mark Delivered
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            ) : (
                <div className="admin-section analytics-section">
                    <div className="charts-grid">
                        <div className="chart-card glass-panel">
                            <h3>Revenue Trend (Last 7 Days)</h3>
                            <div className="chart-wrapper">
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={revenueData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                        <XAxis dataKey="date" stroke="var(--text-muted)" />
                                        <YAxis stroke="var(--text-muted)" />
                                        <Tooltip
                                            contentStyle={{ background: '#1a1a1a', border: '1px solid #333' }}
                                            itemStyle={{ color: 'var(--accent)' }}
                                        />
                                        <Bar dataKey="revenue" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="chart-card glass-panel">
                            <h3>Product Distribution by Category</h3>
                            <div className="chart-wrapper">
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={categoryData}
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {categoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ background: '#1a1a1a', border: '1px solid #333' }}
                                        />
                                        <Legend verticalAlign="bottom" height={36} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <AnimatePresence>
                {isEditModalOpen && (
                    <div className="modal-overlay">
                        <motion.div
                            className="modal-content glass-panel"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                        >
                            <div className="modal-header">
                                <h2>Edit Product</h2>
                                <button className="btn-close" onClick={() => setIsEditModalOpen(false)}>&times;</button>
                            </div>
                            <form onSubmit={updateProductHandler}>
                                <div className="form-group">
                                    <label>Product Name</label>
                                    <input
                                        type="text"
                                        value={currentProduct.name}
                                        onChange={(e) => setCurrentProduct({ ...currentProduct, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Price (₹)</label>
                                    <input
                                        type="number"
                                        value={currentProduct.price}
                                        onChange={(e) => setCurrentProduct({ ...currentProduct, price: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Image</label>
                                    <div className="upload-container">
                                        <input
                                            type="text"
                                            placeholder="Enter image URL"
                                            value={currentProduct.image}
                                            onChange={(e) => setCurrentProduct({ ...currentProduct, image: e.target.value })}
                                        />
                                        <div className="file-input-wrapper">
                                            <input
                                                type="file"
                                                id="image-file"
                                                onChange={uploadFileHandler}
                                            />
                                            <label htmlFor="image-file" className="btn-upload">
                                                {uploading ? 'Uploading...' : 'Choose File'}
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea
                                        rows="3"
                                        value={currentProduct.description}
                                        onChange={(e) => setCurrentProduct({ ...currentProduct, description: e.target.value })}
                                        required
                                    ></textarea>
                                </div>
                                <div className="form-group">
                                    <label>Category</label>
                                    <select
                                        value={currentProduct.category}
                                        onChange={(e) => setCurrentProduct({ ...currentProduct, category: e.target.value })}
                                        required
                                    >
                                        <option value="Veg">Veg</option>
                                        <option value="Non-Veg">Non-Veg</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Spice Level</label>
                                    <select
                                        value={currentProduct.spiceLevel}
                                        onChange={(e) => setCurrentProduct({ ...currentProduct, spiceLevel: e.target.value })}
                                        required
                                    >
                                        <option value="Mild">Mild</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Extreme">Extreme</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Count In Stock</label>
                                    <input
                                        type="number"
                                        value={currentProduct.countInStock}
                                        onChange={(e) => setCurrentProduct({ ...currentProduct, countInStock: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-actions">
                                    <button type="submit" className="btn-save">Save Changes</button>
                                    <button type="button" className="btn-cancel" onClick={() => setIsEditModalOpen(false)}>Cancel</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminDashboard;
