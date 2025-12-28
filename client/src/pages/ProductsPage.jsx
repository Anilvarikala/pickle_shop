import React, { useContext, useState, useMemo } from 'react';
import { ShopContext } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FaFilter, FaSortAmountDown, FaChevronDown } from 'react-icons/fa';
import './ProductsPage.css';

const ProductsPage = () => {
    const { products, loading, addToCart } = useContext(ShopContext);

    // Filter States
    const [category, setCategory] = useState('All');
    const [spiceLevel, setSpiceLevel] = useState('All');
    const [sortBy, setSortBy] = useState('newest');
    const [searchQuery, setSearchQuery] = useState('');

    // Filter Logic
    const filteredProducts = useMemo(() => {
        let result = [...products];

        // Search
        if (searchQuery) {
            result = result.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
        }

        // Category
        if (category !== 'All') {
            result = result.filter(p => p.category === category);
        }

        // Spice Level
        if (spiceLevel !== 'All') {
            result = result.filter(p => p.spiceLevel === spiceLevel);
        }

        // Sorting
        switch (sortBy) {
            case 'price-low':
                result.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                result.sort((a, b) => b.price - a.price);
                break;
            case 'popular':
                result.sort((a, b) => b.rating - a.rating);
                break;
            default: // Newest
                result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        return result;
    }, [products, searchQuery, category, spiceLevel, sortBy]);

    if (loading) return <div className="loading-state">Loading delicious pickles...</div>;

    return (
        <div className="products-page">
            {/* Header Section */}
            <div className="products-header container">
                <h1>Our Pickle <span className="accent">Collection</span></h1>
                <p>Authentic, hand-crafted jars of joy from our kitchen to yours.</p>
            </div>

            {/* Controls Bar */}
            <div className="controls-bar glass-panel container">
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Search pickles..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="filters-group">
                    <div className="select-wrapper">
                        <select value={category} onChange={(e) => setCategory(e.target.value)}>
                            <option value="All">All Categories</option>
                            <option value="Veg">Veg</option>
                            <option value="Non-Veg">Non-Veg</option>
                        </select>
                        <FaChevronDown className="select-icon" />
                    </div>

                    <div className="select-wrapper">
                        <select value={spiceLevel} onChange={(e) => setSpiceLevel(e.target.value)}>
                            <option value="All">Any Spice</option>
                            <option value="Mild">Mild</option>
                            <option value="Medium">Medium</option>
                            <option value="High">Hot</option>
                            <option value="Extreme">Extreme</option>
                        </select>
                        <FaChevronDown className="select-icon" />
                    </div>

                    <div className="select-wrapper">
                        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                            <option value="newest">Newest Arrivals</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                            <option value="popular">Most Popular</option>
                        </select>
                        <FaSortAmountDown className="select-icon" />
                    </div>
                </div>
            </div>

            {/* Products Grid */}
            <div className="container">
                {filteredProducts.length === 0 ? (
                    <div className="no-results">
                        <p>No pickles found matching your criteria.</p>
                    </div>
                ) : (
                    <div className="products-grid">
                        <AnimatePresence mode='popLayout'>
                            {filteredProducts.map((product) => (
                                <motion.div
                                    key={product._id}
                                    className="product-card glass-panel"
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="card-image">
                                        <img src={product.image} alt={product.name} />
                                        <div className={`card-badge spice-${product.spiceLevel.toLowerCase()}`}>
                                            {product.spiceLevel}
                                        </div>
                                    </div>
                                    <div className="card-info">
                                        <div className="category-tag">{product.category}</div>
                                        <h3>{product.name}</h3>
                                        <div className="card-rating">
                                            {'★'.repeat(Math.round(product.rating))}
                                            <span className="rating-count">({product.numReviews})</span>
                                        </div>
                                        <p className="description">{product.description.substring(0, 80)}...</p>
                                        <div className="card-footer">
                                            <span className="price">₹{product.price}</span>
                                            <button
                                                className="btn-add"
                                                onClick={() => addToCart(product)}
                                            >
                                                Add to Cart
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductsPage;
