import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { FaShoppingBag, FaUser, FaSignOutAlt } from 'react-icons/fa';
import { ShopContext } from '../context/ShopContext';
import { AuthContext } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { setIsCartOpen, cartCount } = useContext(ShopContext);
    const { user, logout } = useContext(AuthContext);

    return (
        <nav className="navbar">
            <div className="container nav-content">
                <Link to="/" className="brand">
                    Pickle<span className="accent">Royale</span>
                </Link>

                <ul className="nav-links">
                    <li><Link to="/">Home</Link></li>
                    <li><Link to="/products">Shop</Link></li>
                    <li><Link to="/about">Our Story</Link></li>
                    <li><Link to="/admin" className="admin-link">Admin</Link></li>
                </ul>

                <div className="nav-actions">
                    <button onClick={() => setIsCartOpen(true)} className="action-icon btn-icon">
                        <FaShoppingBag />
                        <span className="badge">{cartCount}</span>
                    </button>

                    {user ? (
                        <div className="user-menu">
                            <Link to="/my-orders" className="user-name">Hi, {user.name.split(' ')[0]}</Link>
                            <button onClick={logout} className="action-icon btn-icon">
                                <FaSignOutAlt />
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="action-icon">
                            <FaUser />
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
