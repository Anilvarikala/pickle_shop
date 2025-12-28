import React, { useContext } from 'react';
import { ShopContext } from '../context/ShopContext';
import { motion } from 'framer-motion';
import { FaPlus, FaPepperHot } from 'react-icons/fa';
import './HomePage.css';

const HomePage = () => {
    const { products, addToCart, loading } = useContext(ShopContext);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    if (loading) return <div className="loader">Loading Exquisite Pickles...</div>;

    return (
        <div className="home-page">
            {/* Hero Section */}
            <header className="hero">
                <div className="hero-overlay"></div>
                <div className="hero-content">
                    <motion.h1
                        initial={{ y: -30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.8 }}
                    >
                        The Art of <br /><span className="text-gradient">Preservation</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        Handcrafted with generational recipes. A symphony of spice and tradition.
                    </motion.p>
                    <motion.button className="btn btn-hero" whileHover={{ scale: 1.05 }}>Explore Collection</motion.button>
                </div>
            </header>

            {/* Products Grid */}
            <main className="container py-large">
                <div className="section-header">
                    <h2 className="section-title">Curated Selection</h2>
                    <p>Discover our range of authentic Indian pickles.</p>
                </div>

                <motion.div
                    className="grid"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {products.map((product) => (
                        <motion.div key={product._id} className="card product-card" variants={itemVariants}>
                            <div className="img-wrapper">
                                <div className="overlay">
                                    <button onClick={() => addToCart(product)} className="btn-quick-add">Quick Add <FaPlus /></button>
                                </div>
                                <img src={product.image} alt={product.name} />
                                {product.tags && product.tags.includes('Bestseller') && <span className="tag best">Bestseller</span>}
                            </div>
                            <div className="card-body">
                                <div className="flex-stack">
                                    <h3>{product.name}</h3>
                                    <span className="price">₹{product.price}</span>
                                </div>
                                <div className="meta">
                                    <span className="category">{product.category}</span>
                                    <span className="spice-badge"><FaPepperHot size={10} /> {product.spiceLevel}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </main>
        </div>
    );
};

export default HomePage;
